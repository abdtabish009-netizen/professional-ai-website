import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import nodemailer from 'nodemailer';

export interface InquiryRecord {
  referenceId: string;
  submittedAt: string;
  submissionType: 'consultation' | 'product-report';
  name: string;
  company: string;
  phone: string;
  email: string;
  category: string;
  productName?: string;
  quantityOrArea?: string;
  location: string;
  message: string;
}

export interface ApiRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  ip?: string;
  socket?: { remoteAddress?: string };
}

export interface ApiResponseLike {
  status?: (code: number) => ApiResponseLike;
  statusCode?: number;
  setHeader: (name: string, value: string | string[]) => unknown;
  json?: (payload: unknown) => unknown;
  end: (chunk?: string) => unknown;
}

const DEFAULT_RECIPIENTS = ['engramajeed@yahoo.com', 'majeedasho@gmail.com'];
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const DEDUPE_WINDOW_MS = 60 * 1000;

const submissionBuckets = new Map<string, { count: number; resetAt: number }>();
const recentSubmissionHashes = new Map<string, number>();

function getDataDir(): string {
  if (process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), 'enviro-engineers-data');
  }
  return path.resolve(process.cwd(), 'data');
}

export function getStoragePaths() {
  const dataDir = getDataDir();
  return {
    dataDir,
    inquiriesFile: path.join(dataDir, 'inquiries.json'),
    productReportsFile: path.join(dataDir, 'product-reports.json'),
  };
}

function stripCrLf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string {
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0] ?? '';
  return direct ?? '';
}

function getClientIp(req: ApiRequestLike): string {
  const forwarded = getHeaderValue(req.headers, 'x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = submissionBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    submissionBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isDuplicateSubmission(record: Pick<InquiryRecord, 'submissionType' | 'email' | 'phone' | 'productName' | 'message'>): string | null {
  const now = Date.now();
  for (const [key, expiresAt] of recentSubmissionHashes.entries()) {
    if (expiresAt <= now) {
      recentSubmissionHashes.delete(key);
    }
  }

  const fingerprint = crypto
    .createHash('sha256')
    .update(
      [
        record.submissionType,
        record.email.toLowerCase(),
        record.phone.replace(/[^\d+]/g, ''),
        (record.productName || '').toLowerCase(),
        record.message.toLowerCase(),
      ].join('|')
    )
    .digest('hex');

  const existingExpiry = recentSubmissionHashes.get(fingerprint);
  if (existingExpiry && existingExpiry > now) {
    return null;
  }
  return fingerprint;
}

function markSubmissionFingerprint(fingerprint: string): void {
  recentSubmissionHashes.set(fingerprint, Date.now() + DEDUPE_WINDOW_MS);
}

export function readJsonList(filePath: string): InquiryRecord[] {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendJsonRecord(filePath: string, dataDir: string, record: InquiryRecord): boolean {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const existing = readJsonList(filePath);
    existing.unshift(record);
    fs.writeFileSync(filePath, JSON.stringify(existing.slice(0, 500), null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.warn('Optional local JSON backup skipped:', err instanceof Error ? err.message : err);
    return false;
  }
}

function isAllowedOrigin(origin: string, hostHeader: string): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;

    const hostname = parsed.hostname.toLowerCase();
    if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
      return true;
    }

    if (
      hostname === 'enviro-eng.vercel.app' ||
      hostname === 'enviro-engr.vercel.app' ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    ) {
      return true;
    }

    if (hostname.endsWith('.vercel.app') && hostname.startsWith('enviro-eng')) {
      return true;
    }

    const appUrl = (process.env.APP_URL ?? '').trim();
    if (appUrl) {
      try {
        if (new URL(appUrl).origin === parsed.origin) return true;
      } catch {
        // Ignore malformed APP_URL
      }
    }

    return false;
  } catch {
    return false;
  }
}

export function applyApiHeaders(req: ApiRequestLike, res: ApiResponseLike): void {
  const origin = getHeaderValue(req.headers, 'origin');
  const host = getHeaderValue(req.headers, 'x-forwarded-host') || getHeaderValue(req.headers, 'host');

  if (origin && isAllowedOrigin(origin, host)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
}

export function sendJson(res: ApiResponseLike, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function parseJsonBody(req: ApiRequestLike): Promise<Record<string, unknown>> {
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

  return await new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBytes = 512 * 1024;

    incoming.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });
    incoming.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    incoming.on('error', (err) => reject(err));
  });
}

function buildYahooComposeLink(
  subject: string,
  body: string,
  toEmail: string,
  ccEmail?: string
): string {
  const params = new URLSearchParams({
    to: toEmail,
    ...(ccEmail ? { cc: ccEmail } : {}),
    subject,
    body,
  });
  return `https://compose.mail.yahoo.com/?${params.toString()}`;
}

