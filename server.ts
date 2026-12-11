import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleHealthRequest,
  handleInquiryRequest,
} from './api/_lib/inquiryService.js';
import {
  handleAnalyzeCompetitorRequest,
  handleAuditSiteRequest,
  handleGscRequest,
} from './api/_lib/seoService.js';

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

  app.all('/api/send-request', (req: Request, res: Response) => {
    return handleInquiryRequest(req, res);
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

  app.all('/api/seo/gsc', (req: Request, res: Response) => {
    return handleGscRequest(req, res);
  });

  app.all('/api/seo/analyze-competitor', (req: Request, res: Response) => {
    return handleAnalyzeCompetitorRequest(req, res);
  });

  app.all('/api/seo/audit-site', (req: Request, res: Response) => {
    return handleAuditSiteRequest(req, res);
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

    // Enforce trailingSlash: false consistently with vercel.json
    app.use((req: Request, res: Response, next) => {
      if (req.path.length > 1 && req.path.endsWith('/')) {
        const query = req.url.slice(req.path.length);
        const cleanTarget = req.path.replace(/\/+$/, '') || '/';
        return res.redirect(301, `${cleanTarget}${query}`);
      }
      next();
    });

    const canonicalRedirects: Record<string, string> = {
      '/hdpe-geomembrane': '/products/hdpe-geomembrane',
      '/lldpe-geomembrane': '/products/lldpe-geomembrane',
      '/pvc-geomembrane': '/products/pvc-geomembrane',
      '/pit-pond-liner': '/products/pit-liner',
      '/geotextile': '/products/geotextile',
      '/geomembrane-installation': '/services/geomembrane-installation',
      '/applications/pond-lining': '/products/pit-liner',
      '/applications/water-reservoir-lining': '/services/geomembrane-installation',
      '/projects': '/#projects',
      '/about': '/#about',
      '/contact': '/#contact',
    };

    app.use((req: Request, res: Response, next) => {
      const target = canonicalRedirects[req.path];
      if (target) {
        return res.redirect(301, target);
      }
      next();
    });

    app.get('/sitemap.xml', (_req: Request, res: Response) => {
      res.type('application/xml; charset=utf-8');
      res.sendFile(path.join(distDir, 'sitemap.xml'));
    });

    app.get('/robots.txt', (_req: Request, res: Response) => {
      res.type('text/plain; charset=utf-8');
      res.sendFile(path.join(distDir, 'robots.txt'));
    });

    // Serve clean-URL pre-rendered HTML pages before express.static
    // so /guides resolves directly to dist/guides.html rather than directory dist/guides/
    app.use((req: Request, res: Response, next) => {
      if (req.method === 'GET' || req.method === 'HEAD') {
        const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
        if (cleanPath && !cleanPath.includes('..') && !path.extname(cleanPath)) {
          const directHtml = path.join(distDir, `${cleanPath}.html`);
          if (fs.existsSync(directHtml) && fs.statSync(directHtml).isFile()) {
            return res.status(200).sendFile(directHtml);
          }
        }
      }
      next();
    });

    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true }));
    app.use(express.static(distDir, { extensions: ['html'], redirect: false }));

    app.get(['/', '/index.html'], (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });

    app.use((_req: Request, res: Response) => {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const notFoundPage = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundPage)) {
        return res.status(404).sendFile(notFoundPage);
      }
      return res.status(404).send('Not Found');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ENVIRO ENGINEERS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
