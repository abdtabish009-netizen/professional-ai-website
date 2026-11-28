import { MessageCircle, Phone } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

export function WhatsAppFloating() {
  return (
    <aside
      aria-label="Pinned direct contact numbers and WhatsApp"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex flex-col items-end gap-1.5 sm:gap-2">
        {/* Pinned Reference Phone Numbers Bar */}
        <div className="flex items-center gap-2 sm:gap-2.5 rounded-full bg-[#102B3F]/95 backdrop-blur-md border border-white/15 text-white shadow-lg shadow-[#102B3F]/30 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1 text-[#7DD3FC] font-semibold">
            <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Call:</span>
          </span>
          <a
            href={SITE_CONFIG.phones[0].href}
            aria-label={`Call ${SITE_CONFIG.phones[0].display}`}
            className="font-mono-tech font-semibold text-white hover:text-[#7DD3FC] transition-colors whitespace-nowrap"
          >
            {SITE_CONFIG.phones[0].display}
          </a>
          <span className="text-slate-500" aria-hidden="true">
            |
          </span>
          <a
            href={SITE_CONFIG.phones[1].href}
            aria-label={`Call ${SITE_CONFIG.phones[1].display}`}
            className="font-mono-tech font-semibold text-white hover:text-[#7DD3FC] transition-colors whitespace-nowrap"
          >
            {SITE_CONFIG.phones[1].display}
          </a>
        </div>

        {/* Pinned WhatsApp Button with Explicit Number & Label */}
        <a
          href={SITE_CONFIG.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ENVIRO ENGINEERS at ${SITE_CONFIG.whatsappDisplay}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#236B50] hover:bg-[#1b543f] text-white shadow-lg shadow-[#102B3F]/30 border border-white/15 px-3.5 py-2 sm:px-4 sm:py-2.5 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#138A8A]"
        >
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-wide whitespace-nowrap">
            WhatsApp · <span className="font-mono-tech">{SITE_CONFIG.whatsappDisplay}</span>
          </span>
        </a>
      </div>
    </aside>
  );
}
