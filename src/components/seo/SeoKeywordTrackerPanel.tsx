import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Edit3,
  Info,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  KeywordCategory,
  PriorityLevel,
  TrackedKeywordDoc,
} from '../../lib/firebaseSeo';
import { MASTER_SEED_KEYWORDS } from '../../data/seoIntelligenceDefaults';
import type { ActiveGscDataset } from './SeoOverviewPanel';

export type KeywordStatusLabel =
  | 'Improving'
  | 'Declining'
  | 'Stable'
  | 'New Visibility'
  | 'No Recorded Impressions'
  | 'Insufficient Data';

export interface EnrichedKeywordRow {
  doc: TrackedKeywordDoc;
  clicks: number | null;
  impressions: number | null;
  ctr: number | null;
  avgPosition: number | null;
  prevPosition: number | null;
  positionChange: number | null; // positive = improved (moved closer to 1)
  lastUpdated: string;
  dataSource: string;
  status: KeywordStatusLabel;
}

export function buildEnrichedKeywordRows(
  keywords: TrackedKeywordDoc[],
  dataset: ActiveGscDataset
): EnrichedKeywordRow[] {
  const hasDataset = dataset.source !== 'none';
  const lastUpdated =
    dataset.fetchedAt?.slice(0, 10) ||
    dataset.dateEnd ||
    'Not synced';
  const dataSourceLabel =
    dataset.source === 'api'
      ? 'Google Search Console API'
      : dataset.source === 'csv'
        ? 'Imported GSC CSV'
        : dataset.source === 'snapshot'
          ? 'Saved Snapshot'
          : 'Not Connected';

  return keywords.map((kw) => {
    const normalizedKw = kw.keyword.trim().toLowerCase();

    if (!hasDataset) {
      return {
        doc: kw,
        clicks: null,
        impressions: null,
        ctr: null,
        avgPosition: null,
        prevPosition: null,
        positionChange: null,
        lastUpdated,
        dataSource: dataSourceLabel,
        status: 'Insufficient Data',
      };
    }

    // Aggregate matching query rows (exact match first; fallback to normalized substring contains if needed? Wait: strict exact match prevents inflating numbers across distinct queries!)
    const exactMatches = dataset.queryRows.filter(
      (r) => r.query.trim().toLowerCase() === normalizedKw
    );

    if (exactMatches.length === 0) {
      return {
        doc: kw,
        clicks: 0,
        impressions: 0,
        ctr: null,
        avgPosition: null,
        prevPosition: dataset.prevQueryMap[normalizedKw]?.position ?? null,
        positionChange: null,
        lastUpdated,
        dataSource: dataSourceLabel,
        status: 'No Recorded Impressions',
      };
    }

    const totalClicks = exactMatches.reduce((s, r) => s + r.clicks, 0);
    const totalImps = exactMatches.reduce((s, r) => s + r.impressions, 0);
    const ctr = totalImps > 0 ? (totalClicks / totalImps) * 100 : 0;

    let posW = 0;
    let posS = 0;
    for (const m of exactMatches) {
      if (m.position > 0) {
        const w = m.impressions > 0 ? m.impressions : 1;
        posS += m.position * w;
        posW += w;
      }
    }
    const avgPosition = posW > 0 ? Number((posS / posW).toFixed(1)) : null;

    const prevEntry = dataset.prevQueryMap[normalizedKw];
    const prevPosition =
      prevEntry && prevEntry.position > 0 ? Number(prevEntry.position.toFixed(1)) : null;

    let positionChange: number | null = null;
    let status: KeywordStatusLabel = 'Insufficient Data';

    if (avgPosition !== null && prevPosition !== null) {
      positionChange = Number((prevPosition - avgPosition).toFixed(1));
      if (positionChange >= 0.5) status = 'Improving';
      else if (positionChange <= -0.5) status = 'Declining';
      else status = 'Stable';
    } else if (avgPosition !== null && totalImps > 0 && prevPosition === null) {
      status = dataset.prevDateStart ? 'New Visibility' : 'Insufficient Data';
    }

    return {
      doc: kw,
      clicks: totalClicks,
      impressions: totalImps,
      ctr: Number(ctr.toFixed(2)),
      avgPosition,
      prevPosition,
      positionChange,
      lastUpdated,
      dataSource: dataSourceLabel,
      status,
    };
  });
}

interface SeoKeywordTrackerPanelProps {
  isAuthenticated: boolean;
  keywords: TrackedKeywordDoc[];
  dataset: ActiveGscDataset;
  onSeedMasterKeywords: () => Promise<void>;
  onAddKeyword: (input: {
    keyword: string;
    category: KeywordCategory;
    targetPage: string;
    country: string;
    priority: PriorityLevel;
    notes: string;
  }) => Promise<void>;
  onUpdateKeyword: (
    id: string,
    input: {
      keyword: string;
      category: KeywordCategory;
      targetPage: string;
      country: string;
      priority: PriorityLevel;
      notes: string;
    }
  ) => Promise<void>;
  onDeleteKeyword: (id: string) => Promise<void>;
}

