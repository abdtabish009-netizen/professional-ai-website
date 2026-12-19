import { Component, ErrorInfo, lazy, ReactNode, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloating } from './components/WhatsAppFloating';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { RouteSeoHead } from './components/RouteSeoHead';
import { HeroAndServices } from './components/sections/HeroAndServices';
import { TechnologyAndProducts } from './components/sections/TechnologyAndProducts';
import { ApplicationsProjectsAboutContact } from './components/sections/ApplicationsProjectsAboutContact';
import { SeoLandingRouteByPath } from './components/pages/SeoLandingPage';
import { GuideArticleRouteBySlug, GuidesIndexPage } from './components/pages/GuidesPages';
import {
  PrivacyPolicyPage,
  RefundCancellationPage,
  TermsConditionsPage,
} from './components/pages/LegalPages';
import { NAV_ITEMS, SECTION_SEO_META } from './data/siteConfig';
import { initAnalytics, trackPageView, trackQuoteRequest } from './utils/analytics';

import { SEO_LANDING_PAGES } from './data/seoRoutes';

const SeoIntelligencePage = lazy(() => import('./components/pages/SeoIntelligencePage'));

const FALLBACK_LANDING_LINKS = [
  {
    path: '/products/hdpe-geomembrane',
    navLabel: 'HDPE Geomembrane',
    description: 'High-density polyethylene liners for reservoirs, canals & containment.',
  },
  {
    path: '/products/lldpe-geomembrane',
    navLabel: 'LLDPE Geomembrane',
    description: 'Flexible high-elongation liners for uneven soils & landfill caps.',
  },
  {
    path: '/products/pvc-geomembrane',
    navLabel: 'PVC Geomembrane',
    description: 'Pliable structural waterproofing membranes for tanks & basements.',
  },
  {
    path: '/products/pit-liner',
    navLabel: 'Pit Liner & Pond Liner',
    description: 'Seepage-proof agricultural, orchard & farm pond containment liners.',
  },
  {
    path: '/products/nonwoven-geotextile',
    navLabel: 'Nonwoven Geotextile',
    description: 'Needle-punched cushioning, filtration & soil separation fabric.',
  },
  {
    path: '/hdpe-geomembrane-suppliers-pakistan',
    navLabel: 'HDPE Suppliers Pakistan',
    description: 'Direct Lahore dispatch & project supply quotes across Pakistan.',
  },
  {
    path: '/services/geomembrane-installation',
    navLabel: 'Geomembrane Installation',
    description: 'Hot-wedge thermal welding, extrusion sealing & QA seam testing.',
  },
] as const;

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Prevent uncaught route errors from leaving visitors on a blank viewport
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="min-h-[60vh] bg-[#F4F7F8] flex items-center justify-center px-4 py-28">
          <div className="max-w-lg w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm space-y-4">
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#176B87]">
              ENVIRO ENGINEERS
            </p>
            <h1 className="font-display text-2xl font-bold text-[#102B3F]">
              Unable to Load This View
            </h1>
            <p className="text-sm text-[#516270] leading-relaxed">
              A temporary display or network issue interrupted loading. Refresh the page or return
              to the homepage to continue.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg bg-[#176B87] hover:bg-[#102B3F] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102B3F] text-xs font-semibold transition-colors"
              >
                Return to Homepage
              </a>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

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

  // Re-align once if off-screen perf-section heights expand during smooth scrolling
  if (!prefersReducedMotion) {
    window.setTimeout(() => {
      const currentEl = document.getElementById(sectionId);
      if (!currentEl) return;
      const drift = currentEl.getBoundingClientRect().top - headerOffset;
      if (Math.abs(drift) > 48) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + drift),
          behavior: 'smooth',
        });
      }
    }, 450);
  }
  return true;
}

interface HomePageProps {
  selectedTopic: string;
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

function HomePage({ selectedTopic, onNavigateSection, onInquireTopic }: HomePageProps) {
  const homeMeta = SECTION_SEO_META.home;

  return (
    <>
      <RouteSeoHead title={homeMeta.title} description={homeMeta.description} path="/" />
      <HeroAndServices onNavigateSection={onNavigateSection} onInquireTopic={onInquireTopic} />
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
          {FALLBACK_LANDING_LINKS.map((page) => (
            <Link
              key={page.path}
              to={page.path}
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#176B87] transition-colors"
            >
              <p className="font-display text-sm font-bold text-[#102B3F]">{page.navLabel}</p>
              <p className="mt-1 text-xs text-[#516270] line-clamp-2">{page.description}</p>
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
    document.body.style.overflow = '';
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
      }, 40);
      return () => window.clearTimeout(timer);
    }

    setPendingSection(null);
  }, [isHomeRoute, location.pathname, location.hash, pendingSection]);

  useEffect(() => {
    if (!isHomeRoute) return;

    let rafId = 0;
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const updateScrollSpy = () => {
      rafId = 0;
      const scrollMarker = window.scrollY + (window.innerWidth >= 1024 ? 140 : 110);
      let current = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const handleScrollSpy = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollSpy);
      }
    };

    updateScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScrollSpy);
    };
  }, [isHomeRoute]);

  return (
      <div className="min-h-screen flex flex-col bg-[#F4F7F8] text-[#102B3F] overflow-x-clip">
        <ScrollProgressBar />
        <Navbar activeSection={activeSection} onNavigateSection={scrollToSection} />

        <main className="flex-1">
          <AppErrorBoundary key={location.pathname}>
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
            {SEO_LANDING_PAGES.map((landing) => (
              <Route
                key={landing.path}
                path={landing.path}
                element={
                  <SeoLandingRouteByPath
                    routePath={landing.path}
                    onInquireTopic={handleInquireTopic}
                  />
                }
              />
            ))}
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
            <Route
              path="/seo-intelligence"
              element={
                <Suspense
                  fallback={
                    <div className="min-h-screen pt-32 pb-20 text-center text-sm text-[#516270]">
                      Loading ENVIRO ENGINEERS SEO Ranking Intelligence System...
                    </div>
                  }
                >
                  <SeoIntelligencePage />
                </Suspense>
              }
            />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
            <Route path="/refund-policy" element={<RefundCancellationPage />} />
            <Route path="/hdpe-geomembrane" element={<Navigate to="/products/hdpe-geomembrane" replace />} />
            <Route path="/lldpe-geomembrane" element={<Navigate to="/products/lldpe-geomembrane" replace />} />
            <Route path="/pvc-geomembrane" element={<Navigate to="/products/pvc-geomembrane" replace />} />
            <Route path="/pit-pond-liner" element={<Navigate to="/products/pit-liner" replace />} />
            <Route path="/geotextile" element={<Navigate to="/products/geotextile" replace />} />
            <Route path="/geomembrane-installation" element={<Navigate to="/services/geomembrane-installation" replace />} />
            <Route path="/applications/pond-lining" element={<Navigate to="/products/pit-liner" replace />} />
            <Route path="/applications/water-reservoir-lining" element={<Navigate to="/services/geomembrane-installation" replace />} />
            <Route path="/projects" element={<Navigate to="/#projects" replace />} />
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />
            <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AppErrorBoundary>
        </main>

        <Footer onNavigateSection={scrollToSection} />
        <WhatsAppFloating />
        <CookieConsentBanner />
      </div>
  );
}