function buildGmailComposeLink(
  subject: string,
  body: string,
  toEmail: string,
  ccEmail?: string
): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: toEmail,
    ...(ccEmail ? { cc: ccEmail } : {}),
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function getConfiguredDeliveryChannels() {
  const resendApiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const smtpHost = (process.env.SMTP_HOST ?? '').trim();
  const smtpUser = (process.env.SMTP_USER ?? '').trim();
  const smtpPass = (process.env.SMTP_PASS ?? '').trim();
  const webhookUrl = (process.env.INQUIRY_WEBHOOK_URL ?? '').trim();

  const resend = Boolean(resendApiKey.length > 8);
  const smtp = Boolean(smtpHost.includes('.') && smtpUser.includes('@') && smtpPass.length > 0);
  const webhook = isValidExternalHttpsUrl(webhookUrl);

  return {
    resend,
    smtp,
    webhook,
    anyConfigured: resend || smtp || webhook,
  };
}

function isValidExternalHttpsUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function resolveRecipients(): string[] {
  const raw = (process.env.INQUIRY_TO_EMAIL ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
  return raw.length > 0 ? raw : DEFAULT_RECIPIENTS;
}

function buildEmailContent(record: InquiryRecord) {
  const isReport = record.submissionType === 'product-report';
  const subjectPrefix = isReport ? 'Order / Product Report' : 'Project Inquiry';
  const safeSubject = stripCrLf(
    `[${record.referenceId}] ${subjectPrefix}: ${record.productName || record.category} (${record.location})`
  );
  const safeReplyTo = stripCrLf(record.email);

  const htmlRows = [
    ['Submission Type', isReport ? 'Client Order / Product Report' : 'Project Consultation'],
    ['Reference ID', record.referenceId],
    ['Submitted At', record.submittedAt],
    ['Client Name', record.name],
    ['Company / Farm', record.company || 'N/A'],
    ['Phone / WhatsApp', record.phone],
    ['Client Email', record.email],
    ['Category', record.category],
    ...(record.productName ? [['Product Selected', record.productName]] : []),
    ...(record.quantityOrArea ? [['Dimensions / Quantity', record.quantityOrArea]] : []),
    ['Location', record.location],
  ]
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#102B3F;width:180px;">${escapeHtml(
          label
        )}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#334155;">${escapeHtml(
          val
        )}</td></tr>`
    )
    .join('');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">
      <div style="background:#102B3F;color:#ffffff;padding:18px 22px;">
        <p style="margin:0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#7DD3FC;">ENVIRO ENGINEERS · WEBSITE SUBMISSION</p>
        <h2 style="margin:6px 0 0;font-size:18px;">${escapeHtml(subjectPrefix)} (${escapeHtml(
    record.referenceId
  )})</h2>
      </div>
      <div style="padding:18px 22px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
        <div style="margin-top:16px;padding:14px;background:#F4F7F8;border-radius:8px;border:1px solid #e2e8f0;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#176B87;text-transform:uppercase;">Client Message / Site Requirements</p>
          <p style="margin:0;font-size:14px;color:#102B3F;white-space:pre-wrap;line-height:1.5;">${escapeHtml(
            record.message
          )}</p>
        </div>
      </div>
    </div>
  `;

  const textBody = [
    `Submission Type: ${isReport ? 'Client Order / Product Report' : 'Project Consultation'}`,
    `Reference ID: ${record.referenceId}`,
    `Submitted: ${record.submittedAt}`,
    `Name: ${record.name}`,
    record.company ? `Company / Farm: ${record.company}` : 'Company / Farm: N/A',
    `Phone: ${record.phone}`,
    `Email: ${record.email}`,
    `Category: ${record.category}`,
    record.productName ? `Product Selected: ${record.productName}` : null,
    record.quantityOrArea ? `Dimensions / Quantity: ${record.quantityOrArea}` : null,
    `Location: ${record.location}`,
    '',
    'Details:',
    record.message,
  ]
    .filter(Boolean)
    .join('\n');

  return { safeSubject, safeReplyTo, htmlBody, textBody };
}

