import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  hasFunctionalConsent,
} from '../utils/consent';

interface LazyGoogleMapProps {
  className?: string;
}

export function LazyGoogleMap({
  className = 'rounded-xl overflow-hidden border border-slate-200 bg-[#F4F7F8] h-[340px] sm:h-[400px]',
}: LazyGoogleMapProps) {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [functionalAllowed, setFunctionalAllowed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFunctionalAllowed(hasFunctionalConsent());

    const handleConsentChange = (event: Event) => {
      const detail = (event as CustomEvent<ConsentPreferences>).detail;
      const next = Boolean(detail?.functional);
      setFunctionalAllowed(next);
      if (!next) {
        setShouldLoad(false);
      }
    };

    window.addEventListener(CONSENT_UPDATED_EVENT, handleConsentChange);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, handleConsentChange);
    };
  }, []);

  useEffect(() => {
    if (shouldLoad || !functionalAllowed || typeof window === 'undefined') return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad, functionalAllowed]);

  return (
    <div ref={containerRef} className={className}>
      {shouldLoad ? (
        <iframe
          title="ENVIRO ENGINEERS Office Location Map — Zainab Tower, Model Town Link Road, Lahore"
          src={SITE_CONFIG.mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-engineering-grid">
          <div className="w-12 h-12 rounded-xl bg-[#102B3F] text-[#7DD3FC] flex items-center justify-center shadow-sm">
            <MapPin className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#102B3F]">
            Zainab Tower, Model Town Link Road, Lahore
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] max-w-md">{SITE_CONFIG.address}</p>
          <p className="mt-2 text-[11px] text-[#516270] max-w-md">
            Loading the interactive map connects to Google Maps. Click below to load on demand or
            open directions externally.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShouldLoad(true)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Load Interactive Map</span>
            </button>
            <a
              href={SITE_CONFIG.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102B3F] text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
