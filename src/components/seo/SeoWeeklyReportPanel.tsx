import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { INITIAL_WEEKLY_TASKS } from '../../data/seoIntelligenceDefaults';
import type {
  BacklinkDoc,
  CompetitorAuditDoc,
  PriorityLevel,
  SeoTaskDoc,
  TrackedKeywordDoc,
} from '../../lib/firebaseSeo';
import { exportMultiSheetExcelXml, exportRowsToCsv } from '../../utils/seoExports';
import { buildEnrichedKeywordRows } from './SeoKeywordTrackerPanel';
import type { ActiveGscDataset } from './SeoOverviewPanel';
import type { SiteAuditResponse } from './SeoTechnicalAndBacklinksPanel';

interface SeoWeeklyReportPanelProps {
  isAuthenticated: boolean;
  dataset: ActiveGscDataset;
  keywords: TrackedKeywordDoc[];
  competitors: CompetitorAuditDoc[];
  tasks: SeoTaskDoc[];
  backlinks: BacklinkDoc[];
  auditData: SiteAuditResponse | null;
  onSeedTasks: () => Promise<void>;
  onCreateTask: (
    task: Omit<SeoTaskDoc, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateTaskStatus: (id: string, status: SeoTaskDoc['status']) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

export function SeoWeeklyReportPanel({
  isAuthenticated,
  dataset,
  keywords,
  competitors,
  tasks,
  backlinks,
  auditData,
  onSeedTasks,
  onCreateTask,
  onUpdateTaskStatus,
  onDeleteTask,
}: SeoWeeklyReportPanelProps) {
  const [problem, setProblem] = useState('');
  const [recommendedFix, setRecommendedFix] = useState('');
  const [relevantPage, setRelevantPage] = useState('/products/hdpe-geomembrane');
  const [priority, setPriority] = useState<PriorityLevel>('high');
  const [expectedBenefit, setExpectedBenefit] = useState('');
  const [weekLabel, setWeekLabel] = useState('Current Week');
  const [busy, setBusy] = useState(false);

  const enrichedKeywords = useMemo(
    () => buildEnrichedKeywordRows(keywords, dataset),
    [keywords, dataset]
  );

  // Genuine 7-day vs previous 7-day delta calculation from dailyRows
  const weeklyDelta = useMemo(() => {
    if (dataset.dailyRows.length < 14) {
      return null;
    }
    const sorted = [...dataset.dailyRows].sort((a, b) => a.date.localeCompare(b.date));
    const latest7 = sorted.slice(-7);
    const prev7 = sorted.slice(-14, -7);

    const sumMetric = (rows: typeof latest7) => {
      const clicks = rows.reduce((s, r) => s + r.clicks, 0);
      const impressions = rows.reduce((s, r) => s + r.impressions, 0);
      const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
      let pw = 0;
      let ps = 0;
      for (const r of rows) {
        if (r.position > 0) {
          const w = r.impressions > 0 ? r.impressions : 1;
          ps += r.position * w;
          pw += w;
        }
      }
      const position = pw > 0 ? ps / pw : 0;
      return {
        clicks,
        impressions,
        ctr,
        position,
        start: rows[0]?.date || '',
        end: rows[rows.length - 1]?.date || '',
      };
    };

    const curr = sumMetric(latest7);
    const prev = sumMetric(prev7);

    return {
      curr,
      prev,
      clicksDiff: curr.clicks - prev.clicks,
      impressionsDiff: curr.impressions - prev.impressions,
      ctrDiff: curr.ctr - prev.ctr,
      positionDiff: curr.position > 0 && prev.position > 0 ? prev.position - curr.position : null,
    };
  }, [dataset.dailyRows]);

  const generatedAtDisplay = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const periodDisplay =
    dataset.dateStart && dataset.dateEnd
      ? `${dataset.dateStart} to ${dataset.dateEnd} (${dataset.country})`
      : 'Not synced yet';
  const dataSourceDisplay =
    dataset.source === 'api'
      ? 'Google Search Console API'
      : dataset.source === 'csv'
        ? 'Imported Search Console CSV'
        : dataset.source === 'snapshot'
          ? 'Saved Search Console Snapshot'
          : 'No Live Search Console Data Connected';

  const handleExportCsv = () => {
    const headers = [
      'Keyword',
      'Category',
      'Target Page',
      'Country',
      'Clicks',
      'Impressions',
      'CTR (%)',
      'Average Position',
      'Previous Period Position',
      'Position Change',
      'Status',
      'Last Updated',
      'Data Source',
    ];
    const rows = enrichedKeywords.map((r) => [
      r.doc.keyword,
      r.doc.category,
      r.doc.targetPage,
      r.doc.country,
      r.clicks ?? 'Unavailable',
      r.impressions ?? 'Unavailable',
      r.ctr ?? 'Unavailable',
      r.avgPosition ?? 'Unavailable',
      r.prevPosition ?? 'Unavailable',
      r.positionChange ?? 'Unavailable',
      r.status,
      r.lastUpdated,
      r.dataSource,
    ]);

    exportRowsToCsv(
      `enviro-engineers-seo-report-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'ENVIRO ENGINEERS — SEO Ranking Intelligence Report',
        `Generated: ${generatedAtDisplay}`,
        `Data Period: ${periodDisplay}`,
        `Data Source: ${dataSourceDisplay}`,
      ],
      headers,
      rows
    );
  };

  const handleExportExcel = () => {
    exportMultiSheetExcelXml(
      `enviro-engineers-seo-workbook-${new Date().toISOString().slice(0, 10)}.xls`,
      {
        title: 'ENVIRO ENGINEERS — SEO Ranking Intelligence Workbook',
        generatedAt: generatedAtDisplay,
        dataPeriod: periodDisplay,
        dataSource: dataSourceDisplay,
      },
      [
        {
          name: 'Keyword Tracker',
          headers: [
            'Keyword',
            'Category',
            'Target Page',
            'Country',
            'Clicks',
            'Impressions',
            'CTR (%)',
            'Average Position',
            'Previous Position',
            'Position Change',
            'Status',
            'Data Source',
          ],
          rows: enrichedKeywords.map((r) => [
            r.doc.keyword,
            r.doc.category,
            r.doc.targetPage,
            r.doc.country,
            r.clicks ?? 'Unavailable',
            r.impressions ?? 'Unavailable',
            r.ctr ?? 'Unavailable',
            r.avgPosition ?? 'Unavailable',
            r.prevPosition ?? 'Unavailable',
            r.positionChange ?? 'Unavailable',
            r.status,
            r.dataSource,
          ]),
        },
        {
          name: 'Weekly Tasks',
          headers: ['Week', 'Priority', 'Status', 'Relevant Page', 'Problem', 'Recommended Fix', 'Expected Benefit'],
          rows: tasks.map((t) => [
            t.weekLabel,
            t.priority,
            t.status,
            t.relevantPage,
            t.problem,
            t.recommendedFix,
            t.expectedBenefit,
          ]),
        },
        {
          name: 'Competitors',
          headers: ['Company', 'URL', 'Title', 'H1 Summary', 'Headings', 'Internal Links', 'Est Words', 'Content Gaps'],
          rows: competitors.map((c) => [
            c.companyName,
            c.url,
            c.title || 'Unavailable',
            c.h1Summary || 'Unavailable',
            c.headingsCount,
            c.internalLinkCount,
            c.wordCountEstimate,
            c.contentGaps,
          ]),
        },
        {
          name: 'Backlinks',
          headers: ['Referring Site', 'Source URL', 'Destination', 'Link Type', 'Discovered', 'Status', 'Notes'],
          rows: backlinks.map((b) => [
            b.referringSite,
            b.sourceUrl,
            b.destinationUrl,
            b.linkType,
            b.dateDiscovered,
            b.verificationStatus,
            b.notes,
          ]),
        },
        {
          name: 'Technical Audit',
          headers: ['Route', 'Title Length', 'Meta Length', 'In Sitemap', 'Hero Asset', 'Pre-rendered KB'],
          rows: (auditData?.routeAuditRows || []).map((r) => [
            r.path,
            r.titleLen,
            r.descLen,
            r.inSitemap ? 'Yes' : 'No',
            r.imageExists ? 'Yes' : 'Missing',
            r.prerenderedBytes !== null ? Math.round(r.prerenderedBytes / 1024) : 'Not built',
          ]),
        },
      ]
    );
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !problem.trim() || !recommendedFix.trim()) return;
    setBusy(true);
    try {
      await onCreateTask({
        problem,
        recommendedFix,
        relevantPage,
        priority,
        expectedBenefit: expectedBenefit.trim() || 'Improves organic visibility in Pakistan search.',
        status: 'pending',
        weekLabel,
      });
      setProblem('');
      setRecommendedFix('');
      setExpectedBenefit('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Export & Print Report Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#102B3F]">
            Weekly SEO Report &amp; Verified Exports
          </h2>
          <p className="mt-1 text-xs text-[#516270]">
            Report Generated: <span className="font-mono-tech">{generatedAtDisplay}</span> · Data
            Period: <span className="font-mono-tech">{periodDisplay}</span> · Source:{' '}
            <strong>{dataSourceDisplay}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102B3F] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#176B87]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[#236B50] text-xs font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel (.xls)</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Latest 7-Day vs Previous 7-Day Comparison */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="font-display text-sm font-bold text-[#102B3F]">
          7-Day vs. Previous 7-Day Search Performance
        </h3>
        {!weeklyDelta ? (
          <div className="p-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-[#516270]">
            Insufficient daily history for week-over-week comparison (requires at least 14 days of
            Search Console daily data via GSC API 28d/3m sync or <code className="font-mono-tech">Dates.csv</code>).
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-[#516270] font-semibold uppercase text-[11px]">Latest 7d Clicks</p>
              <p className="mt-1.5 font-mono-tech tabular-nums text-xl font-extrabold text-[#102B3F]">
                {weeklyDelta.curr.clicks.toLocaleString()}
              </p>
              <p className="mt-1 font-mono-tech text-[11px]">
                Prev 7d: {weeklyDelta.prev.clicks.toLocaleString()} (
                {weeklyDelta.clicksDiff >= 0 ? `+${weeklyDelta.clicksDiff}` : weeklyDelta.clicksDiff})
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-[#516270] font-semibold uppercase text-[11px]">Latest 7d Impressions</p>
              <p className="mt-1.5 font-mono-tech tabular-nums text-xl font-extrabold text-[#102B3F]">
                {weeklyDelta.curr.impressions.toLocaleString()}
              </p>
              <p className="mt-1 font-mono-tech text-[11px]">
                Prev 7d: {weeklyDelta.prev.impressions.toLocaleString()} (
                {weeklyDelta.impressionsDiff >= 0
                  ? `+${weeklyDelta.impressionsDiff}`
                  : weeklyDelta.impressionsDiff}
                )
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-[#516270] font-semibold uppercase text-[11px]">Latest 7d Avg CTR</p>
              <p className="mt-1.5 font-mono-tech tabular-nums text-xl font-extrabold text-[#176B87]">
                {weeklyDelta.curr.ctr.toFixed(2)}%
              </p>
              <p className="mt-1 font-mono-tech text-[11px]">
                Prev 7d: {weeklyDelta.prev.ctr.toFixed(2)}% ({weeklyDelta.ctrDiff >= 0 ? '+' : ''}
                {weeklyDelta.ctrDiff.toFixed(2)}%)
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-[#516270] font-semibold uppercase text-[11px]">Latest 7d Avg Position</p>
              <p className="mt-1.5 font-mono-tech tabular-nums text-xl font-extrabold text-[#236B50]">
                {weeklyDelta.curr.position > 0 ? weeklyDelta.curr.position.toFixed(1) : '—'}
              </p>
              <p className="mt-1 font-mono-tech text-[11px]">
                Prev 7d: {weeklyDelta.prev.position > 0 ? weeklyDelta.prev.position.toFixed(1) : '—'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Weekly Actionable Task List */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#176B87]" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-[#102B3F]">
              Actionable Weekly SEO Task List ({tasks.length})
            </h3>
          </div>

          {isAuthenticated && tasks.length === 0 && (
            <button
              type="button"
              onClick={onSeedTasks}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold cursor-pointer print:hidden"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Load {INITIAL_WEEKLY_TASKS.length} Baseline Tasks</span>
            </button>
          )}
        </div>

        {isAuthenticated && (
          <form
            onSubmit={handleAddTask}
            className="grid grid-cols-1 md:grid-cols-6 gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 print:hidden"
          >
            <input
              type="text"
              required
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Problem / Observation"
              className="md:col-span-2 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <input
              type="text"
              required
              value={relevantPage}
              onChange={(e) => setRelevantPage(e.target.value)}
              placeholder="Target Page (/products/...)"
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono-tech text-[#102B3F]"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <input
              type="text"
              value={weekLabel}
              onChange={(e) => setWeekLabel(e.target.value)}
              placeholder="Week Label"
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <button
              type="submit"
              disabled={busy}
              className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
            <input
              type="text"
              required
              value={recommendedFix}
              onChange={(e) => setRecommendedFix(e.target.value)}
              placeholder="Recommended fix / technical action"
              className="md:col-span-3 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
            <input
              type="text"
              value={expectedBenefit}
              onChange={(e) => setExpectedBenefit(e.target.value)}
              placeholder="Expected business/SEO benefit"
              className="md:col-span-3 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
            />
          </form>
        )}

        <div className="space-y-2.5">
          {tasks.length === 0 ? (
            <p className="text-xs text-[#516270] py-4 text-center">
              {isAuthenticated
                ? 'No tasks logged yet. Load the baseline tasks or add a task above.'
                : 'Sign in with Google on the Overview tab to track weekly SEO tasks.'}
            </p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`rounded-lg border p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs ${
                  task.status === 'done'
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                        task.priority === 'high'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : task.priority === 'medium'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#176B87]">
                      {task.relevantPage}
                    </span>
                    <span className="text-[11px] text-[#516270]">· {task.weekLabel}</span>
                  </div>
                  <p className="font-semibold text-[#102B3F]">{task.problem}</p>
                  <p className="text-[#516270]">{task.recommendedFix}</p>
                  <p className="text-[11px] text-[#236B50]">Benefit: {task.expectedBenefit}</p>
                </div>

                {isAuthenticated && (
                  <div className="flex items-center gap-2 shrink-0 print:hidden">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onUpdateTaskStatus(task.id, e.target.value as SeoTaskDoc['status'])
                      }
                      className="h-8 px-2 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F]"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                    {task.status === 'done' && (
                      <CheckCircle2 className="w-4 h-4 text-[#236B50]" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete task ${task.problem}`}
                      className="p-1.5 rounded border border-red-200 hover:bg-red-50 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