async function sendViaResend(
  record: InquiryRecord,
  recipients: string[]
): Promise<boolean> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  if (!apiKey) return false;

  const fromAddress =
    stripCrLf(process.env.EMAIL_FROM ?? '') ||
    'ENVIRO ENGINEERS Website <onboarding@resend.dev>';
  const { safeSubject, safeReplyTo, htmlBody, textBody } = buildEmailContent(record);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: recipients,
        reply_to: safeReplyTo,
        subject: safeSubject,
        html: htmlBody,
        text: textBody,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Resend HTTP ${response.status}: ${errText.slice(0, 300)}`);
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaSmtp(
  record: InquiryRecord,
  recipients: string[]
): Promise<boolean> {
  const host = (process.env.SMTP_HOST ?? '').trim();
  const user = (process.env.SMTP_USER ?? '').trim();
  const pass = (process.env.SMTP_PASS ?? '').trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (!host.includes('.') || !user.includes('@') || !pass) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user, pass },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000,
  });

  const fromAddress =
    stripCrLf(process.env.EMAIL_FROM ?? '') || `"ENVIRO ENGINEERS Website" <${user}>`;
  const { safeSubject, safeReplyTo, htmlBody, textBody } = buildEmailContent(record);

  await Promise.race([
    transporter.sendMail({
      from: fromAddress,
      to: recipients.join(', '),
      replyTo: safeReplyTo,
      subject: safeSubject,
      text: textBody,
      html: htmlBody,
    }),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP dispatch timeout')), 8500)
    ),
  ]);

  return true;
}

async function sendViaWebhook(
  record: InquiryRecord,
  recipients: string[]
): Promise<boolean> {
  const webhookUrl = (process.env.INQUIRY_WEBHOOK_URL ?? '').trim();
  if (!isValidExternalHttpsUrl(webhookUrl)) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'enviro-engineers-website',
        recipients,
        record,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Webhook HTTP ${response.status}`);
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

function validateAndNormalizePayload(
  body: Record<string, unknown>,
  submissionType: 'consultation' | 'product-report'
): { error?: string; record?: InquiryRecord } {
  const honeypot = stripCrLf(String(body.website ?? ''));
  if (honeypot) {
    return { error: 'Invalid form submission.' };
  }

  const name = stripCrLf(String(body.name ?? '')).slice(0, 120);
  const company = stripCrLf(String(body.company ?? '')).slice(0, 160);
  const phone = stripCrLf(String(body.phone ?? '')).slice(0, 40);
  const email = stripCrLf(String(body.email ?? '')).slice(0, 160);
  const category = stripCrLf(String(body.category ?? '')).slice(0, 120);
  const productName = stripCrLf(String(body.productName ?? '')).slice(0, 160);
  const quantityOrArea = stripCrLf(String(body.quantityOrArea ?? '')).slice(0, 160);
  const location = stripCrLf(String(body.location ?? '')).slice(0, 200);
  const message = String(body.message ?? '').trim().slice(0, 4000);

  if (name.length < 2) {
    return { error: 'Please provide your full name.' };
  }
  if (phone.replace(/[^\d+]/g, '').length < 7) {
    return { error: 'Please provide a valid phone or WhatsApp number.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please provide a valid email address.' };
  }
  if (!location) {
    return { error: 'Please specify your village, city, or project site location.' };
  }
  if (submissionType === 'product-report' && !productName) {
    return { error: 'Please choose a product for your order or report.' };
  }
  if (message.length < 10) {
    return {
      error: 'Please include at least 10 characters describing your site or product requirements.',
    };
  }

  const now = new Date();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const prefix = submissionType === 'product-report' ? 'EE-PR' : 'EE';
  const referenceId = `${prefix}-${dateStamp}-${suffix}`;

  return {
    record: {
      referenceId,
      submittedAt: now.toISOString(),
      submissionType,
      name,
      company,
      phone,
      email,
      category:
        category ||
        (submissionType === 'product-report' ? 'Product Order / Report' : 'General Consultation'),
      ...(productName ? { productName } : {}),
      ...(quantityOrArea ? { quantityOrArea } : {}),
      location,
      message,
    },
  };
}

export async function handleHealthRequest(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  applyApiHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const channels = getConfiguredDeliveryChannels();
  const { inquiriesFile, productReportsFile } = getStoragePaths();

  sendJson(res, 200, {
    ok: true,
    service: 'enviro-engineers-api',
    emailConfigured: channels.resend || channels.smtp,
    deliveryConfigured: channels.anyConfigured,
    deliveryChannels: {
      resend: channels.resend,
      smtp: channels.smtp,
      webhook: channels.webhook,
    },
    stats: {
      consultationsCount: readJsonList(inquiriesFile).length,
      productReportsCount: readJsonList(productReportsFile).length,
    },
  });
}

