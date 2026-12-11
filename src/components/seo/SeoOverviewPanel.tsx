import { ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BookmarkPlus,
  Database,
  Globe,
  RefreshCw,
  Upload,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  GscDailyRow,
  GscPageRow,
  GscQueryRow,
  GscSnapshotDoc,
  TrackedKeywordDoc,
} from '../../lib/firebaseSeo';
import { GoogleSignInButton } from './GoogleSignInButton';
import { DailyTrendChart, TopQueriesBarChart } from './SeoCharts';

export type DatePreset = '7d' | '28d' | '3m' | '6m' | 'custom';

export interface ActiveGscDataset {
  source: 'none' | 'api' | 'csv' | 'snapshot';
  label: string;
  propertyUrl: string;
  country: string;
  dateStart: string;
  dateEnd: string;
  prevDateStart: string | null;
  prevDateEnd: string | null;
  fetchedAt: string | null;
  queryRows: GscQueryRow[];
  prevQueryMap: Record<string, { clicks: number; impressions: number; ctr: number; position: number }>;
  pageRows: GscPageRow[];
  dailyRows: GscDailyRow[];
  prevDailyRows: GscDailyRow[];
  warnings: string[];
}

interface SeoOverviewPanelProps {
  user: User | null;
  hasGscToken: boolean;
  sites: { siteUrl: string; permissionLevel: string }[];
  selectedSite: string;
  onSelectSite: (site: string) => void;
  countryFilter: 'pak' | 'ALL';
  onChangeCountryFilter: (val: 'pak' | 'ALL') => void;
  datePreset: DatePreset;
  onChangeDatePreset: (preset: DatePreset) => void;
  customStart: string;
  customEnd: string;
  onChangeCustomStart: (val: string) => void;
  onChangeCustomEnd: (val: string) => void;
  queryFilter: string;
  onChangeQueryFilter: (val: string) => void;
  pageFilter: string;
  onChangePageFilter: (val: string) => void;
  onGoogleConnect: () => void;
  onRefreshGsc: () => void;
  onUploadCsv: (e: ChangeEvent<HTMLInputElement>) => void;
  onSaveSnapshot: () => void;
  snapshots: GscSnapshotDoc[];
  onLoadSnapshot: (snap: GscSnapshotDoc) => void;
  onDeleteSnapshot: (id: string) => void;
  gscLoading: boolean;
  gscError: string | null;
  dataset: ActiveGscDataset;
  keywords: TrackedKeywordDoc[];
  keywordVisibilityCount: number;
}

function computeTotals(dataset: ActiveGscDataset) {
  const sourceRows =
    dataset.dailyRows.length > 0
      ? dataset.dailyRows
      : dataset.pageRows.length > 0
        ? dataset.pageRows
        : dataset.queryRows;

  if (sourceRows.length === 0) {
    return null;
  }

  const clicks = sourceRows.reduce((s, r) => s + r.clicks, 0);
  const impressions = sourceRows.reduce((s, r) => s + r.impressions, 0);
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

  let posWeight = 0;
  let posSum = 0;
  for (const r of sourceRows) {
    if (r.position > 0) {
      const w = r.impressions > 0 ? r.impressions : 1;
      posSum += r.position * w;
      posWeight += w;
    }
  }
  const position = posWeight > 0 ? posSum / posWeight : 0;

  const uniquePages = new Set(
    dataset.pageRows.length > 0
      ? dataset.pageRows.filter((p) => p.impressions > 0 || p.clicks > 0).map((p) => p.page)
      : dataset.queryRows.map((q) => q.page).filter(Boolean)
  ).size;

  let prevClicks: number | null = null;
  let prevImpressions: number | null = null;
  let prevPosition: number | null = null;

  if (dataset.prevDailyRows.length > 0) {
    prevClicks = dataset.prevDailyRows.reduce((s, r) => s + r.clicks, 0);
    prevImpressions = dataset.prevDailyRows.reduce((s, r) => s + r.impressions, 0);
    let pw = 0;
    let ps = 0;
    for (const r of dataset.prevDailyRows) {
      if (r.position > 0) {
        const w = r.impressions > 0 ? r.impressions : 1;
        ps += r.position * w;
        pw += w;
      }
    }
    prevPosition = pw > 0 ? ps / pw : null;
  }

  return {
    clicks,
    impressions,
    ctr,
    position,
    uniquePages,
    clicksDelta: prevClicks !== null ? clicks - prevClicks : null,
    impressionsDelta: prevImpressions !== null ? impressions - prevImpressions : null,
    positionDelta: prevPosition !== null && position > 0 ? prevPosition - position : null, // positive means moved closer to #1
  };
}

