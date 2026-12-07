import { ReactNode, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Send,
} from 'lucide-react';
import { RouteSeoHead } from '../RouteSeoHead';
import {
  CANONICAL_ORIGIN,
  GUIDE_ARTICLES,
  GuideArticleData,
  SEO_LANDING_PAGES,
} from '../../data/seoRoutes';
import { SITE_CONFIG } from '../../data/siteConfig';

interface GuidesIndexPageProps {
  onInquireTopic: (topic: string) => void;
}

export function GuidesIndexPage({ onInquireTopic }: GuidesIndexPageProps) {
  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Engineering Guides', path: '/guides' },
    ],
    []
  );

  return (
    <>
      <RouteSeoHead
        title="Geomembrane & Pond Lining Guides | ENVIRO ENGINEERS"
        description="Engineering guides from ENVIRO ENGINEERS covering HDPE vs PVC geomembranes, pond liner selection, nonwoven geotextiles, installation QA, and wastewater lagoons."
        path="/guides"
        keywords="HDPE Geomembrane Guide, HDPE vs PVC Geomembrane, How to Select a Pond Liner, Nonwoven Geotextile Civil Engineering, Geomembrane Installation Guide Pakistan"
        breadcrumbs={breadcrumbs}
      />

      <section className="relative bg-[#102B3F] text-white pt-28 pb-14 lg:pt-32 lg:pb-16 overflow-hidden">
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-65" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="hover:text-[#7DD3FC] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#7DD3FC] font-medium">Engineering Guides</span>
          </nav>

          <p className="text-xs font-semibold tracking-[0.18em] text-[#7DD3FC] uppercase">
            ENVIRO ENGINEERS Knowledge Center · Pakistan
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white max-w-4xl">
            Geomembrane, Pond Lining &amp; Geotextile Engineering Guides
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-3xl leading-relaxed">
            Practical technical resources authored for agricultural landowners, civil contractors,
            industrial facility engineers, and procurement teams planning water containment projects
            across Pakistan.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F4F7F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GUIDE_ARTICLES.map((article) => (
              <article
                key={article.slug}
                className="flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:border-[#176B87]/50 transition-colors"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={article.heroImage}
                    alt={article.heroImageAlt}
                    width={1376}
                    height={768}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#176B87]">
                    <span>{article.category}</span>
                    <span className="font-mono-tech text-[#667784]">{article.readTime}</span>
                  </div>
                  <h2 className="mt-2.5 font-display text-lg font-bold text-[#102B3F] leading-snug">
                    <Link to={article.path} className="hover:text-[#176B87] transition-colors">
                      {article.h1}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm text-[#667784] leading-relaxed flex-1">
                    {article.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={article.path}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B87] hover:text-[#102B3F]"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#102B3F]">
                Explore Product &amp; Installation Specification Pages
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {SEO_LANDING_PAGES.map((p) => (
                  <Link
                    key={p.path}
                    to={p.path}
                    className="px-3.5 py-2 rounded-lg bg-[#F4F7F8] hover:bg-slate-200/70 border border-slate-200 text-xs font-semibold text-[#102B3F] transition-colors"
                  >
                    {p.navLabel}
                  </Link>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onInquireTopic('Geomembrane & Geotextile Engineering Consultation')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-sm font-semibold shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Request Engineering Consultation</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

interface GuideArticlePageProps {
  article: GuideArticleData;
  onInquireTopic: (topic: string) => void;
}

export function GuideArticlePage({ article, onInquireTopic }: GuideArticlePageProps) {
  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Engineering Guides', path: '/guides' },
      { name: article.h1, path: article.path },
    ],
    [article.h1, article.path]
  );

  const schemaEntities = useMemo(
    () => [
      {
        '@type': 'TechArticle',
        headline: article.h1,
        description: article.description,
        dateModified: article.dateModified,
        image: `${CANONICAL_ORIGIN}${article.heroImage}`,
        author: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
          '@type': 'Organization',
          name: SITE_CONFIG.companyName,
          url: `${CANONICAL_ORIGIN}/`,
        },
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
          '@type': 'Organization',
          name: SITE_CONFIG.companyName,
          url: `${CANONICAL_ORIGIN}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${CANONICAL_ORIGIN}/favicon.svg`,
          },
        },
        mainEntityOfPage: `${CANONICAL_ORIGIN}${article.path}`,
      },
    ],
    [article]
  );

  const otherGuides = useMemo(
    () => GUIDE_ARTICLES.filter((g) => g.slug !== article.slug).slice(0, 4),
    [article.slug]
  );

  return (
    <>
      <RouteSeoHead
        title={article.title}
        description={article.description}
        path={article.path}
        image={article.heroImage}
        breadcrumbs={breadcrumbs}
        schemaEntities={schemaEntities}
      />

      <section className="relative bg-[#102B3F] text-white pt-28 pb-14 lg:pt-32 lg:pb-16 overflow-hidden">
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-65" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-300"
          >
            <Link to="/" className="hover:text-[#7DD3FC] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <Link to="/guides" className="hover:text-[#7DD3FC] transition-colors">
              Guides
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="text-[#7DD3FC] font-medium truncate max-w-xs sm:max-w-md">
              {article.category}
            </span>
          </nav>

          <div className="flex items-center gap-3 text-xs text-[#7DD3FC] font-semibold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{article.category}</span>
            <span>·</span>
            <span className="font-mono-tech text-slate-300">{article.readTime}</span>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-white leading-tight">
            {article.h1}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
            {article.summary}
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F4F7F8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[16/9]">
            <img
              src={article.heroImage}
              alt={article.heroImageAlt}
              width={1376}
              height={768}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>

          {article.sections.map((section) => (
            <article
              key={section.heading}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs"
            >
              <h2 className="font-display text-2xl font-bold text-[#102B3F]">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4 text-sm sm:text-base text-[#334155] leading-relaxed">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-5 space-y-3">
                  {section.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#102B3F]">
                      <CheckCircle2
                        className="w-4 h-4 text-[#138A8A] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}

          <div className="p-6 sm:p-8 rounded-2xl bg-[#102B3F] text-white space-y-4">
            <h2 className="font-display text-xl font-bold">Key Engineering Takeaways</h2>
            <ul className="space-y-2.5">
              {article.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2
                    className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-3">
              <Link
                to={article.relatedServicePath}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-sm font-semibold transition-colors"
              >
                <span>{article.relatedServiceLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={SITE_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Engineering Desk</span>
              </a>
              <button
                type="button"
                onClick={() => onInquireTopic(article.h1)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Request Quote</span>
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-[#102B3F]">
                More Engineering Guides
              </h2>
              <Link
                to="/guides"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B87] hover:text-[#102B3F]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Guides</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherGuides.map((g) => (
                <Link
                  key={g.slug}
                  to={g.path}
                  className="p-3.5 rounded-xl bg-[#F4F7F8] hover:bg-slate-100 border border-slate-200/70 transition-colors"
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#176B87]">
                    {g.category}
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#102B3F]">{g.h1}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function GuideArticleRouteBySlug({
  onInquireTopic,
  notFound,
}: {
  onInquireTopic: (topic: string) => void;
  notFound: ReactNode;
}) {
  const { slug } = useParams<{ slug: string }>();
  const article = GUIDE_ARTICLES.find((item) => item.slug === slug);
  if (!article) {
    return <>{notFound}</>;
  }
  return <GuideArticlePage article={article} onInquireTopic={onInquireTopic} />;
}