export async function handleInquiryRequest(
  req: ApiRequestLike,
  res: ApiResponseLike,
  submissionType: 'consultation' | 'product-report'
): Promise<void> {
  applyApiHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { ok: false, error: 'Method not allowed. Use POST.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (!checkRateLimit(clientIp)) {
    sendJson(res, 429, {
      ok: false,
      code: 'RATE_LIMITED',
      error:
        'Too many submissions in a short window. Please wait a few minutes or message us on WhatsApp (+92 300 4864923).',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await parseJsonBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Submission payload is too large.' });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid JSON request payload.' });
    return;
  }

  const { error, record } = validateAndNormalizePayload(body, submissionType);
  if (error || !record) {
    sendJson(res, 400, { ok: false, code: 'VALIDATION_ERROR', error: error || 'Invalid inquiry payload.' });
    return;
  }

  const fingerprint = isDuplicateSubmission(record);
  if (!fingerprint) {
    sendJson(res, 409, {
      ok: false,
      code: 'DUPLICATE_SUBMISSION',
      error:
        'This inquiry was already submitted moments ago. Please wait a minute before sending again, or message us on WhatsApp (+92 300 4864923).',
    });
    return;
  }

  const channels = getConfiguredDeliveryChannels();
  const recipients = resolveRecipients();
  const primaryYahoo = recipients[0] || DEFAULT_RECIPIENTS[0];
  const secondaryGmail = recipients[1] || DEFAULT_RECIPIENTS[1];

  if (!channels.anyConfigured) {
    sendJson(res, 503, {
      ok: false,
      code: 'EMAIL_SERVICE_NOT_CONFIGURED',
      error:
        'Automated server email delivery is not configured yet on this deployment. Your details are preserved—please use WhatsApp (+92 300 4864923) or email engramajeed@yahoo.com / majeedasho@gmail.com directly.',
    });
    return;
  }

  let deliveryMethod: string | null = null;
  const deliveryErrors: string[] = [];

  if (channels.resend) {
    try {
      const sent = await sendViaResend(record, recipients);
      if (sent) deliveryMethod = 'resend';
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      deliveryErrors.push(`resend: ${reason}`);
      console.error('Resend delivery failed:', reason);
    }
  }

  if (!deliveryMethod && channels.smtp) {
    try {
      const sent = await sendViaSmtp(record, recipients);
      if (sent) deliveryMethod = 'smtp';
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      deliveryErrors.push(`smtp: ${reason}`);
      console.error('SMTP delivery failed:', reason);
    }
  }

  if (!deliveryMethod && channels.webhook) {
    try {
      const sent = await sendViaWebhook(record, recipients);
      if (sent) deliveryMethod = 'webhook';
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      deliveryErrors.push(`webhook: ${reason}`);
      console.error('Webhook delivery failed:', reason);
    }
  }

  if (!deliveryMethod) {
    console.error('All configured inquiry delivery channels failed:', deliveryErrors.join(' | '));
    sendJson(res, 502, {
      ok: false,
      code: 'EMAIL_DELIVERY_FAILED',
      error:
        'The email delivery service could not deliver your inquiry right now. Your entered information has been kept—please retry in a moment or send via WhatsApp (+92 300 4864923).',
    });
    return;
  }

  markSubmissionFingerprint(fingerprint);

  const { dataDir, inquiriesFile, productReportsFile } = getStoragePaths();
  const targetFile = submissionType === 'product-report' ? productReportsFile : inquiriesFile;
  const savedOnServer = appendJsonRecord(targetFile, dataDir, record);

  const emailSubject = `[${record.referenceId}] ${
    submissionType === 'product-report' ? 'Order / Product Report' : 'Project Inquiry'
  }: ${record.productName || record.category} (${record.location})`;

  const emailBody = [
    `Reference ID: ${record.referenceId}`,
    `Name: ${record.name}`,
    record.company ? `Company / Farm: ${record.company}` : null,
    `Phone: ${record.phone}`,
    `Email: ${record.email}`,
    record.productName ? `Product: ${record.productName}` : `Category: ${record.category}`,
    record.quantityOrArea ? `Dimensions / Quantity: ${record.quantityOrArea}` : null,
    `Location: ${record.location}`,
    `Details: ${record.message}`,
  ]
    .filter(Boolean)
    .join('\n');

  sendJson(res, 201, {
    ok: true,
    delivered: true,
    deliveryMethod,
    referenceId: record.referenceId,
    submissionType,
    savedOnServer,
    emailDispatched: deliveryMethod === 'resend' || deliveryMethod === 'smtp',
    recipientEmail: primaryYahoo,
    secondaryEmail: secondaryGmail,
    recipientEmails: recipients,
    yahooComposeUrl: buildYahooComposeLink(emailSubject, emailBody, primaryYahoo, secondaryGmail),
    gmailComposeUrl: buildGmailComposeLink(emailSubject, emailBody, secondaryGmail, primaryYahoo),
  });
}
