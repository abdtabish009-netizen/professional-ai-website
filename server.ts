import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleHealthRequest,
  handleInquiryRequest,
} from './api/_lib/inquiryService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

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

  app.all('/api/health', (req: Request, res: Response) => {
    return handleHealthRequest(req, res);
  });

  app.all('/api/inquiries', (req: Request, res: Response) => {
    return handleInquiryRequest(req, res, 'consultation');
  });

  app.all('/api/product-reports', (req: Request, res: Response) => {
    return handleInquiryRequest(req, res, 'product-report');
  });

  app.all('/api/orders', (req: Request, res: Response) => {
    return handleInquiryRequest(req, res, 'product-report');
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
