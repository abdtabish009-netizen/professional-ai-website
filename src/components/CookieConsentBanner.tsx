import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  getConsentPreferences,
  OPEN_COOKIE_SETTINGS_EVENT,
  saveConsentPreferences,
} from '../utils/consent';

export function CookieConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [functionalEnabled, setFunctionalEnabled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = getConsentPreferences();
    if (!saved) {
      setShowBanner(true);
    } else {
      setAnalyticsEnabled(saved.analytics);
      setFunctionalEnabled(saved.functional);
    }

    const handleOpenSettings = () => {
      const current = getConsentPreferences();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setFunctionalEnabled(Boolean(current?.functional));
      setModalOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  if (!mounted) return null;

  const handleAcceptAll = () => {
    saveConsentPreferences({ analytics: true, functional: true });
    setAnalyticsEnabled(true);
    setFunctionalEnabled(true);
    setShowBanner(false);
    setModalOpen(false);
  };

  const handleEssentialOnly = () => {
    saveConsentPreferences({ analytics: false, functional: false });
    setAnalyticsEnabled(false);
    setFunctionalEnabled(false);
    setShowBanner(false);
    setModalOpen(false);
  };

  const handleSaveCustom = () => {
    saveConsentPreferences({
      analytics: analyticsEnabled,
      functional: functionalEnabled,
    });
    setShowBanner(false);
    setModalOpen(false);
  };

  return (
    <>
      {showBanner && !modalOpen && (
        <aside
          aria-label="Cookie and privacy preferences"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-lg z-[46] rounded-2xl bg-[#102B3F] text-white border border-white/15 shadow-2xl p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#176B87]/35 border border-white/15 text-[#7DD3FC] flex items-center justify-center shrink-0 mt-0.5">
              <Cookie className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display font-bold text-white text-sm sm:text-base">
                  Privacy &amp; Cookie Notice
                </p>
                <button
                  type="button"
                  onClick={handleEssentialOnly}
                  aria-label="Dismiss and keep essential cookies only"
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                We use essential browser storage to remember your preferences. Optional analytics and
                embedded Google Maps remain disabled until you consent. Read our{' '}
                <Link
                  to="/privacy-policy"
                  className="text-[#7DD3FC] underline underline-offset-2 hover:text-white"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={handleEssentialOnly}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#BAE6FD] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preferences</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="ee-modal-enter w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-[#102B3F] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
                  ENVIRO ENGINEERS · Lahore, Pakistan
                </p>
                <h2 id="cookie-preferences-title" className="mt-1 font-display text-xl font-bold">
                  Cookie &amp; Third-Party Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm text-[#475569]">
              <p className="text-xs sm:text-sm leading-relaxed">
                Control optional cookies and third-party external embeds below. Essential browser
                storage stays active to save your choice. See full details in our{' '}
                <Link
                  to="/privacy-policy"
                  onClick={() => setModalOpen(false)}
                  className="text-[#176B87] font-semibold underline hover:text-[#102B3F]"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <div className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[#102B3F] font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#236B50]" aria-hidden="true" />
                    <span>Essential Site Storage</span>
                  </div>
                  <p className="mt-1 text-xs text-[#516270] leading-relaxed">
                    Stores your cookie consent choice locally and supports basic navigation. No
                    advertising or tracking identifiers are stored.
                  </p>
                </div>
                <span className="text-xs font-mono-tech font-semibold text-[#236B50] shrink-0 pt-0.5">
                  Always Active
                </span>
              </div>

              <label className="p-4 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-4 cursor-pointer hover:border-[#176B87]/50 transition-colors">
                <div>
                  <span className="block font-semibold text-[#102B3F]">
                    Optional Usage Analytics
                  </span>
                  <span className="mt-1 block text-xs text-[#516270] leading-relaxed">
                    Permits anonymized page-view measurement (if configured) to help improve
                    engineering guides and product pages.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-[#176B87] focus:ring-[#176B87] shrink-0"
                />
              </label>

              <label className="p-4 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-4 cursor-pointer hover:border-[#176B87]/50 transition-colors">
                <div>
                  <span className="block font-semibold text-[#102B3F]">
                    Interactive Map Embeds (Google Maps)
                  </span>
                  <span className="mt-1 block text-xs text-[#516270] leading-relaxed">
                    Automatically loads the embedded Google Maps viewer for our Lahore office. When
                    disabled, maps load only when you explicitly click &ldquo;Load Interactive
                    Map&rdquo;.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={functionalEnabled}
                  onChange={(e) => setFunctionalEnabled(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-[#176B87] focus:ring-[#176B87] shrink-0"
                />
              </label>
            </div>

            <div className="px-6 py-4 bg-[#F4F7F8] border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102B3F] text-xs font-semibold transition-colors cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#176B87] hover:bg-[#102B3F] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Save Preferences
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
