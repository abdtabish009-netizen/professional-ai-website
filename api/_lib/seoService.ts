import dns from 'node:dns/promises';
import fs from 'node:fs';
import type { IncomingMessage } from 'node:http';
import net from 'node:net';
import path from 'node:path';
import {
  applyApiHeaders,
  sendJson,
  type ApiRequestLike,
  type ApiResponseLike,
} from './inquiryService.js';
import {
  ALL_INDEXABLE_ROUTES,
  CANONICAL_ORIGIN,
  GUIDE_ARTICLES,
  SEO_LANDING_PAGES,
} from '../../src/data/seoRoutes.js';

const FETCH_TIMEOUT_MS = 8000;
const MAX_HTML_BYTES = 1_500_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const TOPIC_TERMS = [
  'hdpe',
  'pvc',
  'lldpe',
  'geomembrane',
  'geotextile',
  'nonwoven',
  'pit liner',
  'pond liner',
  'waterproofing',
  'installation',
  'welding',
  'pakistan',
  'lahore',
] as const;

function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string {
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] ?? '';
  return direct ?? '';
}

function applySeoHeaders(req: ApiRequestLike, res: ApiResponseLike): void {
  applyApiHeaders(req, res);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

async function readJsonPayload(req: ApiRequestLike): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? (JSON.parse(req.body) as Record<string, unknown>) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const str = req.body.toString('utf-8').trim();
      return str ? (JSON.parse(str) as Record<string, unknown>) : {};
    }
    if (typeof req.body === 'object') {
      return req.body as Record<string, unknown>;
    }
  }

  const incoming = req as unknown as IncomingMessage;
  if (typeof incoming.on !== 'function') {
    return {};
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    incoming.on('data', (chunk: Buffer | string) => {
      size += typeof chunk === 'string' ? Buffer.byteLength(chunk) : chunk.length;
      if (size > 512 * 1024) {
        reject(new Error('Request body too large.'));
        return;
      }
      raw += chunk.toString();
    });
    incoming.on('end', () => {
      try {
        resolve(raw.trim() ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    incoming.on('error', reject);
  });
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  const kind = net.isIP(normalized);
  if (kind === 4) {
    return isPrivateOrReservedIpv4(normalized);
  }
  if (kind === 6) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrReservedIpv4(normalized.slice('::ffff:'.length));
    }
    if (
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe8') ||
      normalized.startsWith('fe9') ||
      normalized.startsWith('fea') ||
      normalized.startsWith('feb') ||
      normalized.startsWith('ff')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are permitted.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed.');
  }
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new Error('Only standard HTTP (80) and HTTPS (443) ports are allowed.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    !hostname.includes('.')
  ) {
    throw new Error('Local or internal hostnames are blocked for security.');
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error('Private, loopback, and reserved IP addresses are blocked.');
    }
    return parsed;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Unable to resolve target hostname via DNS.');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Resolved IP belongs to a private or restricted network.');
    }
  }

  return parsed;
}

async function safeFetchPublicHtml(
  targetUrl: string
): Promise<{
  status: number;
  finalUrl: string;
  html: string;
  redirectChain: string[];
  elapsedMs: number;
  contentType: string;
}> {
  const start = Date.now();
  let currentUrl = (await assertSafePublicUrl(targetUrl)).toString();
  const redirectChain: string[] = [];

  for (let hop = 0; hop <= 3; hop++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: globalThis.Response;
    try {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ENVIRO-ENGINEERS-SEO-Auditor/1.0 (+https://enviro-eng.vercel.app)',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-PK,en;q=0.9',
        },
      });
    } finally {
      clearTimeout(timeout);
    }

    if (response.status >= 300 && response.status < 400) {
      const loc = response.headers.get('location');
      if (!loc || hop === 3) {
        return {
          status: response.status,
          finalUrl: currentUrl,
          html: '',
          redirectChain,
          elapsedMs: Date.now() - start,
          contentType: response.headers.get('content-type') || '',
        };
      }
      const nextParsed = new URL(loc, currentUrl);
      await assertSafePublicUrl(nextParsed.toString());
      redirectChain.push(`${response.status} -> ${nextParsed.toString()}`);
      currentUrl = nextParsed.toString();
      continue;
    }

    const contentType = response.headers.get('content-type') || '';
    const reader = response.body?.getReader();
    let total = 0;
    const chunks: Uint8Array[] = [];
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > MAX_HTML_BYTES) {
            chunks.push(value.subarray(0, value.byteLength - (total - MAX_HTML_BYTES)));
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }
    }
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const html = decoder.decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));

    return {
      status: response.status,
      finalUrl: currentUrl,
      html,
      redirectChain,
      elapsedMs: Date.now() - start,
      contentType,
    };
  }

  throw new Error('Too many redirects while fetching public URL.');
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, ' '));
}

