import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build as esbuildBuild } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { defineConfig } from 'vite';
import {
  ALL_INDEXABLE_ROUTES,
  CANONICAL_ORIGIN,
  GUIDE_ARTICLES,
  SEO_LANDING_PAGES,
  SOCIAL_SAME_AS,
} from './src/data/seoRoutes.ts';
import { HOME_FAQS } from './src/data/homeFaqs.ts';

const DEFAULT_HTML_ORIGIN = 'https://enviro-eng.vercel.app';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

interface PrerenderRouteConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  image: string;
  jsonLdGraph: Record<string, unknown>[];
}

function buildPrerenderRoutes(): PrerenderRouteConfig[] {
  const routes: PrerenderRouteConfig[] = [];

  for (const page of SEO_LANDING_PAGES) {
    const canonicalUrl = `${CANONICAL_ORIGIN}${page.path}`;
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: page.title,
        url: canonicalUrl,
        description: page.description,
        inLanguage: 'en-PK',
        isPartOf: {
          '@id': `${CANONICAL_ORIGIN}/#website`,
        },
        about: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'Service',
        name: page.productSchemaMeta ? page.productSchemaMeta.name : page.serviceType,
        serviceType: page.serviceType,
        description: page.description,
        url: canonicalUrl,
        image: `${CANONICAL_ORIGIN}${page.heroImage}`,
        ...(page.productSchemaMeta
          ? {
              category: page.productSchemaMeta.category,
              serviceOutput: {
                '@type': 'Thing',
                name: page.productSchemaMeta.name,
                description: page.productSchemaMeta.material,
              },
            }
          : {}),
        provider: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
        areaServed: { '@type': 'Country', name: 'Pakistan' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: page.navLabel, item: canonicalUrl },
        ],
      },
    ];

    if (page.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    routes.push({
      path: page.path,
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      image: `${CANONICAL_ORIGIN}${page.heroImage}`,
      jsonLdGraph: graph,
    });
  }

  // Guides Hub (/guides)
  routes.push({
    path: '/guides',
    title: 'Geomembrane & Pond Lining Guides | ENVIRO ENGINEERS',
    description:
      'Engineering guides from ENVIRO ENGINEERS covering HDPE vs PVC geomembranes, pond liner selection, nonwoven geotextiles, installation QA, and wastewater lagoons.',
    keywords:
      'HDPE Geomembrane Guide, HDPE vs PVC Geomembrane, How to Select a Pond Liner, Nonwoven Geotextile Civil Engineering, Geomembrane Installation Guide Pakistan',
    image: `${CANONICAL_ORIGIN}/assets/opt/hdpe-water-reservoir-pakistan.webp`,
    jsonLdGraph: [
      {
        '@type': 'WebPage',
        '@id': `${CANONICAL_ORIGIN}/guides#webpage`,
        name: 'Geomembrane & Pond Lining Guides | ENVIRO ENGINEERS',
        url: `${CANONICAL_ORIGIN}/guides`,
        description:
          'Engineering guides from ENVIRO ENGINEERS covering HDPE vs PVC geomembranes, pond liner selection, nonwoven geotextiles, installation QA, and wastewater lagoons.',
        inLanguage: 'en-PK',
        isPartOf: {
          '@id': `${CANONICAL_ORIGIN}/#website`,
        },
        about: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Engineering Guides', item: `${CANONICAL_ORIGIN}/guides` },
        ],
      },
    ],
  });

  // Individual Guide Articles (/guides/:slug)
  for (const article of GUIDE_ARTICLES) {
    const canonicalUrl = `${CANONICAL_ORIGIN}${article.path}`;
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: article.title,
        url: canonicalUrl,
        description: article.description,
        inLanguage: 'en-PK',
        isPartOf: {
          '@id': `${CANONICAL_ORIGIN}/#website`,
        },
        about: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'TechArticle',
        headline: article.h1,
        description: article.description,
        dateModified: article.dateModified,
        image: `${CANONICAL_ORIGIN}${article.heroImage}`,
        author: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
        mainEntityOfPage: canonicalUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Engineering Guides', item: `${CANONICAL_ORIGIN}/guides` },
          { '@type': 'ListItem', position: 3, name: article.h1, item: canonicalUrl },
        ],
      },
    ];

    routes.push({
      path: article.path,
      title: article.title,
      description: article.description,
      keywords: `${article.category}, HDPE Geomembrane, Pond Liner, Geotextile, ENVIRO ENGINEERS Pakistan`,
      image: `${CANONICAL_ORIGIN}${article.heroImage}`,
      jsonLdGraph: graph,
    });
  }

  const legalPages = [
    {
      path: '/privacy-policy',
      label: 'Privacy Policy',
      title: 'Privacy Policy & Data Protection | ENVIRO ENGINEERS Pakistan',
      description:
        'Privacy Policy for ENVIRO ENGINEERS (Lahore, Pakistan) covering essential inquiry data minimization, cookie consent, third-party embeds, and Pakistani legal compliance.',
      keywords:
        'ENVIRO ENGINEERS Privacy Policy, Pakistan Data Privacy, PECA 2016 Compliance, Cookie Preferences',
    },
    {
      path: '/terms-and-conditions',
      label: 'Terms & Conditions',
      title: 'Terms & Conditions | ENVIRO ENGINEERS Pakistan',
      description:
        'Terms & Conditions governing website use, itemized pricing transparency (no hidden charges), engineering specifications, intellectual property, and Pakistani governing law for ENVIRO ENGINEERS.',
      keywords:
        'ENVIRO ENGINEERS Terms and Conditions, Contract Act 1872 Pakistan, Sale of Goods Act 1930, No Hidden Charges',
    },
    {
      path: '/refund-policy',
      label: 'Refund & Cancellation Policy',
      title: 'Refund & Cancellation Policy | ENVIRO ENGINEERS Pakistan',
      description:
        'Transparent Refund, Return & Cancellation Policy for HDPE/LLDPE/PVC geomembrane rolls, custom-cut liners, defective delivery claims, and field installation in Pakistan.',
      keywords:
        'ENVIRO ENGINEERS Refund Policy, Geomembrane Cancellation Pakistan, Return Policy Lahore, No Hidden Deductions',
    },
  ];

  for (const legal of legalPages) {
    const canonicalUrl = `${CANONICAL_ORIGIN}${legal.path}`;
    routes.push({
      path: legal.path,
      title: legal.title,
      description: legal.description,
      keywords: legal.keywords,
      image: `${CANONICAL_ORIGIN}/assets/opt/hdpe-water-reservoir-pakistan.webp`,
      jsonLdGraph: [
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          name: legal.title,
          url: canonicalUrl,
          description: legal.description,
          inLanguage: 'en-PK',
          isPartOf: { '@id': `${CANONICAL_ORIGIN}/#website` },
          about: { '@id': `${CANONICAL_ORIGIN}/#organization` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: legal.label, item: canonicalUrl },
          ],
        },
      ],
    });
  }

  return routes;
}

