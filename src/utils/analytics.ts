import {
  CONSENT_UPDATED_EVENT,
  ConsentPreferences,
  hasAnalyticsConsent,
} from './consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __eeAnalyticsInitialized?: boolean;
    [key: string]: unknown;
  }
}

const GA_MEASUREMENT_ID = (
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_GA_MEASUREMENT_ID || ''
).trim();
const IS_VALID_GA_ID = /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID);

export function isAnalyticsConfigured(): boolean {
  return IS_VALID_GA_ID;
}

function setGaDisableFlag(disabled: boolean): void {
  if (typeof window === 'undefined' || !IS_VALID_GA_ID) return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = disabled;
}

function bootstrapGoogleAnalytics(): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    !IS_VALID_GA_ID ||
    !hasAnalyticsConsent()
  ) {
    return;
  }

  setGaDisableFlag(false);

  if (!window.__eeAnalyticsInitialized) {
    window.__eeAnalyticsInitialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      anonymize_ip: true,
    });

    if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
      document.head.appendChild(script);
    }
  }
}

export function initAnalytics(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  if (hasAnalyticsConsent()) {
    bootstrapGoogleAnalytics();
  } else {
    setGaDisableFlag(true);
  }

  const handleConsentChange = (event: Event) => {
    const detail = (event as CustomEvent<ConsentPreferences>).detail;
    if (detail?.analytics) {
      bootstrapGoogleAnalytics();
      trackPageView(`${window.location.pathname}${window.location.hash}`);
    } else {
      setGaDisableFlag(true);
    }
  };

  // Delegated click listener for WhatsApp, Phone, and Email conversions across all pages
  const handleDelegatedClick = (event: MouseEvent) => {
    if (!hasAnalyticsConsent()) return;
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute('href') || '';
    const pagePath = window.location.pathname;
    const label = (anchor.textContent || anchor.getAttribute('aria-label') || '').trim().slice(0, 80);

    if (href.includes('wa.me/')) {
      trackEvent('whatsapp_click', {
        event_category: 'conversion',
        event_label: label || 'WhatsApp',
        page_path: pagePath,
      });
    } else if (href.startsWith('tel:')) {
      trackEvent('phone_click', {
        event_category: 'conversion',
        event_label: href.replace('tel:', ''),
        page_path: pagePath,
      });
    } else if (
      href.startsWith('mailto:') ||
      href.includes('compose.mail.yahoo.com') ||
      href.includes('mail.google.com/mail/')
    ) {
      trackEvent('email_click', {
        event_category: 'conversion',
        event_label: label || 'Email',
        page_path: pagePath,
      });
    }
  };

  window.addEventListener(CONSENT_UPDATED_EVENT, handleConsentChange);
  document.addEventListener('click', handleDelegatedClick, { passive: true });
  return () => {
    window.removeEventListener(CONSENT_UPDATED_EVENT, handleConsentChange);
    document.removeEventListener('click', handleDelegatedClick);
  };
}

export function trackEvent(eventName: string, params: Record<string, unknown> = {}): void {
  if (
    typeof window === 'undefined' ||
    typeof window.gtag !== 'function' ||
    !IS_VALID_GA_ID ||
    !hasAnalyticsConsent()
  ) {
    return;
  }
  window.gtag('event', eventName, params);
}

export function trackPageView(path: string, title?: string): void {
  trackEvent('page_view', {
    page_path: path,
    page_title: title || (typeof document !== 'undefined' ? document.title : ''),
  });
}

export function trackProductView(productName: string, source: 'card_modal' | 'landing_page'): void {
  trackEvent('product_view', {
    product_name: productName,
    view_source: source,
  });
}

export function trackServiceView(serviceName: string, source: 'card_modal' | 'landing_page'): void {
  trackEvent('service_view', {
    service_name: serviceName,
    view_source: source,
  });
}

export function trackQuoteRequest(topic: string): void {
  trackEvent('quote_request_click', {
    topic,
    page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
  });
}

export function trackFormSubmission(
  formType: 'consultation' | 'product-report',
  topicOrProduct: string,
  referenceId: string
): void {
  trackEvent('form_submission', {
    form_type: formType,
    item_name: topicOrProduct,
    reference_id: referenceId,
  });
}
