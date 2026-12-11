import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Link2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { BacklinkDoc, SeoTaskDoc } from '../../lib/firebaseSeo';
import { ETHICAL_OUTREACH_RECOMMENDATIONS } from '../../data/seoIntelligenceDefaults';

export interface SiteAuditResponse {
  status: string;
  auditedAt: string;
  canonicalOrigin: string;
  totalRoutesAudited: number;
  summary: { passes: number; warnings: number; issues: number };
  findings: {
    id: string;
    category: string;
    severity: 'pass' | 'warning' | 'issue';
    route: string;
    summary: string;
    recommendation: string;
  }[];
  routeAuditRows: {
    path: string;
    title: string;
    titleLen: number;
    descLen: number;
    h1: string;
    inSitemap: boolean;
    prerenderedBytes: number | null;
    imageExists: boolean | null;
  }[];
}

interface SeoTechnicalAndBacklinksPanelProps {
  isAuthenticated: boolean;
  auditData: SiteAuditResponse | null;
  auditLoading: boolean;
  onRunAudit: (checkLive: boolean) => Promise<void>;
  backlinks: BacklinkDoc[];
  onCreateBacklink: (
    input: Omit<BacklinkDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteBacklink: (id: string) => Promise<void>;
  onAddTask: (
    task: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
}

export function SeoTechnicalAndBacklinksPanel({
  isAuthenticated,
  auditData,
  auditLoading,
  onRunAudit,
  backlinks,
  onCreateBacklink,
  onDeleteBacklink,
  onAddTask,
}: SeoTechnicalAndBacklinksPanelProps) {
  const [checkLive, setCheckLive] = useState(false);

  // Backlink form
  const [referringSite, setReferringSite] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('/');
  const [linkType, setLinkType] = useState<BacklinkDoc['linkType']>('directory');
  const [dateDiscovered, setDateDiscovered] = useState(() => new Date().toISOString().slice(0, 10));
  const [verificationStatus, setVerificationStatus] =
    useState<BacklinkDoc['verificationStatus']>('verified_live');
  const [notes, setNotes] = useState('');
  const [savingLink, setSavingLink] = useState(false);

  const handleAddBacklink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !referringSite.trim() || !sourceUrl.trim()) return;
    setSavingLink(true);
    try {
      await onCreateBacklink({
        referringSite,
        sourceUrl,
        destinationUrl,
        linkType,
        dateDiscovered,
        verificationStatus,
        notes,
      });
      setReferringSite('');
      setSourceUrl('');
      setDestinationUrl('/');
      setNotes('');
    } finally {
      setSavingLink(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Technical SEO Auditor */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base font-bold text-[#102B3F]">
              Technical SEO Monitoring &amp; Route Audit
            </h2>
            <p className="text-xs text-[#516270]">
              Audits ENVIRO ENGINEERS titles, meta descriptions, duplicate copy, H1 tags, canonical
              links, <code className="font-mono-tech">robots.txt</code>,{' '}
              <code className="font-mono-tech">sitemap.xml</code>, JSON-LD, internal links, and
              image assets without modifying any files automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#102B3F] cursor-pointer">
              <input
                type="checkbox"
                checked={checkLive}
                onChange={(e) => setCheckLive(e.target.checked)}
                className="rounded border-slate-300 text-[#236B50]"
              />
              <span>Also verify live Vercel HTTP status</span>
            </label>
            <button
              type="button"
              onClick={() => onRunAudit(checkLive)}
              disabled={auditLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${auditLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{auditLoading ? 'Running Audit...' : 'Run Technical SEO Audit'}</span>
            </button>
          </div>
        </div>

        {!auditData ? (
          <div className="p-6 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center">
            <p className="text-sm font-semibold text-[#102B3F]">Technical Audit Not Yet Run</p>
            <p className="mt-1 text-xs text-[#516270]">
              Click <strong>Run Technical SEO Audit</strong> to inspect all 25 ENVIRO ENGINEERS
              routes, metadata lengths, schema integrity, and sitemap/robots files.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50">
                <p className="text-[11px] font-semibold uppercase text-[#516270]">Routes Inspected</p>
                <p className="mt-1 font-mono-tech tabular-nums text-xl font-bold text-[#102B3F]">
                  {auditData.totalRoutesAudited}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 p-3.5 bg-emerald-50/70">
                <p className="text-[11px] font-semibold uppercase text-[#236B50]">Passed Checks</p>
                <p className="mt-1 font-mono-tech tabular-nums text-xl font-bold text-[#236B50]">
                  {auditData.summary.passes}
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 p-3.5 bg-amber-50/70">
                <p className="text-[11px] font-semibold uppercase text-amber-800">Warnings</p>
                <p className="mt-1 font-mono-tech tabular-nums text-xl font-bold text-amber-800">
                  {auditData.summary.warnings}
                </p>
              </div>
              <div className="rounded-lg border border-red-200 p-3.5 bg-red-50/70">
                <p className="text-[11px] font-semibold uppercase text-red-700">Issues</p>
                <p className="mt-1 font-mono-tech tabular-nums text-xl font-bold text-red-700">
                  {auditData.summary.issues}
                </p>
              </div>
            </div>

            {/* Findings List */}
            <div className="space-y-2.5">
              {auditData.findings.map((finding) => (
                <div
                  key={finding.id}
                  className={`rounded-lg border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    finding.severity === 'issue'
                      ? 'border-red-200 bg-red-50/50'
                      : finding.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/50'
                        : 'border-emerald-200 bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {finding.severity === 'pass' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#236B50] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          finding.severity === 'issue' ? 'text-red-600' : 'text-amber-700'
                        }`}
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#102B3F]">{finding.category}</span>
                        <span className="font-mono-tech text-[11px] text-[#176B87]">
                          {finding.route}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#102B3F]">{finding.summary}</p>
                      <p className="mt-0.5 text-[#516270]">{finding.recommendation}</p>
                    </div>
                  </div>

                  {isAuthenticated && finding.severity !== 'pass' && (
                    <button
                      type="button"
                      onClick={() =>
                        onAddTask({
                          problem: `${finding.category}: ${finding.summary}`,
                          recommendedFix: finding.recommendation,
                          relevantPage: finding.route,
                          priority: finding.severity === 'issue' ? 'high' : 'medium',
                          expectedBenefit: 'Resolves technical SEO check flagged in route audit.',
                          status: 'pending',
                          weekLabel: 'Technical Audit Fix',
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Add to Tasks
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Route Metadata Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-[#516270] uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Route Path</th>
                    <th className="py-2.5 px-3 font-semibold">Title Length</th>
                    <th className="py-2.5 px-3 font-semibold">Meta Length</th>
                    <th className="py-2.5 px-3 font-semibold">In Sitemap</th>
                    <th className="py-2.5 px-3 font-semibold">Hero Asset</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Pre-rendered HTML</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditData.routeAuditRows.map((row) => (
                    <tr key={row.path} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono-tech text-[11px] text-[#176B87]">
                        {row.path}
                      </td>
                      <td className="py-2 px-3 font-mono-tech tabular-nums">
                        {row.titleLen} chars
                      </td>
                      <td className="py-2 px-3 font-mono-tech tabular-nums">
                        {row.descLen} chars
                      </td>
                      <td className="py-2 px-3">
                        {row.inSitemap ? (
                          <span className="text-[#236B50] font-semibold">Yes</span>
                        ) : (
                          <span className="text-amber-700 font-semibold">Pending build</span>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        {row.imageExists ? (
                          <span className="text-[#236B50] font-semibold">Verified</span>
                        ) : (
                          <span className="text-red-600 font-semibold">Missing</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-tech tabular-nums text-[#516270]">
                        {row.prerenderedBytes !== null
                          ? `${Math.round(row.prerenderedBytes / 1024)} KB`
                          : 'Run build'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Backlink & Authority Monitoring */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#102B3F]">
              Backlink &amp; Pakistan Authority Monitoring ({backlinks.length} Tracked)
            </h2>
            <p className="text-xs text-[#516270]">
              Record manually verified links from engineering directories, chamber listings, and
              partner sites. Never purchases or auto-generates spam backlinks.
            </p>
          </div>
        </div>

        {isAuthenticated && (
          <form
            onSubmit={handleAddBacklink}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200"
          >
            <input
              type="text"
              required
              value={referringSite}
              onChange={(e) => setReferringSite(e.target.value)}
              placeholder="Referring site (e.g. LCCI Directory)"
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <input
              type="url"
              required
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Source URL (https://...)"
              className="lg:col-span-2 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <input
              type="text"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="Target path (/ or /products/...)"
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono-tech text-[#102B3F]"
            />
            <select
              value={linkType}
              onChange={(e) => setLinkType(e.target.value as BacklinkDoc['linkType'])}
              className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            >
              <option value="directory">Directory / Citation</option>
              <option value="association">Trade Association</option>
              <option value="partner">Partner / EPC</option>
              <option value="editorial">Editorial</option>
              <option value="citation">Local NAP Citation</option>
              <option value="other">Other</option>
            </select>
            <select
              value={verificationStatus}
              onChange={(e) =>
                setVerificationStatus(e.target.value as BacklinkDoc['verificationStatus'])
              }
              className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            >
              <option value="verified_live">Verified Live</option>
              <option value="pending_check">Pending Check</option>
              <option value="nofollow">Nofollow Citation</option>
              <option value="not_found">Not Found</option>
            </select>

            <input
              type="date"
              value={dateDiscovered}
              onChange={(e) => setDateDiscovered(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono-tech text-[#102B3F]"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Verification notes (anchor text, contact, status)"
              className="sm:col-span-4 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <button
              type="submit"
              disabled={savingLink}
              className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{savingLink ? 'Saving...' : 'Log Backlink'}</span>
            </button>
          </form>
        )}

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-[#516270] uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Referring Site</th>
                <th className="py-2.5 px-3 font-semibold">Source URL</th>
                <th className="py-2.5 px-3 font-semibold">Destination</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">Discovered</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Notes</th>
                {isAuthenticated && <th className="py-2.5 px-3 font-semibold text-right">Del</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backlinks.length === 0 ? (
                <tr>
                  <td colSpan={isAuthenticated ? 8 : 7} className="py-6 text-center text-[#516270]">
                    No backlinks logged yet. Verify Google Business Profile, trade directory, or
                    engineering partner citations and record them here.
                  </td>
                </tr>
              ) : (
                backlinks.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold text-[#102B3F]">{b.referringSite}</td>
                    <td className="py-2.5 px-3 max-w-xs truncate">
                      <a
                        href={b.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#176B87] hover:underline"
                      >
                        <span className="truncate max-w-[200px]">{b.sourceUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tech text-[11px] text-[#102B3F]">
                      {b.destinationUrl}
                    </td>
                    <td className="py-2.5 px-3 capitalize">{b.linkType}</td>
                    <td className="py-2.5 px-3 font-mono-tech tabular-nums">{b.dateDiscovered}</td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-[10px] font-semibold">
                        <Link2 className="w-3 h-3 text-[#236B50]" />
                        {b.verificationStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-[#516270]">{b.notes || '—'}</td>
                    {isAuthenticated && (
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteBacklink(b.id)}
                          aria-label={`Delete backlink ${b.referringSite}`}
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

        {/* Ethical Local & Industry Outreach */}
        <div className="pt-2">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-[#236B50]" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-[#102B3F]">
              Ethical Authority &amp; Local Pakistan Citation Priorities
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ETHICAL_OUTREACH_RECOMMENDATIONS.map((rec) => (
              <div
                key={rec.name}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#102B3F]">{rec.name}</span>
                  <span className="font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-[#176B87]">
                    {rec.category}
                  </span>
                </div>
                <p className="mt-1.5 text-[#516270] leading-relaxed">{rec.actionNote}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