function renderRouteHtml(
  baseHtml: string,
  route: PrerenderRouteConfig,
  renderedAppHtml: string
): string {
  const canonicalUrl = `${CANONICAL_ORIGIN}${route.path}`;
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);
  const safeKeywords = escapeHtml(route.keywords);
  const safeImage = escapeHtml(route.image);

  const heroRelImage = route.image.replace(CANONICAL_ORIGIN, '');
  let html = baseHtml
    .replace(
      /<link\s+rel="preload"\s+as="image"\s+href="[^"]*"\s+fetchpriority="high"\s*\/?>/i,
      () =>
        heroRelImage.endsWith('.webp')
          ? `<link rel="preload" as="image" href="${escapeHtml(heroRelImage)}" fetchpriority="high" />`
          : ''
    )
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      () => `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en-pk"\s+href="[^"]*"\s*\/?>/i,
      () => `<link rel="alternate" hreflang="en-pk" href="${canonicalUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/?>/i,
      () => `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="keywords" content="${safeKeywords}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:image:alt" content="${safeTitle} — ENVIRO ENGINEERS Pakistan" />`
    )
    .replace(
      /<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/?>/i,
      () =>
        `<meta property="og:image:type" content="${
          safeImage.endsWith('.webp') ? 'image/webp' : 'image/jpeg'
        }" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:image:alt" content="${safeTitle} — ENVIRO ENGINEERS Pakistan" />`
    )
    .replace(
      /(<script\s+id="ee-brand-graph"\s+type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i,
      (_match, open: string, body: string, close: string) => {
        try {
          const parsed = JSON.parse(body) as { '@graph'?: Record<string, unknown>[] };
          if (Array.isArray(parsed['@graph'])) {
            parsed['@graph'] = parsed['@graph'].filter((node) => {
              const t = node['@type'];
              return t !== 'WebPage' && t !== 'ContactPage' && t !== 'ItemList';
            });
          }
          return `${open}${JSON.stringify(parsed)}${close}`;
        } catch {
          return `${open}${body}${close}`;
        }
      }
    );

  const routeJsonLd = `<script id="ee-route-jsonld" type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': route.jsonLdGraph,
  })}</script>`;

  html = html.replace(
    /<script\s+id="ee-home-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => routeJsonLd
  );

  html = html.replace(
    /<div id="root"><\/div>/i,
    () => `<div id="root">${renderedAppHtml}</div>`
  );

  return html;
}

