import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { requestOpenCookieSettings } from '../utils/consent';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="ee-modal-enter w-full max-w-2xl rounded-xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 id="privacy-modal-title" className="font-display text-xl font-bold text-slate-900">
              Privacy Policy &amp; Inquiry Handling
            </h2>
            <p className="mt-1 text-xs text-slate-600">{SITE_CONFIG.companyName} · Lahore, Pakistan</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            ENVIRO ENGINEERS respects your privacy under Pakistani law (PECA 2016 &amp; ETO 2002)
            and handles essential project inquiry details solely for engineering consultation,
            itemized quotation preparation, and material support.
          </p>
          <div>
            <h3 className="font-semibold text-slate-900">Essential Information Only</h3>
            <p className="mt-1">
              We ask only for your name, phone/WhatsApp, site location, optional email/company, and
              basin specifications—never CNIC or financial card details. Inquiries send directly
              through WhatsApp ({SITE_CONFIG.whatsappDisplay}), {SITE_CONFIG.email}, or{' '}
              {SITE_CONFIG.secondaryEmail}.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Analytics &amp; Third-Party Maps</h3>
            <p className="mt-1">
              Optional analytics and Google Maps iframes stay disabled unless you grant consent or
              explicitly click to load the map. You can update your choices anytime below.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Grievance &amp; Compliance Desk</h3>
            <p className="mt-1">
              Contact our Grievance &amp; Compliance Desk at{' '}
              <a href={SITE_CONFIG.emailHref} className="text-sky-700 underline hover:text-sky-900">
                {SITE_CONFIG.email}
              </a>{' '}
              or{' '}
              <a
                href={SITE_CONFIG.secondaryEmailHref}
                className="text-sky-700 underline hover:text-sky-900"
              >
                {SITE_CONFIG.secondaryEmail}
              </a>
              , phone +92 300 4864923, or {SITE_CONFIG.address}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link
              to="/privacy-policy"
              onClick={onClose}
              className="text-[#176B87] underline hover:text-[#102B3F]"
            >
              Full Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              onClick={onClose}
              className="text-[#176B87] underline hover:text-[#102B3F]"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/refund-policy"
              onClick={onClose}
              className="text-[#176B87] underline hover:text-[#102B3F]"
            >
              Refund Policy
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                requestOpenCookieSettings();
              }}
              className="inline-flex items-center gap-1 text-[#102B3F] underline hover:text-[#176B87] cursor-pointer"
            >
              <Cookie className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cookie Settings</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D33] rounded-lg hover:bg-sky-900 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
