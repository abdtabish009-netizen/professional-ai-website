import { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
        className="w-full max-w-2xl rounded-xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto"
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
            ENVIRO ENGINEERS respects your privacy and handles project inquiry details solely for
            engineering consultation, material guidance, and quotation follow-up.
          </p>
          <div>
            <h3 className="font-semibold text-slate-900">Information You Provide</h3>
            <p className="mt-1">
              When you submit an inquiry via our contact page or initiate communication over phone,
              email ({SITE_CONFIG.email} or {SITE_CONFIG.secondaryEmail}), or WhatsApp (
              {SITE_CONFIG.whatsappDisplay}), we use your name, contact details, project location,
              and technical requirements exclusively to respond to your request.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Data Sharing &amp; Storage</h3>
            <p className="mt-1">
              We do not sell, rent, or distribute client project information to third-party
              marketers. On-site inquiry forms in this web portal prepare your inquiry summary for
              direct transmission through your chosen communication channel (WhatsApp, Yahoo Mail,
              or Gmail).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Contact Regarding Privacy</h3>
            <p className="mt-1">
              For questions about your inquiry information, contact us at{' '}
              <a href={SITE_CONFIG.emailHref} className="text-sky-700 underline hover:text-sky-900">
                {SITE_CONFIG.email}
              </a>{' '}
              or{' '}
              <a
                href={SITE_CONFIG.secondaryEmailHref}
                className="text-sky-700 underline hover:text-sky-900"
              >
                {SITE_CONFIG.secondaryEmail}
              </a>{' '}
              or visit {SITE_CONFIG.address}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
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
