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
} from './src/data/seoRoutes';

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
          '@type': 'WebSite',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
        },
        about: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'Service',
        name: page.serviceType,
        serviceType: page.serviceType,
        description: page.description,
        provider: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
          '@type': 'Organization',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
          telephone: ['+92-300-4864923', '+92-347-4572062'],
          email: ['engramajeed@yahoo.com', 'majeedasho@gmail.com'],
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
    image: `${CANONICAL_ORIGIN}/src/assets/images/hero_aerial_reservoir_1795864004692.jpg`,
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
          '@type': 'WebSite',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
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
          '@type': 'WebSite',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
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
          '@type': 'Organization',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
        },
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
          '@type': 'Organization',
          name: 'ENVIRO ENGINEERS',
          url: `${CANONICAL_ORIGIN}/`,
          logo: { '@type': 'ImageObject', url: `${CANONICAL_ORIGIN}/favicon.svg` },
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

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ AND SSR pre-renders styled React HTML + sitemap.xml
      {
        name: 'enviro-seo-prerender-and-assets',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }

          const baseIndexFile = path.join(distDir, 'index.html');
          if (!fs.existsSync(baseIndexFile)) {
            return;
          }

          const baseHtml = fs.readFileSync(baseIndexFile, 'utf-8');
          const ssrBundlePath = path.join(distDir, '.ssr-prerender.mjs');

          try {
            await esbuildBuild({
              entryPoints: [path.resolve(__dirname, 'src/entry-prerender.tsx')],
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
              .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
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
          fs.writeFileSync(path.resolve(__dirname, 'public/sitemap.xml'), sitemapXml, 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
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
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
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
