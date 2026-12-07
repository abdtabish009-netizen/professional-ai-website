import { ComponentType, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  QrCode,
} from 'lucide-react';
import { QUICK_CONTACT_CONFIG, SITE_CONFIG } from '../data/siteConfig';
import { CANONICAL_ORIGIN } from '../data/seoRoutes';
import { EmailRecipientChoice, resolveEmailRecipients } from '../utils/requestLinks';

type QrChannel = 'whatsapp' | 'email';

interface QrSvgProps {
  value: string;
  size?: number;
  level?: 'L' | 'M' | 'Q' | 'H';
  marginSize?: number;
  bgColor?: string;
  fgColor?: string;
  title?: string;
}

export interface ContactQrFormDraft {
  submissionMode: 'consultation' | 'product-report';
  name: string;
  company: string;
  phone: string;
  email: string;
  productOrService: string;
  quantityOrArea: string;
  location: string;
  message: string;
  emailRecipientChoice: EmailRecipientChoice;
}

interface ContactQrCardProps {
  draft: ContactQrFormDraft;
}

const MAX_QR_BODY_CHARS = 320;
const QR_DISPLAY_SIZE = 208;

function truncateForQr(text: string, maxLen: number): { text: string; truncated: boolean } {
  const normalized = text.trim();
  if (normalized.length <= maxLen) {
    return { text: normalized, truncated: false };
  }
  return {
    text: `${normalized.slice(0, maxLen - 3).trimEnd()}...`,
    truncated: true,
  };
}

function buildCompactDraftMessage(draft: ContactQrFormDraft): {
  subject: string;
  body: string;
  truncated: boolean;
} {
  const isReport = draft.submissionMode === 'product-report';
  const typeLabel = isReport ? 'Product Order / Report' : 'Project Consultation';
  const locSuffix = draft.location.trim() ? ` (${draft.location.trim()})` : '';
  const subject = `${typeLabel}: ${draft.productOrService}${locSuffix}`;

  const rawLines = [
    'Hello ENVIRO ENGINEERS,',
    `Type: ${typeLabel}`,
    draft.name.trim() ? `Name: ${draft.name.trim()}` : null,
    draft.company.trim() ? `Company: ${draft.company.trim()}` : null,
    draft.phone.trim() ? `Phone: ${draft.phone.trim()}` : null,
    draft.email.trim() ? `Email: ${draft.email.trim()}` : null,
    `Item: ${draft.productOrService}`,
    isReport && draft.quantityOrArea.trim() ? `Area/Qty: ${draft.quantityOrArea.trim()}` : null,
    draft.location.trim() ? `Location: ${draft.location.trim()}` : null,
    draft.message.trim() ? `Details: ${draft.message.trim()}` : null,
  ].filter((line): line is string => line !== null);

  const { text, truncated } = truncateForQr(rawLines.join('\n'), MAX_QR_BODY_CHARS);
  return { subject, body: text, truncated };
}

