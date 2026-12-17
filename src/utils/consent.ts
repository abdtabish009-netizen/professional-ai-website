export interface ConsentPreferences {
  essential: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'ee_cookie_consent_v1';
export const CONSENT_UPDATED_EVENT = 'ee:consent-updated';
export const OPEN_COOKIE_SETTINGS_EVENT = 'ee:open-cookie-settings';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getConsentPreferences(): ConsentPreferences | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.functional !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      analytics: parsed.analytics,
      functional: parsed.functional,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveConsentPreferences(choices: {
  analytics: boolean;
  functional: boolean;
}): ConsentPreferences {
  const next: ConsentPreferences = {
    essential: true,
    analytics: Boolean(choices.analytics),
    functional: Boolean(choices.functional),
    updatedAt: new Date().toISOString(),
  };

  if (isBrowser()) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore private browsing storage quota restrictions
    }
    window.dispatchEvent(new CustomEvent<ConsentPreferences>(CONSENT_UPDATED_EVENT, { detail: next }));
  }

  return next;
}

export function hasAnalyticsConsent(): boolean {
  return Boolean(getConsentPreferences()?.analytics);
}

export function hasFunctionalConsent(): boolean {
  return Boolean(getConsentPreferences()?.functional);
}

export function requestOpenCookieSettings(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
