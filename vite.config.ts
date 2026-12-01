import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import {
  ALL_INDEXABLE_ROUTES,
  CANONICAL_ORIGIN,
  GUIDE_ARTICLES,
  SEO_LANDING_PAGES,
  SeoPageSection,
} from './src/data/seoRoutes';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderFallbackSections(sections: SeoPageSection[]): string {
  return sections
    .map((sec) => {
      const paragraphs = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
      const bullets =
        sec.bullets && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
      return `<section><h2>${escapeHtml(sec.heading)}</h2>${paragraphs}${bullets}</section>`;
    })
    .join('');
}

function renderFallbackShell(mainHtml: string): string {
  return `<header class="ee-seo-fallback">
        <a href="/">ENVIRO ENGINEERS</a>
        <nav aria-label="Primary Navigation">
          <a href="/">Home</a>
          <a href="/hdpe-geomembrane">HDPE Geomembrane</a>
          <a href="/pvc-geomembrane">PVC Geomembrane</a>
          <a href="/pit-pond-liner">Pit &amp; Pond Liners</a>
          <a href="/geotextile">Geotextile</a>
          <a href="/geomembrane-installation">Installation</a>
          <a href="/guides">Guides</a>
          <a href="/#contact">Contact</a>
        </nav>
      </header>
      <main class="ee-seo-fallback">${mainHtml}</main>
      <footer class="ee-seo-fallback">
        <p>ENVIRO ENGINEERS — Office #MB 80, Zainab Tower, Model Town Link Road, Lahore, Pakistan · +92 300 4864923 · engramajeed@yahoo.com</p>
      </footer>`;
}

interface PrerenderRouteConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  image: string;
  jsonLdGraph: Record<string, unknown>[];
  mainHtml: string;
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

    const regionsHtml = `<section><h2>Pakistan Dispatch &amp; Installation Coverage</h2><ul>${page.pakistanServiceRegions
      .map((r) => `<li><strong>${escapeHtml(r.city)}</strong>: ${escapeHtml(r.context)}</li>`)
      .join('')}</ul></section>`;
    const faqsHtml =
      page.faqs.length > 0
        ? `<section><h2>Frequently Asked Questions</h2>${page.faqs
            .map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`)
            .join('')}</section>`
        : '';

    const mainHtml = `<section><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(
      page.heroSummary
    )}</p></section>${renderFallbackSections(page.sections)}${regionsHtml}${faqsHtml}`;

    routes.push({
      path: page.path,
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      image: `${CANONICAL_ORIGIN}${page.heroImage}`,
      jsonLdGraph: graph,
      mainHtml,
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
    mainHtml: `<section><h1>Geomembrane, Pond Lining &amp; Geotextile Engineering Guides</h1><p>Technical resources authored for farms, civil contractors, and industrial engineers in Pakistan.</p><ul>${GUIDE_ARTICLES.map(
      (g) =>
        `<li><a href="${g.path}">${escapeHtml(g.h1)}</a> — ${escapeHtml(g.summary)}</li>`
    ).join('')}</ul></section>`,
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

    const takeawaysHtml = `<section><h2>Key Engineering Takeaways</h2><ul>${article.keyTakeaways
      .map((t) => `<li>${escapeHtml(t)}</li>`)
      .join('')}</ul><p><a href="${article.relatedServicePath}">${escapeHtml(
      article.relatedServiceLabel
    )}</a></p></section>`;

    const mainHtml = `<section><h1>${escapeHtml(article.h1)}</h1><p>${escapeHtml(
      article.summary
    )}</p></section>${renderFallbackSections(article.sections)}${takeawaysHtml}`;

    routes.push({
      path: article.path,
      title: article.title,
      description: article.description,
      keywords: `${article.category}, HDPE Geomembrane, Pond Liner, Geotextile, ENVIRO ENGINEERS Pakistan`,
      image: `${CANONICAL_ORIGIN}${article.heroImage}`,
      jsonLdGraph: graph,
      mainHtml,
    });
  }

  return routes;
}

function renderRouteHtml(baseHtml: string, route: PrerenderRouteConfig): string {
  const canonicalUrl = `${CANONICAL_ORIGIN}${route.path}`;
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);
  const safeKeywords = escapeHtml(route.keywords);
  const safeImage = escapeHtml(route.image);

  const heroRelImage = route.image.replace(CANONICAL_ORIGIN, '');
  let html = baseHtml
    .replace(
      /<link\s+rel="preload"\s+as="image"\s+href="[^"]*"\s+fetchpriority="high"\s*\/?>/i,
      heroRelImage.endsWith('.webp')
        ? `<link rel="preload" as="image" href="${escapeHtml(heroRelImage)}" fetchpriority="high" />`
        : ''
    )
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${safeKeywords}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeImage}" />`
    );

  const routeJsonLd = `<script id="ee-route-jsonld" type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': route.jsonLdGraph,
  })}</script>`;

  html = html.replace(
    /<script\s+id="ee-home-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    routeJsonLd
  );

  const fallbackBlock = `<div id="root">${renderFallbackShell(route.mainHtml)}</div>`;
  html = html.replace(
    /<div id="root">[\s\S]*?<footer class="ee-seo-fallback">[\s\S]*?<\/footer>\s*<\/div>/i,
    fallbackBlock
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
      // Copies src/assets into dist/ AND pre-renders clean SEO HTML + sitemap.xml
      {
        name: 'enviro-seo-prerender-and-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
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
          const prerenderRoutes = buildPrerenderRoutes();

          for (const route of prerenderRoutes) {
            const cleanRel = route.path.replace(/^\/+/, '');
            const outFile = path.join(distDir, `${cleanRel}.html`);
            fs.mkdirSync(path.dirname(outFile), { recursive: true });
            fs.writeFileSync(outFile, renderRouteHtml(baseHtml, route), 'utf-8');
          }

          const notFoundHtml = baseHtml
            .replace(/<title>[\s\S]*?<\/title>/i, '<title>Page Not Found (404) | ENVIRO ENGINEERS</title>')
            .replace(
              /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
              '<meta name="robots" content="noindex, nofollow" />'
            )
            .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
            .replace(
              /<script\s+id="ee-home-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
              ''
            )
            .replace(
              /<div id="root">[\s\S]*?<footer class="ee-seo-fallback">[\s\S]*?<\/footer>\s*<\/div>/i,
              `<div id="root">${renderFallbackShell(
                '<section><h1>Page Not Found — ENVIRO ENGINEERS</h1><p>The requested URL was not found. Return to the <a href="/">ENVIRO ENGINEERS homepage</a> or explore our <a href="/guides">engineering guides</a>.</p></section>'
              )}</div>`
            );
          fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');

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
