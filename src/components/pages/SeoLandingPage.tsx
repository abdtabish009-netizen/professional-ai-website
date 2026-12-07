import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { RouteSeoHead } from '../RouteSeoHead';
import {
  CANONICAL_ORIGIN,
  GUIDE_ARTICLES,
  SEO_LANDING_PAGES,
  SeoLandingPageData,
} from '../../data/seoRoutes';
import { SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../../data/siteConfig';
import { trackProductView, trackServiceView } from '../../utils/analytics';

const MATERIAL_PRODUCT_META: Record<
  string,
  { name: string; category: string; material: string }
> = {
  '/hdpe-geomembrane': {
    name: 'HDPE Geomembrane Liner Sheet',
    category: 'Geosynthetics / Waterproof Geomembrane',
    material: 'High-Density Polyethylene (HDPE)',
  },
  '/pvc-geomembrane': {
    name: 'PVC Geomembrane Waterproofing Sheet',
    category: 'Structural Waterproofing / Geomembrane',
    material: 'Polyvinyl Chloride (PVC)',
  },
  '/pit-pond-liner': {
    name: 'HDPE & LLDPE Pit and Pond Liner',
    category: 'Agricultural Pond & Reservoir Containment Liners',
    material: 'HDPE / Linear Low-Density Polyethylene (LLDPE)',
  },
  '/geotextile': {
    name: 'Nonwoven Needle-Punched Geotextile Fabric',
    category: 'Geosynthetics / Filtration & Cushioning Fabric',
    material: 'Polypropylene / Polyester Nonwoven Fiber',
  },
  '/geomembrane-installation': {
    name: 'HDPE Poly Lock Concrete Embed Profile',
    category: 'Geosynthetics / Concrete Anchor & Embed Systems',
    material: 'High-Density Polyethylene (HDPE)',
  },
};

interface SeoLandingPageProps {
  page: SeoLandingPageData;
  onInquireTopic: (topic: string) => void;
}

export function SeoLandingRouteByPath({
  routePath,
  onInquireTopic,
}: {
  routePath: string;
  onInquireTopic: (topic: string) => void;
}) {
  const page = SEO_LANDING_PAGES.find((p) => p.path === routePath) ?? SEO_LANDING_PAGES[0];
  return <SeoLandingPage page={page} onInquireTopic={onInquireTopic} />;
}

export function SeoLandingPage({ page, onInquireTopic }: SeoLandingPageProps) {
  useEffect(() => {
    if (page.path === '/geomembrane-installation') {
      trackServiceView(page.navLabel, 'landing_page');
    } else {
      trackProductView(page.navLabel, 'landing_page');
    }
  }, [page.path, page.navLabel]);

  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: page.navLabel, path: page.path },
    ],
    [page.navLabel, page.path]
  );

  const schemaEntities = useMemo(() => {
    const entities: Record<string, unknown>[] = [
      {
        '@type': 'Service',
        name: page.serviceType,
        serviceType: page.serviceType,
        description: page.description,
        provider: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
          '@type': 'Organization',
          name: SITE_CONFIG.companyName,
          url: `${CANONICAL_ORIGIN}/`,
          telephone: ['+92-300-4864923', '+92-347-4572062'],
          email: [SITE_CONFIG.email, SITE_CONFIG.secondaryEmail],
        },
        areaServed: {
          '@type': 'Country',
          name: 'Pakistan',
        },
      },
    ];

    const productMeta = MATERIAL_PRODUCT_META[page.path];
    if (productMeta) {
      entities.push({
        '@type': 'Product',
        name: productMeta.name,
        description: page.description,
        image: `${CANONICAL_ORIGIN}${page.heroImage}`,
        category: productMeta.category,
        material: productMeta.material,
        brand: {
          '@type': 'Brand',
          name: SITE_CONFIG.companyName,
        },
        url: `${CANONICAL_ORIGIN}${page.path}`,
      });
    }

    if (page.faqs.length > 0) {
      entities.push({
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return entities;
  }, [page]);

  const relatedItems = useMemo(() => {
    return page.relatedPaths
      .map((relPath) => {
        const landing = SEO_LANDING_PAGES.find((p) => p.path === relPath);
        if (landing) return { path: landing.path, label: landing.navLabel, type: 'Product / Service' };
        const guide = GUIDE_ARTICLES.find((g) => g.path === relPath);
        if (guide) return { path: guide.path, label: guide.h1, type: 'Technical Guide' };
        return null;
      })
      .filter(Boolean) as { path: string; label: string; type: string }[];
  }, [page.relatedPaths]);

  const subject = `Project Inquiry: ${page.primaryCtaTopic}`;
  const body = `Hello ENVIRO ENGINEERS,\n\nI would like technical details and pricing for ${page.navLabel}.\n\nProject City / Village:\nRequired Size / Thickness:\nContact Number:`;

  return (
    <>
      <RouteSeoHead
        title={page.title}
        description={page.description}
        path={page.path}
        keywords={page.keywords}
        image={page.heroImage}
        breadcrumbs={breadcrumbs}
        schemaEntities={schemaEntities}
      />

      {/* Page Hero */}
      <section className="relative bg-[#102B3F] text-white pt-28 pb-16 lg:pt-32 lg:pb-20 overflow-hidden">
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-65" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="hover:text-[#7DD3FC] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#7DD3FC] font-medium">{page.navLabel}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#7DD3FC] uppercase">
                {page.eyebrow}
              </p>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight text-balance">
                {page.h1}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {page.heroSummary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`https://wa.me/923004864923?text=${encodeURIComponent(
                    `Hello ENVIRO ENGINEERS, I would like information and pricing for ${page.navLabel}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onInquireTopic(page.primaryCtaTopic)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Request Project Quote</span>
                </button>
                <a
                  href={SITE_CONFIG.phones[0].href}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-mono-tech font-medium transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                  <span>{SITE_CONFIG.phones[0].display}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#081725] aspect-[16/11] shadow-2xl">
                <img
                  src={page.heroImage}
                  alt={page.heroImageAlt}
                  width={1376}
                  height={768}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Technical Content */}
      <section className="py-16 lg:py-24 bg-[#F4F7F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-8 space-y-10">
            {page.sections.map((section) => (
              <article
                key={section.heading}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs"
              >
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102B3F] text-balance">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-sm sm:text-base text-[#334155] leading-relaxed">
                  {section.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-3">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#102B3F]">
                        <CheckCircle2
                          className="w-4 h-4 text-[#138A8A] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            {/* Nationwide Pakistan Supply & Dispatch Coverage */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Pakistan Supply &amp; Field Installation Coverage
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#102B3F]">
                Dispatched Nationwide From Our Lahore Engineering Desk
              </h2>
              <p className="mt-3 text-sm text-[#667784] leading-relaxed">
                From our head office at Office #MB 80, Zainab Tower, Model Town Link Road, Lahore,
                ENVIRO ENGINEERS dispatches geomembrane rolls, geotextiles, and field installation
                crews across Pakistan.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {page.pakistanServiceRegions.map((region) => (
                  <div
                    key={region.city}
                    className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200/80"
                  >
                    <div className="flex items-center gap-2 text-[#102B3F]">
                      <MapPin className="w-4 h-4 text-[#176B87] shrink-0" aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold">{region.city}</h3>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[#667784] leading-relaxed">
                      {region.context}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs */}
            {page.faqs.length > 0 && (
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                  Engineering Questions
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#102B3F]">
                  Frequently Asked Questions — {page.navLabel}
                </h2>
                <div className="mt-6 space-y-5">
                  {page.faqs.map((faq) => (
                    <div key={faq.question} className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0">
                      <h3 className="font-display text-base font-bold text-[#102B3F]">
                        {faq.question}
                      </h3>
                      <p className="mt-2 text-sm text-[#667784] leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Direct Quote & Related Internal Links */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-[#102B3F] text-white space-y-4 shadow-md">
              <p className="text-xs font-semibold tracking-wider text-[#7DD3FC] uppercase">
                Get Pricing &amp; Technical Quote
              </p>
              <h2 className="font-display text-xl font-bold">
                Discuss Your {page.navLabel} Requirement
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Share site dimensions, city/village location, and whether installation is required for
                a clear engineering estimate.
              </p>
              <div className="space-y-2.5 pt-2">
                <a
                  href={`https://wa.me/923004864923?text=${encodeURIComponent(
                    `Hello ENVIRO ENGINEERS, I want details and pricing for ${page.navLabel}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Engineering Desk</span>
                </a>
                <button
                  type="button"
                  onClick={() => onInquireTopic(page.primaryCtaTopic)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Open Quote &amp; Order Form</span>
                </button>
                <a
                  href={buildYahooComposeUrl(subject, body)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Yahoo Mail ({SITE_CONFIG.email})</span>
                </a>
                <a
                  href={buildGmailComposeUrl(subject, body)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gmail ({SITE_CONFIG.secondaryEmail})</span>
                </a>
              </div>
              <div className="pt-3 border-t border-white/10 text-xs text-slate-300 space-y-1">
                <p className="font-mono-tech">
                  Phones: {SITE_CONFIG.phones[0].display} | {SITE_CONFIG.phones[1].display}
                </p>
                <p>{SITE_CONFIG.address}</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#102B3F]">
                Related Pages &amp; Guides
              </h2>
              <ul className="space-y-3">
                {relatedItems.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="group flex items-start justify-between gap-3 p-3 rounded-xl bg-[#F4F7F8] hover:bg-slate-100 border border-slate-200/70 transition-colors"
                    >
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#176B87]">
                          {item.type}
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-[#102B3F] group-hover:text-[#176B87]">
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#176B87] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/guides"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] hover:text-[#102B3F]"
              >
                <span>View All Engineering Guides</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