export function SeoOverviewPanel({
  user,
  hasGscToken,
  sites,
  selectedSite,
  onSelectSite,
  countryFilter,
  onChangeCountryFilter,
  datePreset,
  onChangeDatePreset,
  customStart,
  customEnd,
  onChangeCustomStart,
  onChangeCustomEnd,
  queryFilter,
  onChangeQueryFilter,
  pageFilter,
  onChangePageFilter,
  onGoogleConnect,
  onRefreshGsc,
  onUploadCsv,
  onSaveSnapshot,
  snapshots,
  onLoadSnapshot,
  onDeleteSnapshot,
  gscLoading,
  gscError,
  dataset,
  keywords,
  keywordVisibilityCount,
}: SeoOverviewPanelProps) {
  const totals = computeTotals(dataset);
  const isDataAvailable = dataset.source !== 'none' && totals !== null;

  return (
    <div className="space-y-6">
      {/* Connection & Filter Control Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-base font-bold text-[#102B3F]">
                Google Search Console &amp; Data Source Control
              </h2>
              {dataset.source === 'api' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#236B50] border border-emerald-200">
                  Live GSC API
                </span>
              )}
              {dataset.source === 'csv' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-[#176B87] border border-sky-200">
                  Imported GSC CSV
                </span>
              )}
              {dataset.source === 'snapshot' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  Saved Historical Snapshot
                </span>
              )}
              {dataset.source === 'none' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {hasGscToken ? 'Ready to Query Property' : 'Disconnected · No Synthetic Data'}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#516270]">
              All clicks, impressions, CTR, and average positions are strictly sourced from Google
              Search Console API or verified CSV exports. Unconnected or empty metrics display{' '}
              <span className="font-mono-tech">Unavailable</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!user || !hasGscToken ? (
              <GoogleSignInButton
                onClick={onGoogleConnect}
                disabled={gscLoading}
                label={user ? 'Grant Search Console Access' : 'Sign in with Google'}
              />
            ) : (
              <button
                type="button"
                onClick={onRefreshGsc}
                disabled={gscLoading || !selectedSite}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${gscLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{gscLoading ? 'Fetching GSC Data...' : 'Fetch Live GSC Data'}</span>
              </button>
            )}

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102B3F] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5 text-[#176B87]" aria-hidden="true" />
              <span>Import GSC CSV</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={onUploadCsv}
                className="sr-only"
              />
            </label>

            {user && isDataAvailable && (
              <button
                type="button"
                onClick={onSaveSnapshot}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#176B87]/30 bg-sky-50 hover:bg-sky-100 text-[#102B3F] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-[#176B87]" aria-hidden="true" />
                <span>Save Snapshot</span>
              </button>
            )}
          </div>
        </div>

        {gscError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Google Search Console Message</p>
              <p className="mt-0.5">{gscError}</p>
            </div>
          </div>
        )}

        {dataset.warnings.length > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            {dataset.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        )}

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
              GSC Property
            </label>
            <select
              value={selectedSite}
              onChange={(e) => onSelectSite(e.target.value)}
              disabled={sites.length === 0}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F] focus:outline-none focus:ring-2 focus:ring-[#176B87] disabled:bg-slate-50"
            >
              {sites.length === 0 ? (
                <option value={selectedSite}>
                  {selectedSite || 'https://enviro-eng.vercel.app/ (Offline)'}
                </option>
              ) : (
                sites.map((s) => (
                  <option key={s.siteUrl} value={s.siteUrl}>
                    {s.siteUrl} ({s.permissionLevel})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
              Target Country
            </label>
            <select
              value={countryFilter}
              onChange={(e) => onChangeCountryFilter(e.target.value as 'pak' | 'ALL')}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F] focus:outline-none focus:ring-2 focus:ring-[#176B87]"
            >
              <option value="pak">Pakistan (PAK — Default)</option>
              <option value="ALL">All Countries</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
              Date Window
            </label>
            <select
              value={datePreset}
              onChange={(e) => onChangeDatePreset(e.target.value as DatePreset)}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F] focus:outline-none focus:ring-2 focus:ring-[#176B87]"
            >
              <option value="7d">Last 7 Days</option>
              <option value="28d">Last 28 Days</option>
              <option value="3m">Last 3 Months</option>
              <option value="6m">Last 6 Months</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
              Filter Query Contains
            </label>
            <input
              type="text"
              value={queryFilter}
              onChange={(e) => onChangeQueryFilter(e.target.value)}
              placeholder="e.g. geomembrane"
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F] focus:outline-none focus:ring-2 focus:ring-[#176B87]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
              Filter Page URL Contains
            </label>
            <input
              type="text"
              value={pageFilter}
              onChange={(e) => onChangePageFilter(e.target.value)}
              placeholder="e.g. /products/"
              className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#102B3F] focus:outline-none focus:ring-2 focus:ring-[#176B87]"
            />
          </div>
        </div>

        {datePreset === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
                Custom Start Date
              </label>
              <input
                type="date"
                value={customStart}
                onChange={(e) => onChangeCustomStart(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono-tech text-[#102B3F]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#516270] mb-1">
                Custom End Date
              </label>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => onChangeCustomEnd(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono-tech text-[#102B3F]"
              />
            </div>
          </div>
        )}
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Total Organic Clicks
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#102B3F]">
            {isDataAvailable ? totals.clicks.toLocaleString() : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {totals?.clicksDelta !== null && totals?.clicksDelta !== undefined ? (
              <span
                className={`inline-flex items-center gap-0.5 font-mono-tech font-semibold ${
                  totals.clicksDelta >= 0 ? 'text-[#236B50]' : 'text-red-600'
                }`}
              >
                {totals.clicksDelta >= 0 ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {totals.clicksDelta >= 0 ? `+${totals.clicksDelta}` : totals.clicksDelta} vs prev
              </span>
            ) : isDataAvailable ? (
              'Verified Search Console'
            ) : (
              'Unavailable (connect GSC or CSV)'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Total Impressions
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#102B3F]">
            {isDataAvailable ? totals.impressions.toLocaleString() : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {totals?.impressionsDelta !== null && totals?.impressionsDelta !== undefined ? (
              <span
                className={`inline-flex items-center gap-0.5 font-mono-tech font-semibold ${
                  totals.impressionsDelta >= 0 ? 'text-[#236B50]' : 'text-red-600'
                }`}
              >
                {totals.impressionsDelta >= 0
                  ? `+${totals.impressionsDelta.toLocaleString()}`
                  : totals.impressionsDelta.toLocaleString()}{' '}
                vs prev
              </span>
            ) : isDataAvailable ? (
              `${countryFilter === 'pak' ? 'Pakistan' : 'Global'} search appearances`
            ) : (
              'Unavailable (connect GSC or CSV)'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Average CTR
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#176B87]">
            {isDataAvailable ? `${totals.ctr.toFixed(2)}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {isDataAvailable ? 'Clicks / Impressions ratio' : 'Unavailable'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Avg Search Position
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#236B50]">
            {isDataAvailable && totals.position > 0 ? totals.position.toFixed(1) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {totals?.positionDelta !== null && totals?.positionDelta !== undefined ? (
              <span
                className={`font-mono-tech font-semibold ${
                  totals.positionDelta >= 0 ? 'text-[#236B50]' : 'text-red-600'
                }`}
              >
                {totals.positionDelta >= 0
                  ? `▲ +${totals.positionDelta.toFixed(1)} improved`
                  : `▼ ${totals.positionDelta.toFixed(1)}`}
              </span>
            ) : (
              'GSC mean SERP position'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Tracked Keywords
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#102B3F]">
            {keywords.length}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {keywords.filter((k) => k.category === 'primary').length} primary ·{' '}
            {keywords.filter((k) => k.category !== 'primary').length} variations/custom
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Keywords with Visibility
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#102B3F]">
            {isDataAvailable ? keywordVisibilityCount : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {isDataAvailable
              ? `Matched out of ${keywords.length} tracked`
              : 'Requires GSC or CSV query data'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Pages Receiving Visibility
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-2xl font-extrabold text-[#102B3F]">
            {isDataAvailable ? totals.uniquePages : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270]">
            {isDataAvailable ? 'Distinct landing URLs' : 'Unavailable'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#516270]">
            Active Data Window
          </p>
          <p className="mt-2 font-mono-tech tabular-nums text-sm font-bold text-[#102B3F]">
            {dataset.dateStart && dataset.dateEnd
              ? `${dataset.dateStart} → ${dataset.dateEnd}`
              : 'Not Loaded'}
          </p>
          <p className="mt-1 text-[11px] text-[#516270] flex items-center gap-1">
            <Globe className="w-3 h-3 text-[#176B87]" />
            <span>{countryFilter === 'pak' ? 'Pakistan (PAK)' : 'All Countries'}</span>
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <DailyTrendChart dailyRows={dataset.dailyRows} isConnected={dataset.source !== 'none'} />
        <TopQueriesBarChart queryRows={dataset.queryRows} />
      </div>

      {/* Saved Historical Snapshots */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#176B87]" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-[#102B3F]">
              Saved Search Console Snapshots ({snapshots.length})
            </h3>
          </div>
          <span className="text-xs text-[#516270]">
            Persisted in Firestore for historical baseline comparison
          </span>
        </div>

        {!user ? (
          <p className="text-xs text-[#516270]">
            Sign in with Google to save and compare historical Search Console snapshots.
          </p>
        ) : snapshots.length === 0 ? (
          <p className="text-xs text-[#516270]">
            No snapshots saved yet. Fetch GSC data or import a CSV export, then click{' '}
            <strong>Save Snapshot</strong>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[#516270] uppercase text-[11px]">
                  <th className="py-2 pr-4 font-semibold">Snapshot Label</th>
                  <th className="py-2 pr-4 font-semibold">Source</th>
                  <th className="py-2 pr-4 font-semibold">Period</th>
                  <th className="py-2 pr-4 font-semibold text-right">Clicks</th>
                  <th className="py-2 pr-4 font-semibold text-right">Impressions</th>
                  <th className="py-2 pr-4 font-semibold text-right">Avg Pos</th>
                  <th className="py-2 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {snapshots.map((snap) => (
                  <tr key={snap.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-semibold text-[#102B3F]">{snap.label}</td>
                    <td className="py-2.5 pr-4 uppercase font-mono-tech">{snap.source}</td>
                    <td className="py-2.5 pr-4 font-mono-tech tabular-nums">
                      {snap.dateStart} → {snap.dateEnd} ({snap.country})
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono-tech tabular-nums">
                      {snap.clicks.toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono-tech tabular-nums">
                      {snap.impressions.toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono-tech tabular-nums">
                      {snap.position > 0 ? snap.position.toFixed(1) : '—'}
                    </td>
                    <td className="py-2.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onLoadSnapshot(snap)}
                        className="px-2.5 py-1 rounded bg-[#102B3F] hover:bg-[#176B87] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSnapshot(snap.id)}
                        className="px-2 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
