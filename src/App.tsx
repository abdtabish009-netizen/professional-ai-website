import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloating } from './components/WhatsAppFloating';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { RouteSeoHead } from './components/RouteSeoHead';
import { HeroAndServices } from './components/sections/HeroAndServices';
import { TechnologyAndProducts } from './components/sections/TechnologyAndProducts';
import { ApplicationsProjectsAboutContact } from './components/sections/ApplicationsProjectsAboutContact';
import { NAV_ITEMS, SECTION_SEO_META } from './data/siteConfig';
import { GUIDE_ARTICLES, SEO_LANDING_PAGES } from './data/seoRoutes';
import { initAnalytics, trackPageView, trackQuoteRequest } from './utils/analytics';

const SeoLandingPage = lazy(() =>
  import('./components/pages/SeoLandingPage').then((m) => ({ default: m.SeoLandingPage }))
);
const GuidesIndexPage = lazy(() =>
  import('./components/pages/GuidesPages').then((m) => ({ default: m.GuidesIndexPage }))
);
const GuideArticlePage = lazy(() =>
  import('./components/pages/GuidesPages').then((m) => ({ default: m.GuideArticlePage }))
);

function scrollElementIntoView(sectionId: string): boolean {
  const el = document.getElementById(sectionId);
  if (!el) return false;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const headerOffset = window.innerWidth >= 1024 ? 76 : 64;
  const targetTop = el.getBoundingClientRect().top + window.scrollY - headerOffset;

  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
  return true;
}

interface HomePageProps {
  activeSection: string;
  selectedTopic: string;
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

function HomePage({
  activeSection,
  selectedTopic,
  onNavigateSection,
  onInquireTopic,
}: HomePageProps) {
  const activeMeta = SECTION_SEO_META[activeSection] ?? SECTION_SEO_META.home;

  return (
    <>
      <RouteSeoHead
        title={activeMeta.title}
        description={activeMeta.description}
        path="/"
      />
      <HeroAndServices
        onNavigateSection={onNavigateSection}
        onInquireTopic={onInquireTopic}
      />
      <TechnologyAndProducts
        onNavigateSection={onNavigateSection}
        onInquireTopic={onInquireTopic}
      />
      <ApplicationsProjectsAboutContact
        selectedTopic={selectedTopic}
        onNavigateSection={onNavigateSection}
        onInquireTopic={onInquireTopic}
      />
    </>
  );
}

function NotFoundPage() {
  return (
    <>
      <RouteSeoHead
        title="Page Not Found (404) | ENVIRO ENGINEERS"
        description="The requested page could not be found on ENVIRO ENGINEERS."
        path="/404"
        robots="noindex, nofollow"
      />
      <section className="bg-[#102B3F] text-white pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#7DD3FC]">
            404 · Page Not Found
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">
            Requested Page Not Found
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            The URL you requested does not match an active ENVIRO ENGINEERS page. Explore our
            geomembrane specification pages, technical guides, or return to the homepage.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
            >
              <span>Engineering Guides</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="py-14 bg-[#F4F7F8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEO_LANDING_PAGES.map((page) => (
            <Link
              key={page.path}
              to={page.path}
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#176B87] transition-colors"
            >
              <p className="font-display text-sm font-bold text-[#102B3F]">{page.navLabel}</p>
              <p className="mt-1 text-xs text-[#667784] line-clamp-2">{page.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function GuideArticleRoute({ onInquireTopic }: { onInquireTopic: (topic: string) => void }) {
  const { slug } = useParams<{ slug: string }>();
  const article = GUIDE_ARTICLES.find((item) => item.slug === slug);
  if (!article) {
    return <NotFoundPage />;
  }
  return <GuideArticlePage article={article} onInquireTopic={onInquireTopic} />;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  const isHomeRoute = location.pathname === '/' || location.pathname === '/index.html';

  useEffect(() => {
    return initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.hash}`);
  }, [location.pathname, location.hash]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      if (!isHomeRoute) {
        if (sectionId === 'home') {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'auto' });
          setActiveSection('home');
          return;
        }
        setPendingSection(sectionId);
        navigate(`/#${sectionId}`);
        return;
      }

      if (sectionId === 'home') {
        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
        if (window.history.replaceState) {
          window.history.replaceState(null, '', '/');
        }
        setActiveSection('home');
        return;
      }

      scrollElementIntoView(sectionId);
      if (window.history.replaceState) {
        window.history.replaceState(null, '', `/#${sectionId}`);
      }
      setActiveSection(sectionId);
    },
    [isHomeRoute, navigate]
  );

  const handleInquireTopic = useCallback(
    (topic: string) => {
      trackQuoteRequest(topic);
      setSelectedTopic(topic);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  // Scroll to top on subpage route changes, or complete pending home section scroll
  useEffect(() => {
    if (!isHomeRoute) {
      setActiveSection('');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const targetId = pendingSection || location.hash.replace('#', '');
    if (targetId && NAV_ITEMS.some((item) => item.id === targetId)) {
      const timer = window.setTimeout(() => {
        scrollElementIntoView(targetId);
        setActiveSection(targetId);
        setPendingSection(null);
      }, 80);
      return () => window.clearTimeout(timer);
    }

    setPendingSection(null);
  }, [isHomeRoute, location.pathname, location.hash, pendingSection]);

  // Active section scroll spy only on homepage
  useEffect(() => {
    if (!isHomeRoute) return;

    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const handleScrollSpy = () => {
      const scrollMarker = window.scrollY + (window.innerWidth >= 1024 ? 140 : 110);
      let current = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [isHomeRoute]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F8] text-[#102B3F] overflow-x-clip">
      <ScrollProgressBar />
      <Navbar activeSection={activeSection} onNavigateSection={scrollToSection} />

      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh] bg-[#102B3F]" />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  activeSection={activeSection || 'home'}
                  selectedTopic={selectedTopic}
                  onNavigateSection={scrollToSection}
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/index.html"
              element={
                <HomePage
                  activeSection={activeSection || 'home'}
                  selectedTopic={selectedTopic}
                  onNavigateSection={scrollToSection}
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            {SEO_LANDING_PAGES.map((page) => (
              <Route
                key={page.path}
                path={page.path}
                element={<SeoLandingPage page={page} onInquireTopic={handleInquireTopic} />}
              />
            ))}
            <Route
              path="/guides"
              element={<GuidesIndexPage onInquireTopic={handleInquireTopic} />}
            />
            <Route
              path="/guides/:slug"
              element={<GuideArticleRoute onInquireTopic={handleInquireTopic} />}
            />
            {/* Clean canonical alias redirects preventing 404s and keyword cannibalization */}
            <Route path="/products/hdpe-geomembrane" element={<Navigate to="/hdpe-geomembrane" replace />} />
            <Route path="/products/pvc-geomembrane" element={<Navigate to="/pvc-geomembrane" replace />} />
            <Route path="/products/pit-liner" element={<Navigate to="/pit-pond-liner" replace />} />
            <Route path="/products/geotextile" element={<Navigate to="/geotextile" replace />} />
            <Route path="/services/geomembrane-installation" element={<Navigate to="/geomembrane-installation" replace />} />
            <Route path="/applications/pond-lining" element={<Navigate to="/pit-pond-liner" replace />} />
            <Route path="/applications/water-reservoir-lining" element={<Navigate to="/geomembrane-installation" replace />} />
            <Route path="/projects" element={<Navigate to="/#projects" replace />} />
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer onNavigateSection={scrollToSection} />
      <WhatsAppFloating />
    </div>
  );
}