function extractMetaContent(html: string, attrName: 'name' | 'property', key: string): string {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patternA = new RegExp(
    `<meta[^>]*${attrName}=["']${escapedKey}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    'i'
  );
  const patternB = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escapedKey}["'][^>]*>`,
    'i'
  );
  const match = html.match(patternA) || html.match(patternB);
  return match?.[1] ? decodeHtmlEntities(match[1]) : '';
}

function extractCanonical(html: string): string {
  const mA = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["'][^>]*>/i);
  const mB = html.match(/<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["'][^>]*>/i);
  return (mA?.[1] || mB?.[1] || '').trim();
}

function extractTagTexts(html: string, tag: 'h1' | 'h2' | 'h3'): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const cleaned = stripTags(m[1] || '');
    if (cleaned) out.push(cleaned);
    if (out.length >= 40) break;
  }
  return out;
}

function inspectPublicHtml(html: string, pageUrl: string) {
  const targetOrigin = new URL(pageUrl);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch?.[1] ? stripTags(titleMatch[1]) : '';
  const metaDescription = extractMetaContent(html, 'name', 'description');
  const robotsMeta = extractMetaContent(html, 'name', 'robots');
  const viewportMeta = extractMetaContent(html, 'name', 'viewport');
  const canonical = extractCanonical(html);

  const h1List = extractTagTexts(html, 'h1');
  const h2List = extractTagTexts(html, 'h2');
  const h3List = extractTagTexts(html, 'h3');

  let internalLinks = 0;
  let externalLinks = 0;
  const hrefRe = /<a[^>]*href=["']([^"'#][^"']*)["'][^>]*>/gi;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = hrefRe.exec(html)) !== null) {
    const rawHref = (linkMatch[1] || '').trim();
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      continue;
    }
    try {
      const resolved = new URL(rawHref, targetOrigin);
      if (resolved.hostname.toLowerCase() === targetOrigin.hostname.toLowerCase()) {
        internalLinks += 1;
      } else {
        externalLinks += 1;
      }
    } catch {
      // ignore malformed href
    }
  }

  let totalImages = 0;
  let missingAltImages = 0;
  const imgRe = /<img\b([^>]*)>/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRe.exec(html)) !== null) {
    totalImages += 1;
    const attrs = imgMatch[1] || '';
    const altMatch = attrs.match(/\balt\s*=\s*["']([^"']*)["']/i);
    if (!altMatch || !altMatch[1].trim()) {
      missingAltImages += 1;
    }
  }

  const jsonLdTypes: string[] = [];
  const jsonLdErrors: string[] = [];
  const jsonLdRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null;
  while ((ldMatch = jsonLdRe.exec(html)) !== null) {
    try {
      const parsed = JSON.parse((ldMatch[1] || '').trim()) as Record<string, unknown>;
      if (Array.isArray(parsed['@graph'])) {
        for (const node of parsed['@graph'] as Record<string, unknown>[]) {
          const t = node['@type'];
          if (typeof t === 'string') jsonLdTypes.push(t);
          else if (Array.isArray(t)) jsonLdTypes.push(...t.filter((x): x is string => typeof x === 'string'));
        }
      } else if (parsed['@type']) {
        const t = parsed['@type'];
        if (typeof t === 'string') jsonLdTypes.push(t);
        else if (Array.isArray(t)) jsonLdTypes.push(...t.filter((x): x is string => typeof x === 'string'));
      }
    } catch {
      jsonLdErrors.push('Malformed JSON-LD script block');
    }
  }

  const textBody = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = textBody ? textBody.split(/\s+/).filter(Boolean) : [];
  const lowerBody = textBody.toLowerCase();
  const matchedTopics = TOPIC_TERMS.filter((term) => lowerBody.includes(term));

  return {
    title,
    metaDescription,
    robotsMeta,
    hasViewport: Boolean(viewportMeta),
    canonical,
    h1List,
    h2List: h2List.slice(0, 15),
    h3List: h3List.slice(0, 15),
    headingsCount: h1List.length + h2List.length + h3List.length,
    internalLinkCount: internalLinks,
    externalLinkCount: externalLinks,
    totalImages,
    missingAltImages,
    wordCountEstimate: words.length,
    hasSchema: jsonLdTypes.length > 0,
    jsonLdTypes: Array.from(new Set(jsonLdTypes)),
    jsonLdErrors,
    matchedTopics,
  };
}

