import { Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../data/siteConfig';

interface SectionContactStripProps {
  topic: string;
  onInquireTopic: (topic: string) => void;
  variant?: 'light' | 'dark';
}

export function SectionContactStrip({
  topic,
  onInquireTopic,
  variant = 'light',
}: SectionContactStripProps) {
  const isDark = variant === 'dark';
  const subject = `Project Inquiry: ${topic}`;
  const body = `Hello ENVIRO ENGINEERS,\n\nI would like engineering details and pricing regarding ${topic}.\n\nProject City / Village:\nRequired Size / Notes:\nContact Number:`;
  const yahooUrl = buildYahooComposeUrl(subject, body);
  const gmailUrl = buildGmailComposeUrl(subject, body);

  return (
    <div
      className={`mt-12 rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
        isDark
          ? 'bg-[#0B1E2E]/90 border-white/15 text-white'
          : 'bg-white border-slate-200 text-[#102B3F] shadow-xs'
      }`}
    >
      <div className="space-y-1">
        <p
          className={`text-[11px] font-semibold uppercase tracking-wider ${
            isDark ? 'text-[#7DD3FC]' : 'text-[#176B87]'
          }`}
        >
          Direct Engineering Contact · {topic}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
          <a
            href={SITE_CONFIG.phones[0].href}
            className={`inline-flex items-center gap-1.5 font-mono-tech font-semibold transition-colors ${
              isDark ? 'text-white hover:text-[#7DD3FC]' : 'text-[#102B3F] hover:text-[#176B87]'
            }`}
          >
            <Phone className="w-3.5 h-3.5 text-[#138A8A]" aria-hidden="true" />
            <span>{SITE_CONFIG.phones[0].display}</span>
          </a>
          <span className={isDark ? 'text-slate-500' : 'text-slate-300'} aria-hidden="true">
            |
          </span>
          <a
            href={SITE_CONFIG.phones[1].href}
            className={`inline-flex items-center gap-1.5 font-mono-tech font-semibold transition-colors ${
              isDark ? 'text-white hover:text-[#7DD3FC]' : 'text-[#102B3F] hover:text-[#176B87]'
            }`}
          >
            <span>{SITE_CONFIG.phones[1].display}</span>
          </a>
          <span className={isDark ? 'text-slate-500' : 'text-slate-300'} aria-hidden="true">
            ·
          </span>
          <a
            href={yahooUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
              isDark ? 'text-[#7DD3FC] hover:text-white' : 'text-[#176B87] hover:text-[#102B3F]'
            }`}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{SITE_CONFIG.email}</span>
          </a>
          <span className={isDark ? 'text-slate-500' : 'text-slate-300'} aria-hidden="true">
            ·
          </span>
          <a
            href={gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
              isDark ? 'text-[#7DD3FC] hover:text-white' : 'text-[#176B87] hover:text-[#102B3F]'
            }`}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{SITE_CONFIG.secondaryEmail}</span>
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <a
          href={`https://wa.me/923004864923?text=${encodeURIComponent(
            `Hello ENVIRO ENGINEERS, I want information regarding ${topic}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
        </a>
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            onInquireTopic(topic);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isDark
              ? 'bg-[#176B87] hover:bg-[#138A8A] text-white'
              : 'bg-[#102B3F] hover:bg-[#176B87] text-white'
          }`}
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Submit Inquiry</span>
        </a>
      </div>
    </div>
  );
}
