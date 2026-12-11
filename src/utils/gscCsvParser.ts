import type { GscDailyRow, GscPageRow, GscQueryRow } from '../lib/firebaseSeo';

export interface ParsedGscCsvDataset {
  kind: 'queries' | 'pages' | 'dates' | 'mixed';
  queryRows: GscQueryRow[];
  pageRows: GscPageRow[];
  dailyRows: GscDailyRow[];
  totalClicks: number;
  totalImpressions: number;
  avgCtr: number;
  avgPosition: number;
  warnings: string[];
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseNumeric(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[,%\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function parseGoogleSearchConsoleCsv(csvText: string): ParsedGscCsvDataset {
  const cleanText = csvText.replace(/^\uFEFF/, '').trim();
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one data row.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());

  const queryIdx = headers.findIndex((h) => h === 'top queries' || h === 'query' || h === 'keyword');
  const pageIdx = headers.findIndex((h) => h === 'top pages' || h === 'page' || h === 'url' || h === 'landing page');
  const dateIdx = headers.findIndex((h) => h === 'date');
  const clicksIdx = headers.findIndex((h) => h === 'clicks');
  const impIdx = headers.findIndex((h) => h === 'impressions');
  const ctrIdx = headers.findIndex((h) => h === 'ctr');
  const posIdx = headers.findIndex((h) => h === 'position' || h === 'average position');

  if (clicksIdx === -1 || impIdx === -1) {
    throw new Error('Invalid Search Console CSV: missing Clicks or Impressions column.');
  }
  if (queryIdx === -1 && pageIdx === -1 && dateIdx === -1) {
    throw new Error(
      'CSV must contain a dimension column such as "Top queries" (Query), "Top pages" (Page), or "Date".'
    );
  }

  const queryRows: GscQueryRow[] = [];
  const pageRows: GscPageRow[] = [];
  const dailyRows: GscDailyRow[] = [];
  const warnings: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    if (cells.length === 0) continue;

    const clicks = parseNumeric(cells[clicksIdx]);
    const impressions = parseNumeric(cells[impIdx]);
    const rawCtr = ctrIdx !== -1 ? parseNumeric(cells[ctrIdx]) : impressions > 0 ? (clicks / impressions) * 100 : 0;
    const position = posIdx !== -1 ? parseNumeric(cells[posIdx]) : 0;

    if (queryIdx !== -1 && cells[queryIdx]) {
      queryRows.push({
        query: cells[queryIdx],
        page: pageIdx !== -1 ? cells[pageIdx] || undefined : undefined,
        clicks,
        impressions,
        ctr: Number(rawCtr.toFixed(2)),
        position: Number(position.toFixed(2)),
      });
    } else if (pageIdx !== -1 && cells[pageIdx]) {
      pageRows.push({
        page: cells[pageIdx],
        clicks,
        impressions,
        ctr: Number(rawCtr.toFixed(2)),
        position: Number(position.toFixed(2)),
      });
    } else if (dateIdx !== -1 && cells[dateIdx]) {
      dailyRows.push({
        date: cells[dateIdx],
        clicks,
        impressions,
        ctr: Number(rawCtr.toFixed(2)),
        position: Number(position.toFixed(2)),
      });
    }
  }

  if (queryRows.length === 0 && pageRows.length === 0 && dailyRows.length === 0) {
    throw new Error('No recognizable Search Console rows found in the uploaded CSV.');
  }

  const baseRows =
    dailyRows.length > 0 ? dailyRows : pageRows.length > 0 ? pageRows : queryRows;

  const totalClicks = baseRows.reduce((acc, r) => acc + r.clicks, 0);
  const totalImpressions = baseRows.reduce((acc, r) => acc + r.impressions, 0);
  const avgCtr = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;

  let weightedPosSum = 0;
  let weightTotal = 0;
  for (const r of baseRows) {
    if (r.position > 0) {
      const w = r.impressions > 0 ? r.impressions : 1;
      weightedPosSum += r.position * w;
      weightTotal += w;
    }
  }
  const avgPosition = weightTotal > 0 ? Number((weightedPosSum / weightTotal).toFixed(2)) : 0;

  if (queryRows.length > 0 && dailyRows.length === 0) {
    warnings.push('Uploaded Queries CSV contains query metrics without a daily date time series (Dates.csv).');
  }

  const kind: ParsedGscCsvDataset['kind'] =
    queryRows.length > 0 && pageRows.length === 0 && dailyRows.length === 0
      ? 'queries'
      : pageRows.length > 0 && queryRows.length === 0 && dailyRows.length === 0
        ? 'pages'
        : dailyRows.length > 0 && queryRows.length === 0 && pageRows.length === 0
          ? 'dates'
          : 'mixed';

  return {
    kind,
    queryRows,
    pageRows,
    dailyRows: dailyRows.sort((a, b) => a.date.localeCompare(b.date)),
    totalClicks,
    totalImpressions,
    avgCtr,
    avgPosition,
    warnings,
  };
}