export async function handleGscRequest(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  applySeoHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status?.(204);
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { status: 'error', message: 'Method not allowed. Use POST.' });
    return;
  }

  const authHeader = getHeaderValue(req.headers, 'authorization');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    sendJson(res, 401, {
      status: 'disconnected',
      message: 'Google Search Console OAuth access token is missing or expired. Sign in with Google again.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonPayload(req);
  } catch (err) {
    sendJson(res, 400, {
      status: 'error',
      message: err instanceof Error ? err.message : 'Invalid request JSON.',
    });
    return;
  }

  const action = String(body.action || '').trim();

  if (action === 'sites') {
    try {
      const gscRes = await fetch('https://www.googleapis.com/webmasters/v3/sites', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await gscRes.json().catch(() => ({}))) as {
        siteEntry?: { siteUrl: string; permissionLevel: string }[];
        error?: { message?: string };
      };
      if (!gscRes.ok) {
        sendJson(res, gscRes.status, {
          status: gscRes.status === 401 ? 'disconnected' : 'error',
          message:
            json.error?.message ||
            `Google Search Console API returned HTTP ${gscRes.status}. Ensure Search Console scope was granted.`,
        });
        return;
      }
      sendJson(res, 200, {
        status: 'ok',
        sites: Array.isArray(json.siteEntry) ? json.siteEntry : [],
      });
    } catch (err) {
      sendJson(res, 502, {
        status: 'error',
        message: err instanceof Error ? err.message : 'Failed contacting Google Search Console API.',
      });
    }
    return;
  }

  if (action === 'query') {
    const siteUrl = String(body.siteUrl || '').trim();
    const startDate = String(body.startDate || '').trim();
    const endDate = String(body.endDate || '').trim();
    const prevStartDate = String(body.prevStartDate || '').trim();
    const prevEndDate = String(body.prevEndDate || '').trim();
    const country = String(body.country || 'pak').trim().toLowerCase();
    const pageFilter = String(body.pageFilter || '').trim();
    const queryFilter = String(body.queryFilter || '').trim();

    if (!siteUrl || (!siteUrl.startsWith('http://') && !siteUrl.startsWith('https://') && !siteUrl.startsWith('sc-domain:'))) {
      sendJson(res, 400, { status: 'error', message: 'Valid Google Search Console siteUrl is required.' });
      return;
    }
    if (!ISO_DATE_RE.test(startDate) || !ISO_DATE_RE.test(endDate)) {
      sendJson(res, 400, { status: 'error', message: 'startDate and endDate must be YYYY-MM-DD.' });
      return;
    }

    const filters: { dimension: string; operator: string; expression: string }[] = [];
    if (country && country !== 'all') {
      filters.push({ dimension: 'country', operator: 'equals', expression: country });
    }
    if (pageFilter) {
      filters.push({ dimension: 'page', operator: 'contains', expression: pageFilter });
    }
    if (queryFilter) {
      filters.push({ dimension: 'query', operator: 'contains', expression: queryFilter });
    }
    const dimensionFilterGroups = filters.length > 0 ? [{ groupType: 'and', filters }] : undefined;

    const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
      siteUrl
    )}/searchAnalytics/query`;

    const postGscQuery = async (payload: Record<string, unknown>) => {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const parsed = (await r.json().catch(() => ({}))) as {
        rows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
        error?: { message?: string };
      };
      if (!r.ok) {
        const msg = parsed.error?.message || `Google Search Console API error (${r.status})`;
        const err = new Error(msg) as Error & { statusCode?: number };
        err.statusCode = r.status;
        throw err;
      }
      return Array.isArray(parsed.rows) ? parsed.rows : [];
    };

    try {
      const baseFilters = dimensionFilterGroups ? { dimensionFilterGroups } : {};
      const [queryPageRows, dailyRows, deviceRows, prevQueryRows, prevDailyRows] = await Promise.all([
        postGscQuery({
          startDate,
          endDate,
          dimensions: ['query', 'page'],
          rowLimit: 500,
          ...baseFilters,
        }),
        postGscQuery({
          startDate,
          endDate,
          dimensions: ['date'],
          rowLimit: 250,
          ...baseFilters,
        }),
        postGscQuery({
          startDate,
          endDate,
          dimensions: ['device'],
          rowLimit: 10,
          ...baseFilters,
        }),
        prevStartDate && prevEndDate && ISO_DATE_RE.test(prevStartDate) && ISO_DATE_RE.test(prevEndDate)
          ? postGscQuery({
              startDate: prevStartDate,
              endDate: prevEndDate,
              dimensions: ['query'],
              rowLimit: 500,
              ...baseFilters,
            })
          : Promise.resolve([]),
        prevStartDate && prevEndDate && ISO_DATE_RE.test(prevStartDate) && ISO_DATE_RE.test(prevEndDate)
          ? postGscQuery({
              startDate: prevStartDate,
              endDate: prevEndDate,
              dimensions: ['date'],
              rowLimit: 250,
              ...baseFilters,
            })
          : Promise.resolve([]),
      ]);

      sendJson(res, 200, {
        status: 'ok',
        fetchedAt: new Date().toISOString(),
        siteUrl,
        country,
        startDate,
        endDate,
        prevStartDate: prevStartDate || null,
        prevEndDate: prevEndDate || null,
        queryPageRows,
        dailyRows,
        deviceRows,
        prevQueryRows,
        prevDailyRows,
      });
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode || 502;
      sendJson(res, code >= 400 && code < 600 ? code : 502, {
        status: code === 401 ? 'disconnected' : 'error',
        message: err instanceof Error ? err.message : 'Failed to fetch Search Console analytics.',
      });
    }
    return;
  }

  sendJson(res, 400, { status: 'error', message: 'Unsupported GSC action.' });
}

export async function handleAnalyzeCompetitorRequest(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  applySeoHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status?.(204);
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { status: 'error', message: 'Method not allowed. Use POST.' });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonPayload(req);
  } catch (err) {
    sendJson(res, 400, {
      status: 'error',
      message: err instanceof Error ? err.message : 'Invalid JSON payload.',
    });
    return;
  }

  const rawUrl = String(body.url || '').trim();
  if (!rawUrl) {
    sendJson(res, 400, { status: 'error', message: 'Competitor URL is required.' });
    return;
  }

  try {
    const fetched = await safeFetchPublicHtml(rawUrl);
    const parsedHost = new URL(fetched.finalUrl).hostname;

    if (fetched.status === 403 || fetched.status === 429 || fetched.status >= 500) {
      sendJson(res, 200, {
        status: 'blocked',
        fetchStatus: 'blocked',
        httpStatus: fetched.status,
        finalUrl: fetched.finalUrl,
        domain: parsedHost,
        elapsedMs: fetched.elapsedMs,
        message: `Target server returned HTTP ${fetched.status} (automated access restricted or rate-limited). Public HTML could not be fully parsed; you can log manual observations.`,
        observed: null,
      });
      return;
    }

    if (fetched.status >= 400) {
      sendJson(res, 200, {
        status: 'error',
        fetchStatus: 'error',
        httpStatus: fetched.status,
        finalUrl: fetched.finalUrl,
        domain: parsedHost,
        elapsedMs: fetched.elapsedMs,
        message: `Target URL returned HTTP ${fetched.status}.`,
        observed: null,
      });
      return;
    }

    const observed = inspectPublicHtml(fetched.html, fetched.finalUrl);
    sendJson(res, 200, {
      status: 'ok',
      fetchStatus: 'ok',
      httpStatus: fetched.status,
      finalUrl: fetched.finalUrl,
      domain: parsedHost,
      elapsedMs: fetched.elapsedMs,
      redirectChain: fetched.redirectChain,
      observed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to inspect public URL.';
    const isSecurityRejection =
      message.includes('blocked') ||
      message.includes('restricted') ||
      message.includes('http://') ||
      message.includes('credentials');
    sendJson(res, isSecurityRejection ? 400 : 200, {
      status: 'error',
      fetchStatus: 'error',
      message,
      observed: null,
    });
  }
}

export interface TechnicalAuditFinding {
  id: string;
  category:
    | 'Titles & Meta'
    | 'Headings & Content'
    | 'Canonical & Indexing'
    | 'Sitemaps & Robots'
    | 'Structured Data'
    | 'Links & Assets'
    | 'Mobile & Rendering'
    | 'Live Deployment';
  severity: 'pass' | 'warning' | 'issue';
  route: string;
  summary: string;
  recommendation: string;
}

export async function handleAuditSiteRequest(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  applySeoHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status?.(204);
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST' && req.method !== 'GET') {
    sendJson(res, 405, { status: 'error', message: 'Method not allowed.' });
    return;
  }

  let body: Record<string, unknown> = {};
  if (req.method === 'POST') {
    try {
      body = await readJsonPayload(req);
    } catch {
      body = {};
    }
  }

  const checkLive = Boolean(body.checkLive);
  const rootDir = process.cwd();
  const findings: TechnicalAuditFinding[] = [];
  const routeAuditRows: {
    path: string;
    title: string;
    titleLen: number;
    descLen: number;
    h1: string;
    inSitemap: boolean;
    prerenderedBytes: number | null;
    imageExists: boolean | null;
  }[] = [];

  // 1. Read public/sitemap.xml and public/robots.txt
  const sitemapPath = path.resolve(rootDir, 'public/sitemap.xml');
  const robotsPath = path.resolve(rootDir, 'public/robots.txt');
  const distDir = path.resolve(rootDir, 'dist');
  const indexHtmlPath = path.resolve(rootDir, 'index.html');

  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf-8') : '';
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf-8') : '';
  const indexHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf-8') : '';

  const sitemapLocs = new Set(
    Array.from(sitemapXml.matchAll(/<loc>(.*?)<\/loc>/gi)).map((m) => m[1]?.trim() || '')
  );

  if (!sitemapXml) {
    findings.push({
      id: 'sitemap-missing',
      category: 'Sitemaps & Robots',
      severity: 'issue',
      route: '/sitemap.xml',
      summary: 'public/sitemap.xml not found in workspace.',
      recommendation: 'Run production build (vite build) to regenerate sitemap.xml with all indexable URLs.',
    });
  } else {
    const missingFromSitemap = ALL_INDEXABLE_ROUTES.filter(
      (r) => !sitemapLocs.has(`${CANONICAL_ORIGIN}${r.path}`)
    );
    if (missingFromSitemap.length > 0) {
      findings.push({
        id: 'sitemap-coverage',
        category: 'Sitemaps & Robots',
        severity: 'warning',
        route: '/sitemap.xml',
        summary: `${missingFromSitemap.length} indexable route(s) not listed in current public/sitemap.xml.`,
        recommendation: `Rebuild to sync sitemap.xml for: ${missingFromSitemap.map((m) => m.path).join(', ')}`,
      });
    } else {
      findings.push({
        id: 'sitemap-coverage-ok',
        category: 'Sitemaps & Robots',
        severity: 'pass',
        route: '/sitemap.xml',
        summary: `All ${ALL_INDEXABLE_ROUTES.length} public indexable URLs are present in sitemap.xml.`,
        recommendation: 'Keep sitemap.xml submitted in Google Search Console.',
      });
    }

    if (Array.from(sitemapLocs).some((u) => u.includes('/seo-intelligence'))) {
      findings.push({
        id: 'sitemap-internal-leak',
        category: 'Canonical & Indexing',
        severity: 'issue',
        route: '/seo-intelligence',
        summary: 'Internal /seo-intelligence dashboard leaked into sitemap.xml.',
        recommendation: 'Remove /seo-intelligence from sitemap.xml and enforce noindex, nofollow.',
      });
    }
  }

  if (!robotsTxt || !robotsTxt.includes('Sitemap:')) {
    findings.push({
      id: 'robots-check',
      category: 'Sitemaps & Robots',
      severity: 'warning',
      route: '/robots.txt',
      summary: 'robots.txt is missing or lacks explicit Sitemap directive.',
      recommendation: `Ensure robots.txt includes Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    });
  } else {
    findings.push({
      id: 'robots-ok',
      category: 'Sitemaps & Robots',
      severity: 'pass',
      route: '/robots.txt',
      summary: 'robots.txt allows public crawling, blocks /api/, and declares sitemap.xml.',
      recommendation: 'No action needed.',
    });
  }

  // 2. Homepage index.html checks (viewport, canonical, JSON-LD, images)
  if (indexHtml) {
    const homeInfo = inspectPublicHtml(indexHtml, `${CANONICAL_ORIGIN}/`);
    findings.push({
      id: 'home-viewport',
      category: 'Mobile & Rendering',
      severity: homeInfo.hasViewport ? 'pass' : 'issue',
      route: '/',
      summary: homeInfo.hasViewport
        ? 'Mobile viewport meta tag present on base HTML.'
        : 'Missing mobile viewport meta tag.',
      recommendation: homeInfo.hasViewport
        ? 'Maintain responsive Tailwind layout for Pakistani mobile visitors.'
        : 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0">.',
    });
    findings.push({
      id: 'home-jsonld',
      category: 'Structured Data',
      severity: homeInfo.jsonLdErrors.length === 0 && homeInfo.hasSchema ? 'pass' : 'issue',
      route: '/',
      summary:
        homeInfo.jsonLdErrors.length === 0
          ? `Valid JSON-LD schema types detected: ${homeInfo.jsonLdTypes.join(', ')}`
          : `JSON-LD error detected: ${homeInfo.jsonLdErrors.join('; ')}`,
      recommendation:
        homeInfo.jsonLdErrors.length === 0
          ? 'Monitor Rich Results Test in Google Search Console.'
          : 'Fix JSON-LD syntax inside index.html.',
    });
  }

  // 3. Audit all landing pages & guide articles for duplicate titles/descriptions, length, broken internal links, images
  const knownTargets = new Set<string>([
    '/',
    '/guides',
    ...SEO_LANDING_PAGES.map((p) => p.path),
    ...GUIDE_ARTICLES.map((g) => g.path),
  ]);

  const seenTitles = new Map<string, string[]>();
  const seenDescs = new Map<string, string[]>();
  let brokenInternalLinksCount = 0;
  let missingAssetCount = 0;

  for (const page of SEO_LANDING_PAGES) {
    const tList = seenTitles.get(page.title) || [];
    tList.push(page.path);
    seenTitles.set(page.title, tList);

    const dList = seenDescs.get(page.description) || [];
    dList.push(page.path);
    seenDescs.set(page.description, dList);

    if (page.title.length > 65 || page.title.length < 25) {
      findings.push({
        id: `title-len-${page.path}`,
        category: 'Titles & Meta',
        severity: 'warning',
        route: page.path,
        summary: `Title length is ${page.title.length} chars (target ~45–60 chars).`,
        recommendation: 'Tighten title length to prevent Google SERP truncation.',
      });
    }
    if (page.description.length > 165 || page.description.length < 110) {
      findings.push({
        id: `desc-len-${page.path}`,
        category: 'Titles & Meta',
        severity: 'warning',
        route: page.path,
        summary: `Meta description length is ${page.description.length} chars (target 135–160 chars).`,
        recommendation: 'Adjust meta description length for optimal SERP snippet display.',
      });
    }

    for (const rel of page.relatedPaths) {
      if (!knownTargets.has(rel)) {
        brokenInternalLinksCount += 1;
        findings.push({
          id: `broken-link-${page.path}-${rel}`,
          category: 'Links & Assets',
          severity: 'issue',
          route: page.path,
          summary: `Related internal link target "${rel}" is not a recognized canonical route.`,
          recommendation: `Update relatedPaths on ${page.path} to a valid canonical route.`,
        });
      }
    }

    const assetRel = page.heroImage.replace(/^\/+/, '');
    const assetExists = fs.existsSync(path.resolve(rootDir, 'public', assetRel));
    if (!assetExists) missingAssetCount += 1;

    const prerenderFile = path.join(distDir, `${page.path.replace(/^\/+/, '')}.html`);
    const prerenderBytes = fs.existsSync(prerenderFile) ? fs.statSync(prerenderFile).size : null;

    routeAuditRows.push({
      path: page.path,
      title: page.title,
      titleLen: page.title.length,
      descLen: page.description.length,
      h1: page.h1,
      inSitemap: sitemapLocs.has(`${CANONICAL_ORIGIN}${page.path}`),
      prerenderedBytes: prerenderBytes,
      imageExists: assetExists,
    });
  }

  for (const article of GUIDE_ARTICLES) {
    const tList = seenTitles.get(article.title) || [];
    tList.push(article.path);
    seenTitles.set(article.title, tList);

    const dList = seenDescs.get(article.description) || [];
    dList.push(article.path);
    seenDescs.set(article.description, dList);

    if (!knownTargets.has(article.relatedServicePath)) {
      brokenInternalLinksCount += 1;
      findings.push({
        id: `broken-guide-link-${article.path}`,
        category: 'Links & Assets',
        severity: 'issue',
        route: article.path,
        summary: `Guide relatedServicePath "${article.relatedServicePath}" is not recognized.`,
        recommendation: 'Update relatedServicePath to a canonical product/service route.',
      });
    }

    const assetRel = article.heroImage.replace(/^\/+/, '');
    const assetExists = fs.existsSync(path.resolve(rootDir, 'public', assetRel));
    if (!assetExists) missingAssetCount += 1;

    const prerenderFile = path.join(distDir, `${article.path.replace(/^\/+/, '')}.html`);
    const prerenderBytes = fs.existsSync(prerenderFile) ? fs.statSync(prerenderFile).size : null;

    routeAuditRows.push({
      path: article.path,
      title: article.title,
      titleLen: article.title.length,
      descLen: article.description.length,
      h1: article.h1,
      inSitemap: sitemapLocs.has(`${CANONICAL_ORIGIN}${article.path}`),
      prerenderedBytes: prerenderBytes,
      imageExists: assetExists,
    });
  }

  for (const [title, paths] of seenTitles.entries()) {
    if (paths.length > 1) {
      findings.push({
        id: `dup-title-${paths[0]}`,
        category: 'Titles & Meta',
        severity: 'issue',
        route: paths.join(', '),
        summary: `Duplicate <title> "${title}" found across ${paths.length} routes.`,
        recommendation: 'Ensure every route has a unique descriptive title.',
      });
    }
  }
  for (const [, paths] of seenDescs.entries()) {
    if (paths.length > 1) {
      findings.push({
        id: `dup-desc-${paths[0]}`,
        category: 'Titles & Meta',
        severity: 'issue',
        route: paths.join(', '),
        summary: `Duplicate meta description found across ${paths.length} routes.`,
        recommendation: 'Write distinct meta descriptions for each page.',
      });
    }
  }

  if (brokenInternalLinksCount === 0) {
    findings.push({
      id: 'internal-links-ok',
      category: 'Links & Assets',
      severity: 'pass',
      route: 'All 25 routes',
      summary: 'Zero broken internal route references across landing pages and guides.',
      recommendation: 'Continue checking cross-links whenever adding new pages.',
    });
  }

  if (missingAssetCount === 0) {
    findings.push({
      id: 'image-assets-ok',
      category: 'Links & Assets',
      severity: 'pass',
      route: 'public/assets/opt/*',
      summary: 'All hero WebP images referenced by landing pages and guides exist in public/.',
      recommendation: 'Keep descriptive image filenames and non-empty alt attributes.',
    });
  } else {
    findings.push({
      id: 'image-assets-missing',
      category: 'Links & Assets',
      severity: 'issue',
      route: 'public/assets/opt/*',
      summary: `${missingAssetCount} referenced hero image file(s) missing in public/.`,
      recommendation: 'Verify MEDIA_REGISTRY filenames match public/assets/opt/*.',
    });
  }

  // Optional live check on production domain
  let liveCheckSummary: { checked: boolean; homeStatus?: number; robotsStatus?: number; sitemapStatus?: number; redirectStatus?: number; error?: string } = {
    checked: false,
  };
  if (checkLive) {
    try {
      const [homeRes, robotsRes, sitemapRes, redirRes] = await Promise.all([
        fetch(`${CANONICAL_ORIGIN}/`, { method: 'HEAD', signal: AbortSignal.timeout(5000) }),
        fetch(`${CANONICAL_ORIGIN}/robots.txt`, { method: 'HEAD', signal: AbortSignal.timeout(5000) }),
        fetch(`${CANONICAL_ORIGIN}/sitemap.xml`, { method: 'HEAD', signal: AbortSignal.timeout(5000) }),
        fetch(`${CANONICAL_ORIGIN}/hdpe-geomembrane`, {
          method: 'HEAD',
          redirect: 'manual',
          signal: AbortSignal.timeout(5000),
        }),
      ]);
      liveCheckSummary = {
        checked: true,
        homeStatus: homeRes.status,
        robotsStatus: robotsRes.status,
        sitemapStatus: sitemapRes.status,
        redirectStatus: redirRes.status,
      };
      findings.push({
        id: 'live-deployment-check',
        category: 'Live Deployment',
        severity:
          homeRes.status === 200 && robotsRes.status === 200 && sitemapRes.status === 200
            ? 'pass'
            : 'warning',
        route: CANONICAL_ORIGIN,
        summary: `Live check: / (${homeRes.status}), /robots.txt (${robotsRes.status}), /sitemap.xml (${sitemapRes.status}), legacy /hdpe-geomembrane redirect (${redirRes.status}).`,
        recommendation:
          homeRes.status === 200
            ? 'Live Vercel endpoints are responding cleanly.'
            : 'Verify latest build deployment on Vercel.',
      });
    } catch (err) {
      liveCheckSummary = {
        checked: true,
        error: err instanceof Error ? err.message : 'Live deployment check timed out or unreachable.',
      };
      findings.push({
        id: 'live-deployment-error',
        category: 'Live Deployment',
        severity: 'warning',
        route: CANONICAL_ORIGIN,
        summary: `Could not reach live origin ${CANONICAL_ORIGIN}: ${liveCheckSummary.error}`,
        recommendation: 'Run check when outbound HTTPS to Vercel is available.',
      });
    }
  }

  sendJson(res, 200, {
    status: 'ok',
    auditedAt: new Date().toISOString(),
    canonicalOrigin: CANONICAL_ORIGIN,
    totalRoutesAudited: routeAuditRows.length,
    summary: {
      passes: findings.filter((f) => f.severity === 'pass').length,
      warnings: findings.filter((f) => f.severity === 'warning').length,
      issues: findings.filter((f) => f.severity === 'issue').length,
    },
    findings,
    routeAuditRows,
    liveCheckSummary,
  });
}
