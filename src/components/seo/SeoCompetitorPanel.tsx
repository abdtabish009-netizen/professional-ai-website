import { useState } from 'react';
import { ExternalLink, Globe, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import type { CompetitorAuditDoc } from '../../lib/firebaseSeo';

interface InspectPreview {
  fetchStatus: 'ok' | 'blocked' | 'error';
  httpStatus?: number;
  finalUrl: string;
  domain: string;
  elapsedMs?: number;
  message?: string;
  observed: {
    title: string;
    metaDescription: string;
    canonical: string;
    hasViewport: boolean;
    h1List: string[];
    h2List: string[];
    headingsCount: number;
    internalLinkCount: number;
    externalLinkCount: number;
    wordCountEstimate: number;
    hasSchema: boolean;
    jsonLdTypes: string[];
    matchedTopics: string[];
  } | null;
}

interface SeoCompetitorPanelProps {
  isAuthenticated: boolean;
  competitors: CompetitorAuditDoc[];
  onSaveCompetitor: (
    input: Omit<CompetitorAuditDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteCompetitor: (id: string) => Promise<void>;
}

export function SeoCompetitorPanel({
  isAuthenticated,
  competitors,
  onSaveCompetitor,
  onDeleteCompetitor,
}: SeoCompetitorPanelProps) {
  const [urlInput, setUrlInput] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contentGaps, setContentGaps] = useState('');
  const [notes, setNotes] = useState('');
  const [inspecting, setInspecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<InspectPreview | null>(null);

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setInspecting(true);
    setErrorMsg(null);
    setPreview(null);

    try {
      const normalized = /^https?:\/\//i.test(urlInput.trim())
        ? urlInput.trim()
        : `https://${urlInput.trim()}`;
      const res = await fetch('/api/seo/analyze-competitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      });
      const json = (await res.json()) as InspectPreview & { message?: string };
      if (!res.ok) {
        setErrorMsg(json.message || 'Unable to inspect competitor URL.');
        return;
      }
      setPreview({
        fetchStatus: json.fetchStatus || 'error',
        httpStatus: json.httpStatus,
        finalUrl: json.finalUrl || normalized,
        domain: json.domain || new URL(normalized).hostname,
        elapsedMs: json.elapsedMs,
        message: json.message,
        observed: json.observed || null,
      });

      if (!companyName.trim() && (json.domain || normalized)) {
        const host = json.domain || new URL(normalized).hostname;
        setCompanyName(host.replace(/^www\./i, ''));
      }
      if (json.observed && !contentGaps.trim()) {
        const missingTopics = [
          'hdpe',
          'pvc',
          'lldpe',
          'nonwoven',
          'pit liner',
          'installation',
        ].filter((t) => !json.observed!.matchedTopics.includes(t));
        setContentGaps(
          missingTopics.length > 0
            ? `Public page lacks visible mentions of: ${missingTopics.join(', ')}`
            : 'Covers core HDPE/PVC/geotextile/installation themes.'
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Competitor inspection failed.');
    } finally {
      setInspecting(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated || !preview) return;
    setSaving(true);
    try {
      await onSaveCompetitor({
        url: preview.finalUrl,
        domain: preview.domain,
        companyName: companyName.trim() || preview.domain,
        title: preview.observed?.title || '',
        metaDescription: preview.observed?.metaDescription || '',
        h1Summary: preview.observed?.h1List.join(' | ') || '',
        headingsCount: preview.observed?.headingsCount || 0,
        internalLinkCount: preview.observed?.internalLinkCount || 0,
        wordCountEstimate: preview.observed?.wordCountEstimate || 0,
        hasViewport: preview.observed?.hasViewport || false,
        hasSchema: preview.observed?.hasSchema || false,
        contentGaps: contentGaps.trim() || preview.message || '',
        fetchStatus: preview.fetchStatus,
        notes: notes.trim(),
      });
      setPreview(null);
      setUrlInput('');
      setCompanyName('');
      setContentGaps('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Truthfulness Disclaimer */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3 text-xs text-[#516270]">
        <ShieldAlert className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-[#102B3F]">Public HTML Inspection Only:</strong> Enter competitor
          website URLs manually to inspect their publicly accessible HTML metadata, H1–H3 structure,
          internal links, word count, mobile viewport, and JSON-LD schema. Private competitor search
          clicks, Google rankings, and off-site backlink counts cannot be accessed directly and are
          explicitly marked <strong>Unavailable</strong>.
        </p>
      </div>

      {/* Inspect Competitor URL Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-[#102B3F]">
          Analyze Public Competitor Page
        </h2>

        <form onSubmit={handleInspect} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://competitor-domain.pk/hdpe-geomembrane"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
          />
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Company Label (optional)"
            className="h-10 px-3 rounded-lg border border-slate-300 text-xs text-[#102B3F]"
          />
          <button
            type="submit"
            disabled={inspecting}
            className="h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{inspecting ? 'Inspecting HTML...' : 'Inspect Public URL'}</span>
          </button>
        </form>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        {preview && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-sm font-bold text-[#102B3F]">
                  Observed Public Inspection: {preview.domain}
                </p>
                <p className="text-[11px] font-mono-tech text-[#516270]">
                  HTTP {preview.httpStatus ?? '—'} · Status: {preview.fetchStatus} ·{' '}
                  {preview.elapsedMs ? `${preview.elapsedMs}ms` : ''}
                </p>
              </div>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save to Comparison Table'}</span>
                </button>
              )}
            </div>

            {preview.message && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-2.5">
                {preview.message}
              </p>
            )}

            {preview.observed && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-1.5">
                  <p className="font-semibold text-[#102B3F]">Title &amp; Meta Description</p>
                  <p className="text-[#176B87] font-medium">
                    Title ({preview.observed.title.length} chars):{' '}
                    {preview.observed.title || 'Missing'}
                  </p>
                  <p className="text-[#516270]">
                    Meta ({preview.observed.metaDescription.length} chars):{' '}
                    {preview.observed.metaDescription || 'Missing'}
                  </p>
                  <p className="text-[#516270] font-mono-tech text-[11px]">
                    Canonical: {preview.observed.canonical || 'Missing'}
                  </p>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-1.5">
                  <p className="font-semibold text-[#102B3F]">Structure &amp; Coverage</p>
                  <p className="text-[#516270] font-mono-tech">
                    H1 ({preview.observed.h1List.length}):{' '}
                    {preview.observed.h1List.join(' / ') || 'None'}
                  </p>
                  <p className="text-[#516270] font-mono-tech">
                    Total H1–H3: {preview.observed.headingsCount} · Internal Links:{' '}
                    {preview.observed.internalLinkCount} · Words (~
                    {preview.observed.wordCountEstimate})
                  </p>
                  <p className="text-[#516270]">
                    Viewport: {preview.observed.hasViewport ? 'Present' : 'Missing'} · JSON-LD:{' '}
                    {preview.observed.hasSchema
                      ? preview.observed.jsonLdTypes.join(', ')
                      : 'None'}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={contentGaps}
                onChange={(e) => setContentGaps(e.target.value)}
                placeholder="Observed content gaps vs ENVIRO ENGINEERS"
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="UX / trust / product depth notes"
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#102B3F]">
              Competitor Comparison vs. ENVIRO ENGINEERS ({competitors.length} Saved)
            </h3>
            <p className="text-xs text-[#516270]">
              Side-by-side comparison using verified public structure data only.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-[#516270] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-3 font-semibold">Company / Domain</th>
                <th className="py-3 px-3 font-semibold">Page Title &amp; H1</th>
                <th className="py-3 px-2 font-semibold text-right">Headings</th>
                <th className="py-3 px-2 font-semibold text-right">Int. Links</th>
                <th className="py-3 px-2 font-semibold text-right">Est. Words</th>
                <th className="py-3 px-2 font-semibold">Viewport / Schema</th>
                <th className="py-3 px-3 font-semibold">Traffic / Ranks</th>
                <th className="py-3 px-3 font-semibold">Observed Gaps &amp; Notes</th>
                {isAuthenticated && <th className="py-3 px-3 font-semibold text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* ENVIRO ENGINEERS Baseline Row */}
              <tr className="bg-emerald-50/40">
                <td className="py-3 px-3">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#236B50] text-white text-[10px] font-bold mb-1">
                    ENVIRO ENGINEERS (Baseline)
                  </span>
                  <div className="font-mono-tech text-[11px] text-[#102B3F]">
                    enviro-eng.vercel.app
                  </div>
                </td>
                <td className="py-3 px-3">
                  <div className="font-semibold text-[#102B3F]">
                    25 Pre-Rendered SEO Pages &amp; Guides
                  </div>
                  <div className="text-[11px] text-[#516270]">
                    Dedicated product, solution, service &amp; Lahore supplier pages
                  </div>
                </td>
                <td className="py-3 px-2 text-right font-mono-tech tabular-nums">Structured</td>
                <td className="py-3 px-2 text-right font-mono-tech tabular-nums">Cross-linked</td>
                <td className="py-3 px-2 text-right font-mono-tech tabular-nums">Multi-page</td>
                <td className="py-3 px-2 text-[11px] text-[#236B50] font-semibold">
                  Mobile-first · JSON-LD Graph
                </td>
                <td className="py-3 px-3 text-[11px] text-[#516270]">See Overview (GSC)</td>
                <td className="py-3 px-3 text-[11px] text-[#516270]">
                  Canonical pre-rendered HTML + sitemap.xml + Lahore NAP
                </td>
                {isAuthenticated && <td className="py-3 px-3" />}
              </tr>

              {competitors.length === 0 ? (
                <tr>
                  <td colSpan={isAuthenticated ? 9 : 8} className="py-8 text-center text-[#516270]">
                    No competitor audits saved yet. Inspect any public URL above to build your
                    verified comparison matrix.
                  </td>
                </tr>
              ) : (
                competitors.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#102B3F]">{comp.companyName}</div>
                      <a
                        href={comp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#176B87] hover:underline"
                      >
                        <span>{comp.domain}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-medium text-[#102B3F] line-clamp-2">
                        {comp.title || 'Unavailable'}
                      </div>
                      <div className="text-[11px] text-[#516270] line-clamp-1 mt-0.5">
                        H1: {comp.h1Summary || 'None observed'}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono-tech tabular-nums">
                      {comp.headingsCount}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-tech tabular-nums">
                      {comp.internalLinkCount}
                    </td>
                    <td className="py-3 px-2 text-right font-mono-tech tabular-nums">
                      {comp.wordCountEstimate.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-[11px]">
                      <div>{comp.hasViewport ? 'Mobile Viewport: Yes' : 'Viewport: Missing'}</div>
                      <div className="text-[#516270]">
                        {comp.hasSchema ? 'Schema: Present' : 'Schema: None'}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[11px] text-[#516270]">
                      Unavailable (private data)
                    </td>
                    <td className="py-3 px-3 max-w-xs text-[11px] text-[#516270]">
                      <div>{comp.contentGaps || '—'}</div>
                      {comp.notes && <div className="mt-1 italic">{comp.notes}</div>}
                    </td>
                    {isAuthenticated && (
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteCompetitor(comp.id)}
                          aria-label={`Remove ${comp.companyName}`}
                          className="p-1.5 rounded border border-red-200 hover:bg-red-50 text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
