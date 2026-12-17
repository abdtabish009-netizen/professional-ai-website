import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Cookie,
  Copyright,
  FileCheck2,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCcw,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { RouteSeoHead } from '../RouteSeoHead';
import { SITE_CONFIG } from '../../data/siteConfig';
import { requestOpenCookieSettings } from '../../utils/consent';

function LegalHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  lastUpdated,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  lastUpdated: string;
}) {
  return (
    <section className="relative bg-[#102B3F] text-white pt-28 pb-14 lg:pt-32 lg:pb-16 overflow-hidden">
      <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-65" />
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-300">
          <Link to="/" className="hover:text-[#7DD3FC] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span className="text-[#7DD3FC] font-medium">{breadcrumbLabel}</span>
        </nav>

        <p className="text-xs font-semibold tracking-[0.18em] text-[#7DD3FC] uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-3xl leading-relaxed">
          {subtitle}
        </p>
        <p className="mt-4 font-mono-tech text-xs text-slate-300">
          Entity: {SITE_CONFIG.companyName} · Jurisdiction: Lahore, Punjab, Pakistan · Last Reviewed:{' '}
          {lastUpdated}
        </p>
      </div>
    </section>
  );
}

function GrievanceOfficerCard() {
  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-[#102B3F] text-white border border-white/10 space-y-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
            Grievance &amp; Compliance Officer Desk
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-white">
            Privacy, Commercial &amp; Refund Escalation Contact
          </h2>
          <p className="mt-1 text-sm text-slate-300 leading-relaxed">
            For data access/deletion requests, quotation clarity, return approvals, or formal
            grievances under Pakistani law, contact our designated Grievance &amp; Compliance Desk:
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
          <p className="text-xs text-[#7DD3FC] font-semibold uppercase tracking-wider">
            Registered Office
          </p>
          <p className="font-semibold text-white">{SITE_CONFIG.companyName}</p>
          <p className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
            <MapPin className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{SITE_CONFIG.address}</span>
          </p>
          <p className="text-xs text-slate-300 pt-1">
            <span className="text-slate-400">Desk Role:</span> Grievance &amp; Compliance Officer
            (Engineering &amp; Client Support Desk)
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <p className="text-xs text-[#7DD3FC] font-semibold uppercase tracking-wider">
            Direct Channels &amp; SLA
          </p>
          <div className="space-y-1 text-xs">
            {SITE_CONFIG.phones.map((phone) => (
              <p key={phone.display} className="flex items-center gap-2 text-slate-200 font-mono-tech">
                <Phone className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
                <a href={phone.href} className="hover:text-[#7DD3FC]">
                  {phone.display}
                </a>
              </p>
            ))}
            {SITE_CONFIG.emails.map((em) => (
              <p key={em.display} className="flex items-center gap-2 text-slate-200 break-all">
                <Mail className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
                <a href={em.href} className="hover:text-[#7DD3FC]">
                  {em.display}
                </a>
              </p>
            ))}
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
            {SITE_CONFIG.businessHoursNote}. Written acknowledgment within 2 business days; formal
            review completed within 7–14 working days.
          </p>
        </div>
      </div>
    </div>
  );
}

function LegalCrossLinks({ current }: { current: 'privacy' | 'terms' | 'refund' }) {
  const items = [
    { id: 'privacy', label: 'Privacy Policy', path: '/privacy-policy' },
    { id: 'terms', label: 'Terms & Conditions', path: '/terms-and-conditions' },
    { id: 'refund', label: 'Refund & Cancellation Policy', path: '/refund-policy' },
  ] as const;

  return (
    <div className="p-5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        {items.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            aria-current={current === item.id ? 'page' : undefined}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              current === item.id
                ? 'bg-[#102B3F] text-white border-[#102B3F]'
                : 'bg-[#F4F7F8] text-[#102B3F] border-slate-200 hover:border-[#176B87]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <Link
        to="/#contact"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] hover:text-[#102B3F]"
      >
        <span>Go to Project Inquiry Form</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
    []
  );

  return (
    <>
      <RouteSeoHead
        title="Privacy Policy & Data Protection | ENVIRO ENGINEERS Pakistan"
        description="Privacy Policy for ENVIRO ENGINEERS (Lahore, Pakistan) covering essential inquiry data minimization, cookie consent, third-party embeds, and Pakistani legal compliance."
        path="/privacy-policy"
        keywords="ENVIRO ENGINEERS Privacy Policy, Pakistan Data Privacy, PECA 2016 Compliance, Cookie Preferences"
        breadcrumbs={breadcrumbs}
      />

      <LegalHero
        eyebrow="ENVIRO ENGINEERS Legal & Privacy · Pakistan"
        title="Privacy Policy & Data Protection"
        subtitle="How ENVIRO ENGINEERS collects only essential project contact details, respects your cookie and map-embed preferences, and safeguards client communications under Pakistani law."
        breadcrumbLabel="Privacy Policy"
        lastUpdated="December 2026"
      />

      <section className="py-14 lg:py-20 bg-[#F4F7F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <LegalCrossLinks current="privacy" />

          <article className="p-6 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-8 text-sm sm:text-base text-[#516270] leading-relaxed">
            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                1. Business Identity &amp; Pakistani Legal Alignment
              </h2>
              <p>
                This website (<strong className="text-[#102B3F]">https://enviro-eng.vercel.app/</strong>) is
                operated by <strong className="text-[#102B3F]">{SITE_CONFIG.companyName}</strong>, located at{' '}
                {SITE_CONFIG.address} We align our digital communication, consent, and inquiry-handling
                practices with the applicable laws of the{' '}
                <strong className="text-[#102B3F]">Islamic Republic of Pakistan</strong>, including the{' '}
                <strong className="text-[#102B3F]">
                  Prevention of Electronic Crimes Act, 2016 (PECA)
                </strong>
                , the{' '}
                <strong className="text-[#102B3F]">Electronic Transactions Ordinance, 2002 (ETO)</strong>,
                and the data-protection and consumer fairness principles issued by Pakistan&apos;s Ministry
                of Information Technology &amp; Telecommunication (MOITT).
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                2. Strict Data Minimization (Only Essential Details)
              </h2>
              <p>
                We collect and process only the minimum information strictly necessary to understand your
                pond lining, waterproofing, or geosynthetic supply inquiry and send a tailored technical
                response or written quotation:
              </p>
              <ul className="space-y-2 pl-1">
                {[
                  'Contact basics: Your name, phone / WhatsApp number, and optional company/farm name or email address.',
                  'Project location: Your city, tehsil, village, or project district for freight and site-crew feasibility.',
                  'Engineering scope: Pond, canal, tank, or lagoon dimensions, soil type, and product preferences.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#138A8A] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs sm:text-sm text-[#102B3F]">
                <strong>What we never ask for on this website:</strong> ENVIRO ENGINEERS never collects
                CNIC numbers, bank account PINs, credit/debit card numbers, dates of birth, or
                unrelated personal background information through web forms.
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                3. Explicit Form Consent &amp; How Inquiries Are Transmitted
              </h2>
              <p>
                Every public consultation and product-request form on our website includes an unchecked,
                mandatory consent box so you explicitly confirm your request before transmission. Form
                drafts are formatted locally in your browser so you can review the exact message and send
                it directly via your chosen channel (WhatsApp{' '}
                <strong className="text-[#102B3F]">{SITE_CONFIG.whatsappDisplay}</strong>, Yahoo Mail,
                Gmail, or your email client).
              </p>
              <p>
                We do not sell, rent, lease, or distribute client contact information to third-party
                advertisers, telemarketers, or lead brokers.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                4. Cookies, Local Storage &amp; Third-Party Services (Opt-In Controls)
              </h2>
              <p>
                Non-essential tracking scripts and external embeds do not load automatically without your
                consent:
              </p>
              <ul className="space-y-2 pl-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#176B87] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#102B3F]">Essential Storage:</strong> Saves your cookie
                    consent selection locally in your browser (<code className="font-mono-tech text-xs">ee_cookie_consent_v1</code>)
                    so your choice is remembered across page visits.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#176B87] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#102B3F]">Optional Usage Analytics (Google Analytics):</strong>{' '}
                    Disabled by default. Only loads if you choose &ldquo;Accept All&rdquo; or enable
                    analytics in Cookie Preferences.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#176B87] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#102B3F]">Interactive Map Embeds (Google Maps):</strong>{' '}
                    Our Lahore office map remains a static local card with zero external iframe tracking
                    until you enable functional embeds or explicitly click &ldquo;Load Interactive Map&rdquo;.
                  </span>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={requestOpenCookieSettings}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Cookie className="w-4 h-4" aria-hidden="true" />
                  <span>Manage Cookie Preferences</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                5. Data Retention &amp; Your Rights
              </h2>
              <p>
                Inquiry emails and WhatsApp project records received by ENVIRO ENGINEERS are retained
                only for as long as reasonably required to provide engineering support, maintain active
                quotations or warranty records, or meet Pakistani tax and commercial record-keeping duties.
                You may request access to, correction of, or deletion of your inquiry details anytime by
                contacting our Grievance &amp; Compliance Officer Desk below.
              </p>
            </div>
          </article>

          <GrievanceOfficerCard />
        </div>
      </section>
    </>
  );
}

export function TermsConditionsPage() {
  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms-and-conditions' },
    ],
    []
  );

  return (
    <>
      <RouteSeoHead
        title="Terms & Conditions | ENVIRO ENGINEERS Pakistan"
        description="Terms & Conditions governing website use, itemized pricing transparency (no hidden charges), engineering specifications, intellectual property, and Pakistani governing law for ENVIRO ENGINEERS."
        path="/terms-and-conditions"
        keywords="ENVIRO ENGINEERS Terms and Conditions, Contract Act 1872 Pakistan, Sale of Goods Act 1930, No Hidden Charges"
        breadcrumbs={breadcrumbs}
      />

      <LegalHero
        eyebrow="Commercial & Legal Terms · Islamic Republic of Pakistan"
        title="Terms & Conditions"
        subtitle="Transparent commercial terms, engineering scope clarity, intellectual property rights, and governing law for ENVIRO ENGINEERS supply and installation engagements across Pakistan."
        breadcrumbLabel="Terms & Conditions"
        lastUpdated="December 2026"
      />

      <section className="py-14 lg:py-20 bg-[#F4F7F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <LegalCrossLinks current="terms" />

          <article className="p-6 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-8 text-sm sm:text-base text-[#516270] leading-relaxed">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#176B87]">
                <Scale className="w-5 h-5" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                  1. Acceptance &amp; Governing Law of Pakistan
                </h2>
              </div>
              <p>
                By accessing <strong className="text-[#102B3F]">https://enviro-eng.vercel.app/</strong> or
                submitting an engineering or material inquiry to{' '}
                <strong className="text-[#102B3F]">{SITE_CONFIG.companyName}</strong>, you agree to these
                Terms &amp; Conditions. All quotations, supply deliveries, and field installation
                agreements are governed strictly by the laws of the{' '}
                <strong className="text-[#102B3F]">Islamic Republic of Pakistan</strong>—including the{' '}
                <strong className="text-[#102B3F]">Contract Act, 1872</strong>, the{' '}
                <strong className="text-[#102B3F]">Sale of Goods Act, 1930</strong>, the{' '}
                <strong className="text-[#102B3F]">Electronic Transactions Ordinance, 2002</strong>, and
                applicable provisions of the{' '}
                <strong className="text-[#102B3F]">Punjab Consumer Protection Act, 2005</strong>. Any
                dispute not resolved amicably shall be subject to the exclusive jurisdiction of courts in{' '}
                <strong className="text-[#102B3F]">Lahore, Punjab, Pakistan</strong>.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#176B87]">
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                  2. No Hidden Charges &amp; Written Itemized Quotations
                </h2>
              </div>
              <p>
                ENVIRO ENGINEERS does not charge hidden platform fees, unexpected handling surcharges, or
                undisclosed add-on costs. Every commercial order or installation booking is confirmed
                only after issuing a clear, written itemized quotation specifying:
              </p>
              <ul className="space-y-2 pl-1">
                {[
                  'Exact polymer type (HDPE, LLDPE, PVC, geotextile, or Poly Lock), thickness grade, and roll area.',
                  'Separate line items for material-only supply vs. hot-wedge thermal installation and QA testing.',
                  'City-specific nationwide freight charges and on-site unloading arrangements agreed upfront.',
                  'Applicable statutory Pakistani taxes, advance deposit terms, and delivery timelines.',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#236B50] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                3. Engineering Guides &amp; Specification Scope
              </h2>
              <p>
                Technical articles, illustrative system diagrams, and project visuals on this website are
                provided as engineering guidance. Final liner thickness, geotextile GSM weight, and
                anchoring details depend on site soil mechanics, liquid chemistry, hydrostatic depth, and
                thermal exposure confirmed directly with our Lahore engineering desk prior to ordering.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                4. Client Site Readiness &amp; Warranty Exclusions
              </h2>
              <p>
                Where turnkey geomembrane installation is contracted, the client or civil contractor is
                responsible for providing dry, compacted, stone-free subgrades, excavated crest anchor
                trenches, cleared access roads, and unobstructed site power/clearance as agreed in the
                work schedule. Material or workmanship commitments do not cover punctures from angular rocks
                left beneath the liner, livestock hooves or heavy machinery driving on bare membranes,
                unauthorized adhesive patches, or natural force majeure events.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#176B87]">
                <Copyright className="w-5 h-5" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                  5. Intellectual Property &amp; Image Copyright
                </h2>
              </div>
              <p>
                All original engineering text, bilingual English/Urdu technical guides, HTML/SVG schematics,
                logo marks, and website photography/field video assets hosted on{' '}
                <strong className="text-[#102B3F]">enviro-eng.vercel.app</strong> are owned by or properly
                licensed to <strong className="text-[#102B3F]">{SITE_CONFIG.companyName}</strong>. Copying,
                scraping, or republishing our technical sheets, branding, or media to misrepresent product
                origin is strictly prohibited.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
              <span>
                Also review our{' '}
                <Link to="/refund-policy" className="text-[#176B87] font-semibold underline">
                  Refund &amp; Cancellation Policy
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" className="text-[#176B87] font-semibold underline">
                  Privacy Policy
                </Link>
                .
              </span>
              <a
                href={SITE_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#236B50] hover:underline"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </article>

          <GrievanceOfficerCard />
        </div>
      </section>
    </>
  );
}

export function RefundCancellationPage() {
  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Refund & Cancellation Policy', path: '/refund-policy' },
    ],
    []
  );

  return (
    <>
      <RouteSeoHead
        title="Refund & Cancellation Policy | ENVIRO ENGINEERS Pakistan"
        description="Transparent Refund, Return & Cancellation Policy for HDPE/LLDPE/PVC geomembrane rolls, custom-cut liners, defective delivery claims, and field installation in Pakistan."
        path="/refund-policy"
        keywords="ENVIRO ENGINEERS Refund Policy, Geomembrane Cancellation Pakistan, Return Policy Lahore, No Hidden Deductions"
        breadcrumbs={breadcrumbs}
      />

      <LegalHero
        eyebrow="Transparent Order Protection · Pakistan"
        title="Refund & Cancellation Policy"
        subtitle="Clear rules for cancelling standard roll bookings, reporting damaged or non-conforming deliveries, handling custom-cut panels, and issuing verified PKR refunds with zero hidden deductions."
        breadcrumbLabel="Refund Policy"
        lastUpdated="December 2026"
      />

      <section className="py-14 lg:py-20 bg-[#F4F7F8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <LegalCrossLinks current="refund" />

          <article className="p-6 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-8 text-sm sm:text-base text-[#516270] leading-relaxed">
            <div className="p-4 sm:p-5 rounded-xl bg-[#F4F7F8] border border-slate-200 flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-[#102B3F]">
                <strong>Upfront Written Confirmation Only:</strong> This website never processes blind
                online card charges. All purchases proceed through a verified written quotation or
                proforma agreement under Pakistan&apos;s{' '}
                <strong>Sale of Goods Act, 1930</strong> and <strong>Contract Act, 1872</strong>, with
                freight and tax terms disclosed beforehand.
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                1. Pre-Dispatch Order Cancellation (Full Advance Refund)
              </h2>
              <p>
                Orders for standard uncut factory rolls may be cancelled prior to warehouse dispatch from
                Lahore by notifying us via phone, WhatsApp ({SITE_CONFIG.whatsappDisplay}), or email (
                {SITE_CONFIG.email}). Approved pre-dispatch cancellations receive a{' '}
                <strong className="text-[#102B3F]">full refund of advance payments</strong> with zero
                hidden cancellation penalties.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                2. 7-Day Unopened Standard Roll Return Policy
              </h2>
              <p>
                Unused, uncut, and clean standard rolls in their original factory wrapping may be
                returned within <strong className="text-[#102B3F]">7 calendar days</strong> of delivery
                after prior return coordination with our Lahore office. For voluntary client-initiated
                returns of undamaged standard stock, only actual third-party outward and return transport
                freight charges (shown transparently on carrier receipts) are adjusted.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                3. Custom-Cut Panels, Non-Standard Cuts &amp; Poly Lock Lengths
              </h2>
              <p>
                Geomembrane sheets custom-cut to client basin measurements, factory-prefabricated welded
                panels, or custom-cut geotextile/Poly Lock lengths cannot be cancelled or returned for
                change-of-mind once cutting or fabrication starts—unless the delivered goods are defective,
                incorrectly supplied, or non-conforming to the signed quotation.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                4. Defective, Damaged, or Wrong-Spec Delivery Claims (48-Hour Notice)
              </h2>
              <p>
                Please inspect roll specification tags, thickness grade, quantity, and outer packaging at
                delivery <strong className="text-[#102B3F]">before unrolling, cutting, or welding</strong>.
                If any material arrives damaged in transit, short in count, or different from the agreed
                written specification:
              </p>
              <ul className="space-y-2 pl-1">
                {[
                  'Notify ENVIRO ENGINEERS within 48 hours of delivery with clear photographs and your transport bilty/waybill.',
                  'Do not cut or thermally weld disputed rolls until our engineering desk reviews the claim.',
                  'Verified non-conforming or transit-damaged rolls will be replaced or refunded in full, with zero return freight charged to the buyer.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#236B50] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                5. Field Installation Mobilization &amp; Weather Rescheduling
              </h2>
              <p>
                Thermal hot-wedge and extrusion welding require dry overlap surfaces. Rain, mud, or high
                wind pauses during field execution are rescheduled cooperatively with the client at{' '}
                <strong className="text-[#102B3F]">no rescheduling fee</strong>. If a client cancels a
                confirmed installation booking prior to team travel, advance installation deposits are
                refunded minus only actual receipted third-party mobilization expenses already incurred.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#176B87]">
                <RefreshCcw className="w-5 h-5" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102B3F]">
                  6. Refund Method &amp; Processing Timeline (7–14 Working Days)
                </h2>
              </div>
              <p>
                Approved refunds are remitted via traceable{' '}
                <strong className="text-[#102B3F]">Pakistani Rupee (PKR) Bank Transfer / IBFT</strong>{' '}
                or cross-cheque to the originating payer account within{' '}
                <strong className="text-[#102B3F]">7 to 14 working days</strong> after cancellation
                approval or returned-stock inspection, with zero undisclosed administrative deductions.
              </p>
            </div>
          </article>

          <GrievanceOfficerCard />
        </div>
      </section>
    </>
  );
}