const STATUS_BADGE: Record<KeywordStatusLabel, string> = {
  Improving: 'bg-emerald-50 text-[#236B50] border-emerald-200',
  Declining: 'bg-red-50 text-red-700 border-red-200',
  Stable: 'bg-sky-50 text-[#176B87] border-sky-200',
  'New Visibility': 'bg-teal-50 text-[#138A8A] border-teal-200',
  'No Recorded Impressions': 'bg-slate-100 text-slate-700 border-slate-200',
  'Insufficient Data': 'bg-amber-50 text-amber-800 border-amber-200',
};

export function SeoKeywordTrackerPanel({
  isAuthenticated,
  keywords,
  dataset,
  onSeedMasterKeywords,
  onAddKeyword,
  onUpdateKeyword,
  onDeleteKeyword,
}: SeoKeywordTrackerPanelProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | KeywordCategory>('all');
  const [sortBy, setSortBy] = useState<'default' | 'impressions' | 'clicks' | 'position'>('default');
  const [busy, setBusy] = useState(false);

  // Add / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<KeywordCategory>('custom');
  const [targetPageInput, setTargetPageInput] = useState('/products/hdpe-geomembrane');
  const [countryInput, setCountryInput] = useState('PAK');
  const [priorityInput, setPriorityInput] = useState<PriorityLevel>('high');
  const [notesInput, setNotesInput] = useState('');

  // Preview seeded rows cleanly when user hasn't signed in or hasn't populated DB yet
  const effectiveKeywords: TrackedKeywordDoc[] = useMemo(() => {
    if (keywords.length > 0) return keywords;
    return MASTER_SEED_KEYWORDS.map((item, idx) => ({
      id: `preview-${idx}`,
      ...item,
      ownerId: 'preview',
    }));
  }, [keywords]);

  const isPreviewMode = keywords.length === 0;

  const enriched = useMemo(
    () => buildEnrichedKeywordRows(effectiveKeywords, dataset),
    [effectiveKeywords, dataset]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enriched.filter((row) => {
      if (categoryFilter !== 'all' && row.doc.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        row.doc.keyword.toLowerCase().includes(q) ||
        row.doc.targetPage.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'impressions') {
      return [...list].sort((a, b) => (b.impressions ?? -1) - (a.impressions ?? -1));
    }
    if (sortBy === 'clicks') {
      return [...list].sort((a, b) => (b.clicks ?? -1) - (a.clicks ?? -1));
    }
    if (sortBy === 'position') {
      return [...list].sort((a, b) => (a.avgPosition ?? 9999) - (b.avgPosition ?? 9999));
    }
    return list;
  }, [enriched, search, categoryFilter, sortBy]);

  const startEdit = (row: TrackedKeywordDoc) => {
    setEditingId(row.id);
    setKeywordInput(row.keyword);
    setCategoryInput(row.category);
    setTargetPageInput(row.targetPage);
    setCountryInput(row.country);
    setPriorityInput(row.priority);
    setNotesInput(row.notes);
  };

  const resetForm = () => {
    setEditingId(null);
    setKeywordInput('');
    setCategoryInput('custom');
    setTargetPageInput('/products/hdpe-geomembrane');
    setCountryInput('PAK');
    setPriorityInput('high');
    setNotesInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !keywordInput.trim()) return;
    setBusy(true);
    try {
      const payload = {
        keyword: keywordInput,
        category: categoryInput,
        targetPage: targetPageInput,
        country: countryInput,
        priority: priorityInput,
        notes: notesInput,
      };
      if (editingId) {
        await onUpdateKeyword(editingId, payload);
      } else {
        await onAddKeyword(payload);
      }
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    if (!isAuthenticated) return;
    setBusy(true);
    try {
      await onSeedMasterKeywords();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Console Position Accuracy Disclaimer */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 flex items-start gap-3 text-xs text-[#102B3F]">
        <Info className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">About Google Search Console Average Position</p>
          <p className="mt-0.5 text-[#516270] leading-relaxed">
            Google Search Console reports <strong>Average Position</strong> across real search
            queries rather than personalized live local SERP rankings. Keywords without recorded
            Search Console impressions are marked{' '}
            <code className="font-mono-tech bg-white px-1 rounded border border-sky-200">
              No Recorded Impressions
            </code>{' '}
            or <code className="font-mono-tech bg-white px-1 rounded border border-sky-200">Unavailable</code>{' '}
            — never fabricated as position 100 or 0.
          </p>
        </div>
      </div>

      {/* Add / Edit Keyword + Master Seed Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#102B3F]">
              Master Keyword Tracking Database ({effectiveKeywords.length} Keywords)
            </h2>
            <p className="text-xs text-[#516270]">
              11 primary ENVIRO ENGINEERS commercial keywords + 12 Pakistan variations + custom keywords.
            </p>
          </div>

          {isAuthenticated && isPreviewMode && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{busy ? 'Saving...' : 'Save 23 Master Keywords to Firestore'}</span>
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>
              Viewing read-only master keyword list. Sign in with Google on the Overview tab to
              save custom keywords, edit target pages, or persist changes.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Keyword (e.g. HDPE Dam Liner)"
              className="lg:col-span-2 h-9 px-3 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            />
            <input
              type="text"
              required
              value={targetPageInput}
              onChange={(e) => setTargetPageInput(e.target.value)}
              placeholder="/products/hdpe-geomembrane"
              className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono-tech text-[#102B3F]"
            />
            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as KeywordCategory)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            >
              <option value="primary">Primary</option>
              <option value="secondary">Secondary Variation</option>
              <option value="custom">Custom Keyword</option>
            </select>
            <select
              value={priorityInput}
              onChange={(e) => setPriorityInput(e.target.value as PriorityLevel)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={busy || isPreviewMode}
                title={isPreviewMode ? 'Save Master Keywords first to enable custom edits' : ''}
                className="flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{editingId ? 'Save' : 'Add'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Filter & Search Bar + Tracker Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keywords or target page..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | KeywordCategory)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            >
              <option value="all">All Categories</option>
              <option value="primary">Primary (11)</option>
              <option value="secondary">Secondary Variations</option>
              <option value="custom">Custom</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'default' | 'impressions' | 'clicks' | 'position')
              }
              className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
            >
              <option value="default">Sort: Master Order</option>
              <option value="impressions">Sort: Impressions (High→Low)</option>
              <option value="clicks">Sort: Clicks (High→Low)</option>
              <option value="position">Sort: Best Position</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-[#516270] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-3 font-semibold">Keyword</th>
                <th className="py-3 px-3 font-semibold">Target Page</th>
                <th className="py-3 px-2 font-semibold">Country</th>
                <th className="py-3 px-2 font-semibold text-right">Clicks</th>
                <th className="py-3 px-2 font-semibold text-right">Impr.</th>
                <th className="py-3 px-2 font-semibold text-right">CTR</th>
                <th className="py-3 px-2 font-semibold text-right">Avg Pos</th>
                <th className="py-3 px-2 font-semibold text-right">Prev Pos</th>
                <th className="py-3 px-2 font-semibold text-right">Change</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold">Updated · Source</th>
                {isAuthenticated && !isPreviewMode && (
                  <th className="py-3 px-3 font-semibold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.doc.id} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#102B3F]">{row.doc.keyword}</div>
                    <div className="text-[10px] uppercase tracking-wide text-[#516270]">
                      {row.doc.category} · {row.doc.priority}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono-tech text-[11px] text-[#176B87]">
                    {row.doc.targetPage}
                  </td>
                  <td className="py-2.5 px-2 font-mono-tech text-[11px] text-[#102B3F]">
                    {row.doc.country}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums">
                    {row.clicks !== null ? row.clicks.toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums">
                    {row.impressions !== null ? row.impressions.toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums">
                    {row.ctr !== null ? `${row.ctr.toFixed(2)}%` : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums font-semibold text-[#102B3F]">
                    {row.avgPosition !== null ? row.avgPosition.toFixed(1) : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums text-[#516270]">
                    {row.prevPosition !== null ? row.prevPosition.toFixed(1) : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tech tabular-nums">
                    {row.positionChange !== null ? (
                      <span
                        className={
                          row.positionChange >= 0
                            ? 'text-[#236B50] font-semibold'
                            : 'text-red-600 font-semibold'
                        }
                      >
                        {row.positionChange >= 0
                          ? `+${row.positionChange.toFixed(1)}`
                          : row.positionChange.toFixed(1)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-semibold whitespace-nowrap ${
                        STATUS_BADGE[row.status]
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[#516270]">
                    <div className="font-mono-tech">{row.lastUpdated}</div>
                    <div>{row.dataSource}</div>
                  </td>
                  {isAuthenticated && !isPreviewMode && (
                    <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(row.doc)}
                        aria-label={`Edit ${row.doc.keyword}`}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-[#102B3F] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteKeyword(row.doc.id)}
                        aria-label={`Delete ${row.doc.keyword}`}
                        className="p-1.5 rounded border border-red-200 hover:bg-red-50 text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