function buildSitemapXml(): string {
  const entries = ALL_INDEXABLE_ROUTES.map(
    (entry) => `  <url>
    <loc>${CANONICAL_ORIGIN}${entry.path}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`;
}

function applyOriginAndFaqSchema(html: string): string {
  let out = html;
  if (CANONICAL_ORIGIN !== DEFAULT_HTML_ORIGIN) {
    out = out.split(DEFAULT_HTML_ORIGIN).join(CANONICAL_ORIGIN);
  }

  if (SOCIAL_SAME_AS.length > 0) {
    out = out.replace(
      /(<script\s+id="ee-brand-graph"\s+type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i,
      (_match, open: string, body: string, close: string) => {
        try {
          const parsed = JSON.parse(body) as { '@graph'?: Record<string, unknown>[] };
          if (Array.isArray(parsed['@graph'])) {
            for (const node of parsed['@graph']) {
              const t = node['@type'];
              if (t === 'Organization' || (Array.isArray(t) && t.includes('LocalBusiness'))) {
                node.sameAs = SOCIAL_SAME_AS;
              }
            }
          }
          return `${open}${JSON.stringify(parsed)}${close}`;
        } catch {
          return `${open}${body}${close}`;
        }
      }
    );
  }

  const faqJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  });

  out = out.replace(
    /<script\s+id="ee-home-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="ee-home-faq-jsonld" type="application/ld+json">${faqJsonLd}</script>`
  );

  return out;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Keeps index.html base URL, optional sameAs links, and FAQPage JSON-LD synced from single source
      {
        name: 'enviro-seo-html-sync',
        transformIndexHtml(html: string): string {
          return applyOriginAndFaqSchema(html);
        },
      },
      // SSR pre-renders styled React HTML + sitemap.xml + robots.txt
      {
        name: 'enviro-seo-prerender-and-assets',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');

          const baseIndexFile = path.join(distDir, 'index.html');
          if (!fs.existsSync(baseIndexFile)) {
            return;
          }

          const baseHtml = fs.readFileSync(baseIndexFile, 'utf-8');
          const ssrBundlePath = path.join(distDir, '.ssr-prerender.mjs');

          try {
            await esbuildBuild({
              entryPoints: [path.resolve(rootDir, 'src/entry-prerender.tsx')],
              bundle: true,
              platform: 'node',
              format: 'esm',
              jsx: 'automatic',
              packages: 'external',
              define: {
                'import.meta.env': JSON.stringify({
                  VITE_GA_MEASUREMENT_ID: process.env.VITE_GA_MEASUREMENT_ID || '',
                }),
              },
              outfile: ssrBundlePath,
              logLevel: 'silent',
            });

            const { renderRoute } = (await import(
              `${pathToFileURL(ssrBundlePath).href}?t=${Date.now()}`
            )) as { renderRoute: (urlPath: string) => string };

            // Pre-render the real designed homepage HTML into dist/index.html
            const homeAppHtml = renderRoute('/');
            fs.writeFileSync(
              baseIndexFile,
              baseHtml.replace(/<div id="root"><\/div>/i, () => `<div id="root">${homeAppHtml}</div>`),
              'utf-8'
            );

            // Pre-render all SEO landing pages & guides with real styled React HTML
            const prerenderRoutes = buildPrerenderRoutes();
            for (const route of prerenderRoutes) {
              const cleanRel = route.path.replace(/^\/+/, '');
              const outFile = path.join(distDir, `${cleanRel}.html`);
              fs.mkdirSync(path.dirname(outFile), { recursive: true });
              const subAppHtml = renderRoute(route.path);
              fs.writeFileSync(outFile, renderRouteHtml(baseHtml, route, subAppHtml), 'utf-8');
            }

            // Pre-render branded 404.html (noindex)
            const notFoundAppHtml = renderRoute('/404');
            const notFoundHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/i, () => '<title>Page Not Found (404) | ENVIRO ENGINEERS</title>')
              .replace(
                /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
                () => '<meta name="robots" content="noindex, nofollow" />'
              )
              .replace(
                /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/?>/i,
                () => '<meta name="googlebot" content="noindex, nofollow" />'
              )
              .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
              .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/?>/gi, '')
              .replace(
                /<script\s+id="ee-home-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
                ''
              )
              .replace(
                /<div id="root"><\/div>/i,
                () => `<div id="root">${notFoundAppHtml}</div>`
              );
            fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');
          } finally {
            if (fs.existsSync(ssrBundlePath)) {
              fs.unlinkSync(ssrBundlePath);
            }
          }

          const sitemapXml = buildSitemapXml();
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
          fs.writeFileSync(path.resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf-8');

          const robotsTxt = buildRobotsTxt();
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
          fs.writeFileSync(path.resolve(rootDir, 'public/robots.txt'), robotsTxt, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/qrcode.react')) {
              return 'vendor-qr';
            }
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