export function ContactQrCard({ draft }: ContactQrCardProps) {
  const [channel, setChannel] = useState<QrChannel>('whatsapp');
  const [includeFormDraft, setIncludeFormDraft] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [QrSvgComponent, setQrSvgComponent] = useState<ComponentType<QrSvgProps> | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const whatsappTabRef = useRef<HTMLButtonElement | null>(null);
  const emailTabRef = useRef<HTMLButtonElement | null>(null);

  // Lazy-load the local QR generator only when the user scrolls near the Contact section
  useEffect(() => {
    if (QrSvgComponent || typeof window === 'undefined') return;

    let cancelled = false;
    const loadQr = () => {
      import('qrcode.react')
        .then((mod) => {
          if (!cancelled) {
            setQrSvgComponent(() => mod.QRCodeSVG as ComponentType<QrSvgProps>);
          }
        })
        .catch(() => {
          // Plain-text fallback links remain fully usable if chunk loading fails offline
        });
    };

    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      loadQr();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadQr();
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [QrSvgComponent]);

  const hasFormInput = Boolean(
    draft.name.trim() ||
      draft.phone.trim() ||
      draft.location.trim() ||
      draft.message.trim() ||
      draft.company.trim() ||
      draft.quantityOrArea.trim()
  );

  const { qrValue, isTruncated, fallbackText, fallbackHref, actionLabel, filename, qrTitle } =
    useMemo(() => {
      const useDraft = hasFormInput && includeFormDraft;

      if (channel === 'whatsapp') {
        if (!useDraft) {
          return {
            qrValue: QUICK_CONTACT_CONFIG.whatsappUrl,
            isTruncated: false,
            fallbackText: QUICK_CONTACT_CONFIG.whatsappDisplay,
            fallbackHref: SITE_CONFIG.phones[0].href,
            actionLabel: 'Open WhatsApp',
            filename: 'enviro-engineers-whatsapp-qr.png',
            qrTitle: 'Scan to WhatsApp ENVIRO ENGINEERS (+92 300 4864923)',
          };
        }

        const draftData = buildCompactDraftMessage(draft);
        return {
          qrValue: `https://wa.me/${QUICK_CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(
            draftData.body
          )}`,
          isTruncated: draftData.truncated,
          fallbackText: QUICK_CONTACT_CONFIG.whatsappDisplay,
          fallbackHref: SITE_CONFIG.phones[0].href,
          actionLabel: 'Open WhatsApp',
          filename: 'enviro-engineers-whatsapp-qr.png',
          qrTitle: 'Scan to WhatsApp ENVIRO ENGINEERS with form details',
        };
      }

      if (!useDraft) {
        return {
          qrValue: QUICK_CONTACT_CONFIG.mailtoUrl,
          isTruncated: false,
          fallbackText: `${QUICK_CONTACT_CONFIG.emailTo} (CC: ${QUICK_CONTACT_CONFIG.emailCc})`,
          fallbackHref: QUICK_CONTACT_CONFIG.mailtoUrl,
          actionLabel: 'Send Email',
          filename: 'enviro-engineers-email-qr.png',
          qrTitle: `Scan to Email ${QUICK_CONTACT_CONFIG.emailTo}`,
        };
      }

      const draftData = buildCompactDraftMessage(draft);
      const recipients = resolveEmailRecipients(draft.emailRecipientChoice);
      const customMailto = `mailto:${recipients}?subject=${encodeURIComponent(
        draftData.subject
      )}&body=${encodeURIComponent(draftData.body)}`;
      return {
        qrValue: customMailto,
        isTruncated: draftData.truncated,
        fallbackText: `${QUICK_CONTACT_CONFIG.emailTo} (CC: ${QUICK_CONTACT_CONFIG.emailCc})`,
        fallbackHref: customMailto,
        actionLabel: 'Send Email',
        filename: 'enviro-engineers-email-qr.png',
        qrTitle: `Scan to Email ENVIRO ENGINEERS with form details`,
      };
    }, [channel, draft, hasFormInput, includeFormDraft]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next: QrChannel = channel === 'whatsapp' ? 'email' : 'whatsapp';
      setChannel(next);
      (next === 'whatsapp' ? whatsappTabRef : emailTabRef).current?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setChannel('whatsapp');
      whatsappTabRef.current?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      setChannel('email');
      emailTabRef.current?.focus();
    }
  };

  const handleDownloadQr = () => {
    if (typeof document === 'undefined') return;
    const svgEl = svgContainerRef.current?.querySelector('svg');
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);

    const triggerDownload = (href: string, downloadName: string) => {
      const link = document.createElement('a');
      link.href = href;
      link.download = downloadName;
      link.className = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2000);
    };

    const img = new Image();
    img.onload = () => {
      // High-DPI printable PNG (720x840) suitable for brochures and visiting cards
      const width = 720;
      const height = 840;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        triggerDownload(blobUrl, filename.replace(/\.png$/, '.svg'));
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        return;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, width - 40, height - 40);

      const qrSize = 576;
      const qrOffset = (width - qrSize) / 2;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, qrOffset, 56, qrSize, qrSize);

      ctx.fillStyle = '#102B3F';
      ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ENVIRO ENGINEERS', width / 2, 692);

      ctx.fillStyle = channel === 'whatsapp' ? '#236B50' : '#176B87';
      ctx.font = '600 19px system-ui, -apple-system, sans-serif';
      const subtitle =
        channel === 'whatsapp'
          ? `Scan to WhatsApp: ${QUICK_CONTACT_CONFIG.whatsappDisplay}`
          : `Scan to Email: ${QUICK_CONTACT_CONFIG.emailTo}`;
      ctx.fillText(subtitle, width / 2, 734);

      ctx.fillStyle = '#475569';
      ctx.font = '500 15px system-ui, -apple-system, sans-serif';
      const hostLabel = CANONICAL_ORIGIN.replace(/^https?:\/\//, '');
      ctx.fillText(`${hostLabel} · Model Town Link Road, Lahore`, width / 2, 774);

      const pngUrl = canvas.toDataURL('image/png');
      triggerDownload(pngUrl, filename);
      URL.revokeObjectURL(blobUrl);
    };

    img.onerror = () => {
      triggerDownload(blobUrl, filename.replace(/\.png$/, '.svg'));
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    };

    img.src = blobUrl;
  };

  const panelId = channel === 'whatsapp' ? 'qr-panel-whatsapp' : 'qr-panel-email';
  const activeTabId = channel === 'whatsapp' ? 'qr-tab-whatsapp' : 'qr-tab-email';

  return (
    <div
      ref={cardRef}
      className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5"
    >
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#176B87] uppercase">
          <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quick Contact</span>
        </p>
        <h3 className="mt-1 font-display text-lg font-bold text-[#102B3F]">
          {channel === 'whatsapp' ? 'Scan to WhatsApp' : 'Scan to Email'}
        </h3>
        <p className="mt-1 text-xs text-[#475569] leading-relaxed">
          Open your phone camera and point it at the code.
        </p>
      </div>

      {/* Keyboard-Accessible Tabs */}
      <div
        className="grid grid-cols-2 p-1 rounded-lg bg-[#F4F7F8] border border-slate-200 gap-1"
        role="tablist"
        aria-label="Quick contact QR code options"
      >
        <button
          ref={whatsappTabRef}
          id="qr-tab-whatsapp"
          type="button"
          role="tab"
          tabIndex={channel === 'whatsapp' ? 0 : -1}
          aria-selected={channel === 'whatsapp'}
          aria-controls="qr-panel-whatsapp"
          onClick={() => setChannel('whatsapp')}
          onKeyDown={handleTabKeyDown}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
            channel === 'whatsapp'
              ? 'bg-[#236B50] text-white'
              : 'text-[#475569] hover:text-[#102B3F]'
          }`}
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Scan to WhatsApp</span>
        </button>
        <button
          ref={emailTabRef}
          id="qr-tab-email"
          type="button"
          role="tab"
          tabIndex={channel === 'email' ? 0 : -1}
          aria-selected={channel === 'email'}
          aria-controls="qr-panel-email"
          onClick={() => setChannel('email')}
          onKeyDown={handleTabKeyDown}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
            channel === 'email'
              ? 'bg-[#176B87] text-white'
              : 'text-[#475569] hover:text-[#102B3F]'
          }`}
        >
          <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Scan to Email</span>
        </button>
      </div>

      {/* Active QR Code Panel */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="flex flex-col items-center text-center gap-4 p-5 rounded-xl bg-[#F4F7F8] border border-slate-200"
      >
        <div
          ref={svgContainerRef}
          role="img"
          aria-label={qrTitle}
          className="inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 shadow-2xs p-2"
        >
          {QrSvgComponent ? (
            <QrSvgComponent
              value={qrValue}
              size={QR_DISPLAY_SIZE}
              level="M"
              marginSize={4}
              bgColor="#FFFFFF"
              fgColor="#102B3F"
              title={qrTitle}
            />
          ) : (
            <div className="w-[208px] h-[208px] flex flex-col items-center justify-center gap-2 text-xs text-[#475569]">
              <QrCode className="w-8 h-8 text-[#102B3F]/40" aria-hidden="true" />
              <span>Preparing QR code...</span>
            </div>
          )}
        </div>

        <div className="space-y-1 max-w-full">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
            {channel === 'whatsapp' ? 'WhatsApp Business Number' : 'Direct Email Addresses'}
          </p>
          <a
            href={fallbackHref}
            className="inline-block font-mono-tech text-xs sm:text-sm font-semibold text-[#102B3F] hover:text-[#176B87] underline underline-offset-4 break-all"
          >
            {fallbackText}
          </a>
          <p className="pt-1 text-xs text-[#475569] leading-relaxed">
            {channel === 'whatsapp'
              ? 'Opens WhatsApp with a ready-to-send inquiry message.'
              : 'Opens your default email app with subject and inquiry template ready.'}
          </p>
          {isTruncated && (
            <p className="text-[11px] text-[#176B87]">
              Long form notes shortened inside QR for fast camera scanning.
            </p>
          )}
        </div>
      </div>

      {/* Optional toggle when customer has typed form details */}
      {hasFormInput && (
        <label className="flex items-center gap-2.5 min-h-[44px] text-xs text-[#102B3F] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeFormDraft}
            onChange={(e) => setIncludeFormDraft(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#176B87] focus:ring-[#176B87]"
          />
          <span>Include my typed form details inside this QR code</span>
        </label>
      )}

      {/* Tappable Mobile Fallback & Print Download Buttons (>= 44px touch targets) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={qrValue}
          target={channel === 'whatsapp' ? '_blank' : undefined}
          rel={channel === 'whatsapp' ? 'noopener noreferrer' : undefined}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
            channel === 'whatsapp'
              ? 'bg-[#236B50] hover:bg-[#1b543f]'
              : 'bg-[#176B87] hover:bg-[#102B3F]'
          }`}
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{actionLabel}</span>
        </a>
        <button
          type="button"
          onClick={handleDownloadQr}
          disabled={!QrSvgComponent}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-[#F4F7F8] disabled:opacity-50 text-[#102B3F] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
        >
          {downloaded ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#236B50] shrink-0" aria-hidden="true" />
              <span>QR Saved</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Download QR as PNG</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
