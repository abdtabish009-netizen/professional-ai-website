import { useEffect } from 'react';
import { CANONICAL_ORIGIN } from '../data/seoRoutes';

interface BreadcrumbItem {
  name: string;
  path: string;
}

interface RouteSeoHeadProps {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  image?: string;
  robots?: string;
  breadcrumbs?: BreadcrumbItem[];
  schemaEntities?: Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  if (el.getAttribute('content') !== content) {
    el.setAttribute('content', content);
  }
}

function upsertCanonical(href: string): void {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) {
    link.setAttribute('href', href);
  }
}

function upsertHreflang(hreflang: string, href: string): void {
  let link = document.querySelector(
    `link[rel="alternate"][hreflang="${hreflang}"]`
  ) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) {
    link.setAttribute('href', href);
  }
}

export function RouteSeoHead({
  title,
  description,
  path,
  keywords,
  image,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  breadcrumbs,
  schemaEntities = [],
}: RouteSeoHeadProps) {
  useEffect(() => {
    const normalizedPath = path === '/' ? '/' : path.replace(/\/+$/, '');
    const canonicalUrl = `${CANONICAL_ORIGIN}${normalizedPath}`;
    const absoluteImage = image
      ? image.startsWith('http')
        ? image
        : `${CANONICAL_ORIGIN}${image}`
      : `${CANONICAL_ORIGIN}/assets/opt/hero_aerial_reservoir_1795864004692.webp`;
    const imageAlt = `${title} — ENVIRO ENGINEERS Pakistan`;

    if (document.title !== title) {
      document.title = title;
    }

    upsertCanonical(canonicalUrl);
    upsertHreflang('en-pk', canonicalUrl);
    upsertHreflang('x-default', canonicalUrl);
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'googlebot', robots);
    if (keywords) {
      upsertMeta('name', 'keywords', keywords);
    }

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteImage);
    upsertMeta('property', 'og:image:alt', imageAlt);
    upsertMeta(
      'property',
      'og:image:type',
      absoluteImage.endsWith('.webp') ? 'image/webp' : 'image/jpeg'
    );

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImage);
    upsertMeta('name', 'twitter:image:alt', imageAlt);

    const dynamicScriptId = 'ee-route-jsonld';
    const existingScript = document.getElementById(dynamicScriptId);

    if (normalizedPath !== '/') {
      document.getElementById('ee-home-faq-jsonld')?.remove();
    }

    if (normalizedPath === '/' && schemaEntities.length === 0) {
      existingScript?.remove();
      return;
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: title,
        url: canonicalUrl,
        description,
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
      ...schemaEntities,
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: `${CANONICAL_ORIGIN}${crumb.path === '/' ? '/' : crumb.path.replace(/\/+$/, '')}`,
        })),
      });
    }

    const scriptEl =
      (existingScript as HTMLScriptElement | null) || document.createElement('script');
    scriptEl.id = dynamicScriptId;
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  }, [title, description, path, keywords, image, robots, breadcrumbs, schemaEntities]);

  return null;
}
