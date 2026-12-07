import { QUICK_CONTACT_CONFIG, SITE_CONFIG } from '../data/siteConfig';

export const WHATSAPP_BUSINESS_NUMBER = QUICK_CONTACT_CONFIG.whatsappNumber;
export const BUSINESS_YAHOO_EMAIL = QUICK_CONTACT_CONFIG.emailTo;
export const BUSINESS_GMAIL_EMAIL = QUICK_CONTACT_CONFIG.emailCc;

export type EmailRecipientChoice = 'both' | 'yahoo' | 'gmail';

export function isValidPakistaniPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  const isPakMobile = /^(?:(?:\+|00)92|0)?3\d{9}$/.test(cleaned);
  const isPakLandline = /^(?:(?:\+|00)92|0)[2-9]\d{7,9}$/.test(cleaned);
  return isPakMobile || isPakLandline;
}

export interface RequestMessageInput {
  requestType: 'Project Consultation' | 'Product Order / Report';
  subject: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  productOrService: string;
  quantity?: string;
  location: string;
  details: string;
}

export function formatRequestText(input: RequestMessageInput): string {
  const lines = [
    'Hello ENVIRO ENGINEERS,',
    '',
    `Subject: ${input.subject.trim()}`,
    `Request Type: ${input.requestType}`,
    `Customer Name: ${input.name.trim()}`,
    input.company?.trim() ? `Company / Farm: ${input.company.trim()}` : null,
    `Phone / WhatsApp: ${input.phone.trim()}`,
    input.email?.trim() ? `Email: ${input.email.trim()}` : null,
    `Product / Service: ${input.productOrService.trim()}`,
    input.quantity?.trim() ? `Quantity / Site Area: ${input.quantity.trim()}` : null,
    `Project Location: ${input.location.trim()}`,
    '',
    'Order / Request Details:',
    input.details.trim(),
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildWhatsAppRequestUrl(input: RequestMessageInput): string {
  const message = formatRequestText(input).trim();
  if (!message) {
    return SITE_CONFIG.whatsappUrl;
  }
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function resolveEmailRecipients(choice: EmailRecipientChoice): string {
  if (choice === 'yahoo') return BUSINESS_YAHOO_EMAIL;
  if (choice === 'gmail') return BUSINESS_GMAIL_EMAIL;
  return `${BUSINESS_YAHOO_EMAIL},${BUSINESS_GMAIL_EMAIL}`;
}

export function getEmailRecipientLabel(choice: EmailRecipientChoice): string {
  if (choice === 'yahoo') return BUSINESS_YAHOO_EMAIL;
  if (choice === 'gmail') return BUSINESS_GMAIL_EMAIL;
  return `${BUSINESS_YAHOO_EMAIL} & ${BUSINESS_GMAIL_EMAIL}`;
}

export function buildMailtoRequestUrl(
  input: RequestMessageInput,
  choice: EmailRecipientChoice = 'both'
): string {
  const recipients = resolveEmailRecipients(choice);
  const subject = input.subject.trim() || `${input.requestType} — ${input.productOrService}`;
  const body = formatRequestText(input);
  return `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body
  )}`;
}

export function launchExternalUri(url: string, newTab: boolean): void {
  if (typeof document === 'undefined') return;
  const anchor = document.createElement('a');
  anchor.href = url;
  if (newTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  anchor.className = 'hidden';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
