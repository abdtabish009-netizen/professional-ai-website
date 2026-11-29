import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloating } from './components/WhatsAppFloating';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { WaterIntroSplash } from './components/WaterIntroSplash';
import { HeroAndServices } from './components/sections/HeroAndServices';
import { TechnologyAndProducts } from './components/sections/TechnologyAndProducts';
import { ApplicationsProjectsAboutContact } from './components/sections/ApplicationsProjectsAboutContact';
import { NAV_ITEMS, SECTION_SEO_META, isAutomatedCrawler } from './data/siteConfig';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => !isAutomatedCrawler());
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedTopic, setSelectedTopic] = useState<string>('');

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const headerOffset = window.innerWidth >= 1024 ? 76 : 64;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });

    if (window.history.replaceState) {
      window.history.replaceState(null, '', `#${sectionId}`);
    }
    setActiveSection(sectionId);
  }, []);

  const handleInquireTopic = useCallback(
    (topic: string) => {
      setSelectedTopic(topic);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  // Sync page title and meta description cleanly with active section while keeping canonical URL fixed
  useEffect(() => {
    const meta = SECTION_SEO_META[activeSection] ?? SECTION_SEO_META.home;
    if (document.title !== meta.title) {
      document.title = meta.title;
    }
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && descEl.getAttribute('content') !== meta.description) {
      descEl.setAttribute('content', meta.description);
    }
  }, [activeSection]);

  // Active section scroll spy accounting for sticky header height
  useEffect(() => {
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
  }, []);

  // Support initial URL hash on direct visit (e.g. /#services)
  useEffect(() => {
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && NAV_ITEMS.some((item) => item.id === initialHash)) {
      window.setTimeout(() => {
        scrollToSection(initialHash);
      }, 100);
    }
  }, [scrollToSection]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F8] text-[#102B3F] overflow-x-clip">
      {showIntro && <WaterIntroSplash onComplete={() => setShowIntro(false)} />}
      <ScrollProgressBar />
      <Navbar activeSection={activeSection} onNavigateSection={scrollToSection} />

      <main className="flex-1">
        <HeroAndServices
          onNavigateSection={scrollToSection}
          onInquireTopic={handleInquireTopic}
          onReplayIntro={() => setShowIntro(true)}
        />
        <TechnologyAndProducts
          onNavigateSection={scrollToSection}
          onInquireTopic={handleInquireTopic}
        />
        <ApplicationsProjectsAboutContact
          selectedTopic={selectedTopic}
          onNavigateSection={scrollToSection}
          onInquireTopic={handleInquireTopic}
        />
      </main>

      <Footer onNavigateSection={scrollToSection} />
      <WhatsAppFloating />
    </div>
  );
}
