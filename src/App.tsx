import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloating } from './components/WhatsAppFloating';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { RouteSeoHead } from './components/RouteSeoHead';
import { HeroAndServices } from './components/sections/HeroAndServices';
import { NAV_ITEMS, SECTION_SEO_META } from './data/siteConfig';
import { initAnalytics, trackPageView, trackQuoteRequest } from './utils/analytics';

const loadTechnologyAndProducts = () => import('./components/sections/TechnologyAndProducts');
const loadApplicationsProjectsAboutContact = () =>
  import('./components/sections/ApplicationsProjectsAboutContact');

const TechnologyAndProducts = lazy(() =>
  loadTechnologyAndProducts().then((m) => ({ default: m.TechnologyAndProducts }))
);
const ApplicationsProjectsAboutContact = lazy(() =>
  loadApplicationsProjectsAboutContact().then((m) => ({
    default: m.ApplicationsProjectsAboutContact,
  }))
);
const SeoLandingRouteByPath = lazy(() =>
  import('./components/pages/SeoLandingPage').then((m) => ({ default: m.SeoLandingRouteByPath }))
);
const GuidesIndexPage = lazy(() =>
  import('./components/pages/GuidesPages').then((m) => ({ default: m.GuidesIndexPage }))
);
const GuideArticleRouteBySlug = lazy(() =>
  import('./components/pages/GuidesPages').then((m) => ({ default: m.GuideArticleRouteBySlug }))
);

const FALLBACK_LANDING_LINKS = [
  {
    path: '/hdpe-geomembrane',
    navLabel: 'HDPE Geomembrane',
    description: 'High-density polyethylene liners for reservoirs, canals & containment.',
  },
  {
    path: '/pvc-geomembrane',
    navLabel: 'PVC Geomembrane',
    description: 'Pliable structural waterproofing membranes for tanks & basements.',
  },
  {
    path: '/pit-pond-liner',
    navLabel: 'Pit & Pond Liners',
    description: 'Seepage-proof agricultural, orchard & farm pond containment liners.',
  },
  {
    path: '/geotextile',
    navLabel: 'Geotextile',
    description: 'Needle-punched non-woven cushioning, filtration & separation fabric.',
  },
  {
    path: '/geomembrane-installation',
    navLabel: 'Geomembrane Installation',
    description: 'Hot-wedge thermal welding, extrusion sealing & QA seam testing.',
  },
] as const;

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
  selectedTopic: string;
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

function HomePage({ selectedTopic, onNavigateSection, onInquireTopic }: HomePageProps) {
  const homeMeta = SECTION_SEO_META.home;

  useEffect(() => {
    const prefetchBelowFold = () => {
      void loadTechnologyAndProducts();
      void loadApplicationsProjectsAboutContact();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchBelowFold, { timeout: 600 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(prefetchBelowFold, 150);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <RouteSeoHead title={homeMeta.title} description={homeMeta.description} path="/" />
      <HeroAndServices onNavigateSection={onNavigateSection} onInquireTopic={onInquireTopic} />
      <Suspense fallback={<div className="min-h-[120vh] bg-[#102B3F]" aria-hidden="true" />}>
        <TechnologyAndProducts
          onNavigateSection={onNavigateSection}
          onInquireTopic={onInquireTopic}
        />
        <ApplicationsProjectsAboutContact
          selectedTopic={selectedTopic}
          onNavigateSection={onNavigateSection}
          onInquireTopic={onInquireTopic}
        />
      </Suspense>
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
          {FALLBACK_LANDING_LINKS.map((page) => (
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

  const scrollWhenReady = useCallback((sectionId: string) => {
    if (scrollElementIntoView(sectionId)) return;
    void loadTechnologyAndProducts();
    void loadApplicationsProjectsAboutContact();

    let attempts = 0;
    const maxAttempts = 25;
    const poll = window.setInterval(() => {
      attempts += 1;
      if (scrollElementIntoView(sectionId) || attempts >= maxAttempts) {
        window.clearInterval(poll);
      }
    }, 60);
  }, []);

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

      scrollWhenReady(sectionId);
      if (window.history.replaceState) {
        window.history.replaceState(null, '', `/#${sectionId}`);
      }
      setActiveSection(sectionId);
    },
    [isHomeRoute, navigate, scrollWhenReady]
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
        scrollWhenReady(targetId);
        setActiveSection(targetId);
        setPendingSection(null);
      }, 60);
      return () => window.clearTimeout(timer);
    }

    setPendingSection(null);
  }, [isHomeRoute, location.pathname, location.hash, pendingSection, scrollWhenReady]);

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
        <Suspense fallback={<div className="min-h-[60vh] bg-[#102B3F]" aria-hidden="true" />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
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
                  selectedTopic={selectedTopic}
                  onNavigateSection={scrollToSection}
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/hdpe-geomembrane"
              element={
                <SeoLandingRouteByPath
                  routePath="/hdpe-geomembrane"
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/pvc-geomembrane"
              element={
                <SeoLandingRouteByPath
                  routePath="/pvc-geomembrane"
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/pit-pond-liner"
              element={
                <SeoLandingRouteByPath
                  routePath="/pit-pond-liner"
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/geotextile"
              element={
                <SeoLandingRouteByPath
                  routePath="/geotextile"
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/geomembrane-installation"
              element={
                <SeoLandingRouteByPath
                  routePath="/geomembrane-installation"
                  onInquireTopic={handleInquireTopic}
                />
              }
            />
            <Route
              path="/guides"
              element={<GuidesIndexPage onInquireTopic={handleInquireTopic} />}
            />
            <Route
              path="/guides/:slug"
              element={
                <GuideArticleRouteBySlug
                  onInquireTopic={handleInquireTopic}
                  notFound={<NotFoundPage />}
                />
              }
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
