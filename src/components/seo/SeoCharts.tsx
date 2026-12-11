import type { GscDailyRow, GscQueryRow } from '../../lib/firebaseSeo';

interface DailyTrendChartProps {
  dailyRows: GscDailyRow[];
  isConnected: boolean;
}

export function DailyTrendChart({ dailyRows, isConnected }: DailyTrendChartProps) {
  if (dailyRows.length < 2) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="font-display text-sm font-bold text-[#102B3F]">
            Organic Clicks &amp; Impressions Trend
          </h3>
          <span className="font-mono-tech text-[11px] text-[#516270] bg-slate-100 px-2 py-0.5 rounded">
            Daily Time Series
          </span>
        </div>
        <div className="h-56 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center text-center px-6">
          <p className="text-sm font-semibold text-[#102B3F]">
            {isConnected
              ? 'No daily Search Console series loaded for this filter'
              : 'Search Console Disconnected — No Time Series Data'}
          </p>
          <p className="mt-1 text-xs text-[#516270] max-w-md">
            Connect Google Search Console with OAuth or upload a Search Console{' '}
            <code className="font-mono-tech bg-white px-1 py-0.5 rounded border border-slate-200">
              Dates.csv
            </code>{' '}
            export to visualize verified daily clicks and impressions.
          </p>
        </div>
      </div>
    );
  }

  const width = 760;
  const height = 240;
  const pad = { top: 20, right: 44, bottom: 32, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxClicks = Math.max(1, ...dailyRows.map((d) => d.clicks));
  const maxImps = Math.max(1, ...dailyRows.map((d) => d.impressions));

  const xFor = (idx: number) =>
    pad.left + (dailyRows.length === 1 ? plotW / 2 : (idx / (dailyRows.length - 1)) * plotW);
  const yClicks = (v: number) => pad.top + plotH - (v / maxClicks) * plotH;
  const yImps = (v: number) => pad.top + plotH - (v / maxImps) * plotH;

  const impPath = dailyRows
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yImps(d.impressions).toFixed(1)}`)
    .join(' ');
  const impAreaPath = `${impPath} L ${xFor(dailyRows.length - 1).toFixed(1)} ${(
    pad.top + plotH
  ).toFixed(1)} L ${xFor(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const clickPath = dailyRows
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yClicks(d.clicks).toFixed(1)}`)
    .join(' ');

  const firstDate = dailyRows[0]?.date ?? '';
  const midDate = dailyRows[Math.floor(dailyRows.length / 2)]?.date ?? '';
  const lastDate = dailyRows[dailyRows.length - 1]?.date ?? '';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-sm font-bold text-[#102B3F]">
            Organic Clicks &amp; Impressions Trend ({dailyRows.length} Days)
          </h3>
          <p className="text-xs text-[#516270]">
            Verified Search Console daily performance ({firstDate} to {lastDate})
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#176B87] font-medium">
            <span className="w-3 h-0.5 bg-[#176B87] inline-block" /> Clicks (Left Axis)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#236B50] font-medium">
            <span className="w-3 h-2 bg-[#236B50]/25 border border-[#236B50] inline-block rounded-xs" />{' '}
            Impressions (Right Axis)
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[460px]"
          role="img"
          aria-label="Daily Search Console clicks and impressions line chart"
        >
          {/* Horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = pad.top + plotH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={pad.left - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono-tech"
                >
                  {Math.round(maxClicks * t)}
                </text>
                <text
                  x={width - pad.right + 6}
                  y={y + 3}
                  textAnchor="start"
                  className="fill-[#236B50] text-[10px] font-mono-tech"
                >
                  {Math.round(maxImps * t)}
                </text>
              </g>
            );
          })}

          {/* Impressions area & stroke */}
          <path d={impAreaPath} fill="#236B50" fillOpacity="0.12" />
          <path d={impPath} fill="none" stroke="#236B50" strokeWidth="1.75" />

          {/* Clicks stroke & dots */}
          <path d={clickPath} fill="none" stroke="#176B87" strokeWidth="2.25" />
          {dailyRows.length <= 45 &&
            dailyRows.map((d, idx) => (
              <circle
                key={d.date}
                cx={xFor(idx)}
                cy={yClicks(d.clicks)}
                r="2.8"
                fill="#176B87"
              >
                <title>
                  {d.date}: {d.clicks} clicks · {d.impressions} impressions · Avg pos{' '}
                  {d.position > 0 ? d.position.toFixed(1) : '—'}
                </title>
              </circle>
            ))}

          {/* Date labels */}
          <text
            x={pad.left}
            y={height - 8}
            textAnchor="start"
            className="fill-slate-500 text-[10px] font-mono-tech"
          >
            {firstDate}
          </text>
          <text
            x={pad.left + plotW / 2}
            y={height - 8}
            textAnchor="middle"
            className="fill-slate-500 text-[10px] font-mono-tech"
          >
            {midDate}
          </text>
          <text
            x={width - pad.right}
            y={height - 8}
            textAnchor="end"
            className="fill-slate-500 text-[10px] font-mono-tech"
          >
            {lastDate}
          </text>
        </svg>
      </div>
    </div>
  );
}

interface TopQueriesBarChartProps {
  queryRows: GscQueryRow[];
}

export function TopQueriesBarChart({ queryRows }: TopQueriesBarChartProps) {
  const top = [...queryRows]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 8);

  if (top.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2">
          Top Queries by Recorded Impressions
        </h3>
        <div className="h-56 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center text-center px-6">
          <p className="text-sm font-semibold text-[#102B3F]">No Recorded Query Data Yet</p>
          <p className="mt-1 text-xs text-[#516270] max-w-sm">
            Sync Google Search Console or import a <code className="font-mono-tech">Queries.csv</code>{' '}
            file to inspect actual search visibility across Pakistan queries.
          </p>
        </div>
      </div>
    );
  }

  const maxImp = Math.max(1, ...top.map((r) => r.impressions));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display text-sm font-bold text-[#102B3F]">
            Top Queries by Impressions
          </h3>
          <p className="text-xs text-[#516270]">Actual recorded Search Console queries</p>
        </div>
        <span className="font-mono-tech text-[11px] text-[#236B50] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
          Top {top.length}
        </span>
      </div>

      <div className="space-y-3">
        {top.map((row) => {
          const pct = Math.max(4, Math.round((row.impressions / maxImp) * 100));
          return (
            <div key={`${row.query}-${row.page || ''}`} className="space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-[#102B3F] truncate" title={row.query}>
                  {row.query}
                </span>
                <span className="font-mono-tech tabular-nums text-[#516270] shrink-0">
                  {row.impressions.toLocaleString()} impr · {row.clicks.toLocaleString()} clicks · pos{' '}
                  {row.position > 0 ? row.position.toFixed(1) : '—'}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#236B50] to-[#176B87]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
