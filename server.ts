import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const PRODUCT_REPORTS_FILE = path.join(DATA_DIR, 'product-reports.json');

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const submissionBuckets = new Map<string, { count: number; resetAt: number }>();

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

interface InquiryRecord {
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

function readJsonList(filePath: string): InquiryRecord[] {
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

function appendJsonRecord(filePath: string, record: InquiryRecord): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const existing = readJsonList(filePath);
  existing.unshift(record);
  fs.writeFileSync(filePath, JSON.stringify(existing.slice(0, 1000), null, 2), 'utf-8');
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

async function sendNotificationEmail(
  record: InquiryRecord,
  toEmail: string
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
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 6000,
  });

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

  const sendPromise = transporter.sendMail({
    from: `"ENVIRO ENGINEERS Website" <${user}>`,
    to: toEmail,
    replyTo: safeReplyTo,
    subject: safeSubject,
    text: [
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
      .join('\n'),
    html: htmlBody,
  });

  await Promise.race([
    sendPromise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP dispatch timeout')), 6000)
    ),
  ]);

  return true;
}

function validateAndNormalizePayload(
  body: Record<string, unknown>,
  submissionType: 'consultation' | 'product-report'
): { error?: string; record?: InquiryRecord } {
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
        category || (submissionType === 'product-report' ? 'Product Order / Report' : 'General Consultation'),
      ...(productName ? { productName } : {}),
      ...(quantityOrArea ? { quantityOrArea } : {}),
      location,
      message,
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const consultationsCount = readJsonList(INQUIRIES_FILE).length;
    const productReportsCount = readJsonList(PRODUCT_REPORTS_FILE).length;
    const host = (process.env.SMTP_HOST ?? '').trim();
    const user = (process.env.SMTP_USER ?? '').trim();
    const pass = (process.env.SMTP_PASS ?? '').trim();
    res.json({
      ok: true,
      service: 'enviro-engineers-api',
      smtpConfigured: Boolean(host.includes('.') && user.includes('@') && pass),
      stats: {
        consultationsCount,
        productReportsCount,
      },
    });
  });

  const handleSubmission = async (
    req: Request,
    res: Response,
    submissionType: 'consultation' | 'product-report'
  ) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many submissions in a short window. Please wait a few minutes or message us on WhatsApp (+92 300 4864923).',
      });
      return;
    }

    const defaultEmails = ['engramajeed@yahoo.com', 'majeedasho@gmail.com'];
    const envRaw = (process.env.INQUIRY_TO_EMAIL ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
    const recipientEmails = envRaw.length > 0 ? envRaw : defaultEmails;
    const primaryYahoo = 'engramajeed@yahoo.com';
    const secondaryGmail = 'majeedasho@gmail.com';
    const toEmailHeader = recipientEmails.join(', ');

    const { error, record } = validateAndNormalizePayload(
      (req.body ?? {}) as Record<string, unknown>,
      submissionType
    );

    if (error || !record) {
      res.status(400).json({ ok: false, error: error || 'Invalid inquiry payload.' });
      return;
    }

    try {
      const targetFile =
        submissionType === 'product-report' ? PRODUCT_REPORTS_FILE : INQUIRIES_FILE;
      appendJsonRecord(targetFile, record);
    } catch (err) {
      console.error('Failed to persist record:', err);
      res.status(500).json({ ok: false, error: 'Unable to save inquiry on server right now.' });
      return;
    }

    let emailDispatched = false;
    try {
      emailDispatched = await sendNotificationEmail(record, toEmailHeader);
    } catch (err) {
      console.error('SMTP dispatch skipped or failed:', err);
      emailDispatched = false;
    }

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

    res.status(201).json({
      ok: true,
      referenceId: record.referenceId,
      submissionType,
      savedOnServer: true,
      emailDispatched,
      recipientEmail: primaryYahoo,
      secondaryEmail: secondaryGmail,
      recipientEmails,
      yahooComposeUrl: buildYahooComposeLink(emailSubject, emailBody, primaryYahoo, secondaryGmail),
      gmailComposeUrl: buildGmailComposeLink(emailSubject, emailBody, secondaryGmail, primaryYahoo),
    });
  };

  app.post('/api/inquiries', (req: Request, res: Response) => {
    return handleSubmission(req, res, 'consultation');
  });

  app.post('/api/product-reports', (req: Request, res: Response) => {
    return handleSubmission(req, res, 'product-report');
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    return handleSubmission(req, res, 'product-report');
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.get('/sitemap.xml', (_req: Request, res: Response) => {
      res.type('application/xml; charset=utf-8');
      res.sendFile(path.join(distDir, 'sitemap.xml'));
    });
    app.get('/robots.txt', (_req: Request, res: Response) => {
      res.type('text/plain; charset=utf-8');
      res.sendFile(path.join(distDir, 'robots.txt'));
    });
    app.use(express.static(distDir));
    app.get(['/', '/index.html'], (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
    app.use((_req: Request, res: Response) => {
      res.setHeader('X-Robots-Tag', 'noindex');
      res.status(404).send('Not Found');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ENVIRO ENGINEERS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
