import { MouseEvent, useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS, SITE_CONFIG } from '../data/siteConfig';

interface NavbarProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({ activeSection, onNavigateSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let rafId = 0;
    const updateScrolled = () => {
      rafId = 0;
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrolled);
      }
    };
    updateScrolled();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    if (mobileOpen) {
      setMobileOpen(false);
      document.body.style.overflow = '';
      window.requestAnimationFrame(() => {
        onNavigateSection(sectionId);
      });
      return;
    }
    onNavigateSection(sectionId);
  };

  const isSolid = scrolled || mobileOpen;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[45] transition-all duration-300 ${
          isSolid
            ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm text-[#102B3F]'
            : 'bg-gradient-to-b from-[#102B3F]/85 via-[#102B3F]/45 to-transparent text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-4 xl:gap-8">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, 'home')}
            aria-label="ENVIRO ENGINEERS Home"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B87] rounded-md"
          >
            <BrandLogo variant={isSolid ? 'dark' : 'light'} />
          </a>

          <nav
            aria-label="Primary Section Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.id === 'home' ? '/' : `/#${item.id}`}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 group ${
                    isSolid
                      ? isActive
                        ? 'text-[#176B87] font-semibold'
                        : 'text-[#102B3F]/80 hover:text-[#176B87]'
                      : isActive
                        ? 'text-[#7DD3FC] font-semibold'
                        : 'text-slate-100 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0.5 h-0.5 rounded-full transition-transform duration-200 origin-left ${
                      isSolid ? 'bg-[#176B87]' : 'bg-[#7DD3FC]'
                    } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={SITE_CONFIG.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-tech font-semibold whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.98] ${
                isSolid
                  ? 'bg-white border border-slate-200 text-[#102B3F] hover:border-[#236B50] hover:text-[#236B50] shadow-xs'
                  : 'bg-[#138A8A] text-white hover:bg-[#176B87] border border-white/15'
              }`}
            >
              <MessageCircle
                className={`w-3.5 h-3.5 shrink-0 ${isSolid ? 'text-[#236B50]' : 'text-white'}`}
                aria-hidden="true"
              />
              <span>{SITE_CONFIG.whatsappDisplay}</span>
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-section-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors cursor-pointer ${
                isSolid
                  ? 'text-[#102B3F] hover:bg-slate-100'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer rendered outside <header> so backdrop-filter does not trap fixed sizing */}
      <div
        id="mobile-section-nav"
        aria-hidden={!mobileOpen}
        className={`lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-white text-[#102B3F] border-t border-slate-200 transition-all duration-200 overflow-y-auto overscroll-contain touch-pan-y pb-28 ${
          mobileOpen
            ? 'opacity-100 translate-y-0 visible pointer-events-auto'
            : 'opacity-0 -translate-y-2 invisible pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile Section Navigation" className="px-4 py-6 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.id === 'home' ? '/' : `/#${item.id}`}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`px-4 py-3.5 rounded-lg text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F4F7F8] text-[#176B87] font-semibold'
                    : 'text-[#102B3F]/85 hover:bg-[#F4F7F8] hover:text-[#102B3F]'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
            <a
              href={SITE_CONFIG.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#236B50] text-white font-semibold text-sm hover:bg-[#1b543f] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Our Engineering Team</span>
            </a>
            <a
              href={SITE_CONFIG.phones[0].href}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 text-[#102B3F] font-medium text-sm hover:bg-[#F4F7F8] transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {SITE_CONFIG.phones[0].display}</span>
            </a>
            <a
              href={SITE_CONFIG.phones[1].href}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 text-[#102B3F] font-medium text-sm hover:bg-[#F4F7F8] transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {SITE_CONFIG.phones[1].display}</span>
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}

