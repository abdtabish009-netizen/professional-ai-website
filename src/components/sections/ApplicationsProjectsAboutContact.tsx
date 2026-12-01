import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Droplets,
  FileText,
  Info,
  Layers,
  Leaf,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Target,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { SectionContactStrip } from '../SectionContactStrip';
import {
  APPLICATIONS_DATA,
  IllustrativeProject,
  ILLUSTRATIVE_PROJECTS,
  PRODUCTS_DATA,
} from '../../data/engineeringData';
import { MEDIA_REGISTRY, SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../../data/siteConfig';
import { trackFormSubmission } from '../../utils/analytics';

const PROJECT_CATEGORIES = [
  'All',
  'Water Reservoirs',
  'Geomembrane Lining',
  'Wastewater Containment',
  'Industrial Containment',
  'Water Conservation',
  'Waterproofing',
] as const;

const PROJECT_FORM_CATEGORIES = [
  'Water Reservoir Lining',
  'Fresh Water Storage',
  'Water Conservation & Canals',
  'Wastewater Containment',
  'Industrial Containment',
  'Waterproofing Solutions',
  'HDPE / LLDPE / PVC Geomembrane Supply',
  'Geotextile & Poly Lock Systems',
  'Geomembrane Installation & Welding',
];

const WHY_ITEMS = [
  {
    number: '01',
    title: 'Engineering-Focused Solutions',
    description:
      'Recommendations grounded in basin geometry, subgrade behavior, liquid chemistry, and structural interface requirements.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Water Protection Expertise',
    description:
      'Practical focus on conserving irrigation reserves, storing clean water, and preventing groundwater contamination.',
    icon: Droplets,
  },
  {
    number: '03',
    title: 'Practical Material Selection',
    description:
      'Objective guidance across HDPE, LLDPE, PVC geomembranes, geotextiles, and Poly Lock embeds based on site realities.',
    icon: Layers,
  },
  {
    number: '04',
    title: 'Application-Specific Planning',
    description:
      'Panel sequencing, anchor trench detailing, and penetration sealing planned around each structure rather than generic templates.',
    icon: Wrench,
  },
  {
    number: '05',
    title: 'Quality-Oriented Approach',
    description:
      'Emphasis on smooth subgrade acceptance, calibrated thermal welding, and systematic seam inspection before commissioning.',
    icon: ShieldCheck,
  },
  {
    number: '06',
    title: 'Customer-Focused Support',
    description:
      'Direct communication from feasibility discussion through installation coordination and ongoing technical assistance.',
    icon: Users,
  },
];

interface ApplicationsProjectsAboutContactProps {
  selectedTopic: string;
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

export function ApplicationsProjectsAboutContact({
  selectedTopic,
  onNavigateSection,
  onInquireTopic,
}: ApplicationsProjectsAboutContactProps) {
  const [projectCategory, setProjectCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<IllustrativeProject | null>(null);

  // Contact & Client Product Report form state
  const [submissionMode, setSubmissionMode] = useState<'consultation' | 'product-report'>('consultation');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(PROJECT_FORM_CATEGORIES[0]);
  const [productName, setProductName] = useState(PRODUCTS_DATA[0].name);
  const [quantityOrArea, setQuantityOrArea] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    referenceId: string;
    submissionType: 'consultation' | 'product-report';
    message: string;
    recipientEmail: string;
    secondaryEmail: string;
    yahooComposeUrl: string;
    gmailComposeUrl: string;
    summaryText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedTopic) {
      const matchedProduct = PRODUCTS_DATA.find((p) =>
        selectedTopic.toLowerCase().includes(p.name.toLowerCase())
      );
      if (matchedProduct) {
        setSubmissionMode('product-report');
        setProductName(matchedProduct.name);
      }
      setMessage((prev) =>
        prev.includes(selectedTopic) ? prev : `Inquiry regarding: ${selectedTopic}. ${prev}`.trim()
      );
      setSubmittedResult(null);
      setSubmitError(null);
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  const filteredProjects =
    projectCategory === 'All'
      ? ILLUSTRATIVE_PROJECTS
      : ILLUSTRATIVE_PROJECTS.filter((p) => p.category === projectCategory);

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors: Record<string, string> = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const phoneDigits = phone.replace(/[^\d+]/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Please provide your village, city, or project location.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please describe your project scope or report details (at least 10 characters).';
    }

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const isReport = submissionMode === 'product-report';
    const SUCCESS_MESSAGE =
      'Thank you! Your request has been submitted successfully. We have received your details and will contact you as soon as possible.';
    const FAILURE_MESSAGE =
      'Your request could not be sent at this time. Your information is still available in this form. Please try again or contact us directly.';

    const payload = {
      submissionType: submissionMode,
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      category: isReport ? 'Product Report' : category,
      ...(isReport ? { productName, quantityOrArea: quantityOrArea.trim() } : {}),
      location: location.trim(),
      message: message.trim(),
      website: website.trim(),
    };

    const summaryText = [
      `Type: ${isReport ? 'Product Request' : 'Project Consultation'}`,
      `Name: ${payload.name}`,
      payload.company ? `Company / Farm: ${payload.company}` : null,
      `Phone: ${payload.phone}`,
      `Email: ${payload.email}`,
      isReport ? `Product Selected: ${productName}` : `Project Category: ${payload.category}`,
      isReport && quantityOrArea.trim() ? `Site Area / Qty: ${quantityOrArea.trim()}` : null,
      `Location: ${payload.location}`,
      `Details: ${payload.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    submittingRef.current = true;
    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/send-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }

      if (!response.ok || !data?.ok || data?.emailDispatched !== true) {
        const isClientFeedbackStatus =
          response.status === 400 || response.status === 409 || response.status === 429;
        const serverError =
          isClientFeedbackStatus && typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : FAILURE_MESSAGE;
        setSubmitError(serverError);
        return;
      }

      const refId = String(data.referenceId || (isReport ? 'EE-PR-SENT' : 'EE-SENT'));
      const fullSummary = `Reference ID: ${refId}\n${summaryText}`;
      const fallbackSubject = `[${refId}] ${
        isReport ? 'Product Request' : 'Project Inquiry'
      }: ${isReport ? productName : category} (${payload.location})`;
      const yahooUrl =
        typeof data.yahooComposeUrl === 'string' && data.yahooComposeUrl
          ? data.yahooComposeUrl
          : buildYahooComposeUrl(fallbackSubject, fullSummary);
      const gmailUrl =
        typeof data.gmailComposeUrl === 'string' && data.gmailComposeUrl
          ? data.gmailComposeUrl
          : buildGmailComposeUrl(fallbackSubject, fullSummary);

      setSubmittedResult({
        referenceId: refId,
        submissionType: submissionMode,
        message:
          typeof data.message === 'string' && data.message.trim() ? data.message : SUCCESS_MESSAGE,
        recipientEmail: String(data.recipientEmail || SITE_CONFIG.email),
        secondaryEmail: String(data.secondaryEmail || SITE_CONFIG.secondaryEmail),
        yahooComposeUrl: yahooUrl,
        gmailComposeUrl: gmailUrl,
        summaryText: fullSummary,
      });
      trackFormSubmission(submissionMode, isReport ? productName : category, refId);
    } catch {
      setSubmitError(FAILURE_MESSAGE);
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (!submittedResult?.summaryText) return;
    navigator.clipboard?.writeText(submittedResult.summaryText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    });
  };

  const whatsappPreparedHref = submittedResult
    ? `https://wa.me/923004864923?text=${encodeURIComponent(
        `Hello ENVIRO ENGINEERS,\n\n${submittedResult.summaryText}`
      )}`
    : SITE_CONFIG.whatsappUrl;

  const emailPreparedHref = submittedResult
    ? `mailto:${SITE_CONFIG.email},${SITE_CONFIG.secondaryEmail}?subject=${encodeURIComponent(
        `[${submittedResult.referenceId}] ${
          submittedResult.submissionType === 'product-report' ? 'Product Report' : 'Project Inquiry'
        }: ${submittedResult.submissionType === 'product-report' ? productName : category} (${location})`
      )}&body=${encodeURIComponent(submittedResult.summaryText)}`
    : SITE_CONFIG.emailHref;

  return (
    <>
      {/* 06. APPLICATIONS SECTION */}
      <section id="applications" className="py-20 lg:py-28 bg-[#F4F7F8] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
              Sector Applications
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
              Solutions Across Industries &amp; Infrastructure
            </h2>
            <p className="mt-4 text-base text-[#667784] leading-relaxed">
              From rural irrigation canals and fresh water reservoirs to industrial effluent lagoons
              and structural concrete foundations, see how containment engineering protects critical
              assets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {APPLICATIONS_DATA.map((sector, idx) => (
              <Reveal key={sector.id} delayMs={(idx % 2) * 50}>
                <article className="h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#176B87]/50 transition-colors">
                  <div className="aspect-[16/10] overflow-hidden bg-[#102B3F] relative">
                    <img
                      src={sector.image}
                      alt={sector.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <p className="font-mono-tech text-xs text-[#7DD3FC]">
                        {sector.number} · {sector.subtitle}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-bold">{sector.title}</h3>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4 text-sm text-[#667784]">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#102B3F]">
                          Engineering Challenge
                        </p>
                        <p className="mt-1 leading-relaxed">{sector.challenge}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#176B87]">
                          Containment Solution
                        </p>
                        <p className="mt-1 leading-relaxed">{sector.solution}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#236B50]">
                          Practical Field Role
                        </p>
                        <p className="mt-1 leading-relaxed">{sector.practicalExplanation}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#102B3F]">
                        {sector.materials.join(' · ')}
                      </span>
                      <a
                        href="#contact"
                        onClick={(e) => {
                          e.preventDefault();
                          onInquireTopic(sector.title);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] hover:text-[#102B3F] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Inquire About Application</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <SectionContactStrip
            topic="Sector Containment Applications"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* 08. PROJECTS SECTION (Illustrative Engineering Portfolio) */}
      <section id="projects" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Illustrative Applications Gallery
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                Engineering Applications in the Real World
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#667784]">
                Illustrative system architectures demonstrating how geomembrane lining,
                waterproofing, and containment barriers are engineered across sectors.{' '}
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('services');
                  }}
                  className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
                >
                  Explore our geomembrane &amp; waterproofing services →
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap mb-10">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setProjectCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  projectCategory === cat
                    ? 'bg-[#102B3F] text-white font-semibold'
                    : 'bg-[#F4F7F8] text-[#667784] hover:text-[#102B3F] hover:bg-slate-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, idx) => (
              <Reveal key={project.id} delayMs={idx * 35}>
                <article className="group h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#176B87]/50 hover:shadow-md transition-all duration-200">
                  <div className="aspect-[16/10] overflow-hidden bg-[#102B3F]">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-medium text-[#667784]">
                        {project.label} <span aria-hidden="true">·</span>{' '}
                        <span className="text-[#176B87] font-semibold">{project.category}</span>
                      </p>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#102B3F]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#667784] leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102B3F] hover:text-[#176B87] transition-colors cursor-pointer"
                      >
                        <span>Inspect System Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <p className="mt-6 text-xs text-[#667784] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#176B87] shrink-0" aria-hidden="true" />
            <span>
              Shown items represent illustrative engineering configurations and sample containment
              models rather than client-attributed case studies.
            </span>
          </p>
          <SectionContactStrip
            topic="Illustrative Containment Systems"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* 09. ABOUT SECTION */}
      <section id="about" className="py-20 lg:py-28 bg-[#F4F7F8] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <Reveal className="lg:col-span-5">
              <div className="h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-[#102B3F]">
                <img
                  src={MEDIA_REGISTRY.images.aboutEngineersSite}
                  alt="Environmental civil engineers reviewing technical site plans beside a lined water reservoir"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>

            <Reveal className="lg:col-span-7 flex flex-col justify-center" delayMs={60}>
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                About ENVIRO ENGINEERS
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                ENVIRO ENGINEERS — Protecting Water &amp; Infrastructure Across Pakistan
              </h2>
              <p className="mt-4 text-base text-[#667784] leading-relaxed">
                ENVIRO ENGINEERS — often sought as Enviro Engineers Lahore and Enviro Engineering
                Pakistan — is an industrial equipment supplier and environmental engineering solutions
                provider headquartered at Office #MB 80, Zainab Tower, Model Town Link Road, Lahore,
                Pakistan. Our work centers on HDPE, LLDPE, and PVC geomembranes, geotextiles,
                Poly Lock systems, geomembrane installation, water conservation, wastewater
                containment, structural waterproofing, and fresh water storage.{' '}
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('contact');
                  }}
                  className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
                >
                  Contact our Lahore engineering desk →
                </a>
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-white border border-slate-200">
                  <div className="flex items-center gap-2 text-[#176B87]">
                    <Target className="w-4 h-4" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-[#102B3F]">Our Mission</h3>
                  </div>
                  <p className="mt-2 text-sm text-[#667784] leading-relaxed">
                    To engineer and install reliable water protection and containment barriers that
                    stop leakage, conserve scarce water, and safeguard groundwater from industrial
                    and municipal effluents.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-white border border-slate-200">
                  <div className="flex items-center gap-2 text-[#236B50]">
                    <Leaf className="w-4 h-4" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-[#102B3F]">Our Vision</h3>
                  </div>
                  <p className="mt-2 text-sm text-[#667784] leading-relaxed">
                    To advance practical environmental engineering across agriculture, industry,
                    and civil development—building water-secure infrastructure that performs
                    dependably.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-sm">
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Environmental Care</p>
                  <p className="mt-1 text-xs text-[#667784]">
                    Isolating contaminants before they reach soil or aquifers
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Engineering Rigor</p>
                  <p className="mt-1 text-xs text-[#667784]">
                    Subgrade prep, thermal welding &amp; seam verification
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Responsive Support</p>
                  <p className="mt-1 text-xs text-[#667784]">
                    Clear guidance from site planning through execution
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
          <SectionContactStrip
            topic="ENVIRO ENGINEERS Engineering Team"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* 10. WHY CHOOSE ENVIRO ENGINEERS */}
      <section id="why-us" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
              Why ENVIRO ENGINEERS
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
              Built Around Reliability, Engineering &amp; Water Protection
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.number} delayMs={idx * 35}>
                  <div className="h-full p-6 rounded-xl border border-slate-200 bg-[#F4F7F8]/65 hover:border-[#176B87]/40 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs font-semibold text-[#176B87]">
                        {item.number}
                      </span>
                      <Icon className="w-5 h-5 text-[#138A8A]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#102B3F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#667784] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. CONTACT & GOOGLE MAPS SECTION */}
      <section id="contact" className="py-20 lg:py-28 bg-[#F4F7F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Contact Introduction & Office Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                  Connect With Us
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                  Let&apos;s Build Your Next Water Protection Solution.
                </h2>
                <p className="mt-4 text-base text-[#667784] leading-relaxed">
                  Have a project involving geomembrane lining, water conservation, wastewater
                  containment, waterproofing, fresh water storage, or environmental infrastructure?
                  Connect with ENVIRO ENGINEERS to discuss your requirements.
                </p>
              </div>

              <div className="p-6 sm:p-8 rounded-2xl bg-[#102B3F] text-white space-y-5 shadow-lg">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-400">Phone Lines</p>
                    <div className="mt-1 flex flex-col gap-1 font-mono-tech text-sm sm:text-base">
                      {SITE_CONFIG.phones.map((p) => (
                        <a
                          key={p.display}
                          href={p.href}
                          className="text-white hover:text-[#7DD3FC] transition-colors"
                        >
                          {p.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MessageCircle
                    className="w-5 h-5 text-[#86EFAC] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs text-slate-400">WhatsApp Engineering Desk</p>
                    <a
                      href={SITE_CONFIG.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-mono-tech text-sm sm:text-base text-[#86EFAC] hover:text-white transition-colors"
                    >
                      {SITE_CONFIG.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-400">Email (Yahoo &amp; Gmail)</p>
                    <div className="mt-1 flex flex-col gap-1">
                      {SITE_CONFIG.emails.map((em) => (
                        <a
                          key={em.display}
                          href={em.href}
                          className="inline-block text-sm sm:text-base text-white hover:text-[#7DD3FC] transition-colors break-all"
                        >
                          {em.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-400">Office</p>
                    <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                      {SITE_CONFIG.address}
                    </p>
                    <a
                      href={SITE_CONFIG.mapDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#7DD3FC] hover:text-white transition-colors"
                    >
                      <span>Open Google Maps Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4 border-t border-white/10">
                  <Clock className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-slate-400">Consultation Hours</p>
                    <p className="mt-1 text-xs text-slate-200">{SITE_CONFIG.businessHoursNote}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Validated Backend-Connected Inquiry & Product Report Form */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                      <h3 className="font-display text-2xl font-bold text-[#102B3F]">
                        {submissionMode === 'product-report'
                          ? 'Product Order & Report Request'
                          : 'Project Consultation Form'}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#667784]">
                        Send your project details directly to our engineering team at{' '}
                        <strong className="text-[#102B3F]">{SITE_CONFIG.email}</strong> and{' '}
                        <strong className="text-[#102B3F]">{SITE_CONFIG.secondaryEmail}</strong>.
                      </p>
                    </div>

                    <div className="inline-flex items-center p-1 rounded-lg bg-[#F4F7F8] border border-slate-200 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('consultation');
                          setSubmittedResult(null);
                        }}
                        className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          submissionMode === 'consultation'
                            ? 'bg-[#102B3F] text-white'
                            : 'text-[#667784] hover:text-[#102B3F]'
                        }`}
                      >
                        Project Consultation
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('product-report');
                          setSubmittedResult(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          submissionMode === 'product-report'
                            ? 'bg-[#176B87] text-white'
                            : 'text-[#667784] hover:text-[#102B3F]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Order / Product Report</span>
                      </button>
                    </div>
                </div>

                {submittedResult ? (
                  <div className="mt-6 space-y-5">
                    <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className="w-5 h-5 text-[#236B50] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-mono-tech text-xs font-bold text-[#236B50]">
                            Reference ID: {submittedResult.referenceId}
                          </p>
                          <h4 className="mt-1 font-display text-base font-bold">
                            Request Submitted
                          </h4>
                          <p className="mt-1 text-sm text-emerald-900">
                            {submittedResult.message}
                          </p>
                        </div>
                      </div>
                    </div>

                    <pre className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs sm:text-sm text-[#102B3F] whitespace-pre-wrap font-sans leading-relaxed">
                      {submittedResult.summaryText}
                    </pre>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={submittedResult.yahooComposeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#6001D2] hover:bg-[#4c00a8] text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        <span>Yahoo Mail ({submittedResult.recipientEmail})</span>
                      </a>
                      <a
                        href={submittedResult.gmailComposeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        <span>Gmail ({submittedResult.secondaryEmail})</span>
                      </a>
                      <a
                        href={whatsappPreparedHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>
                      <a
                        href={emailPreparedHref}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        <span>Email App</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-slate-300 hover:bg-[#F4F7F8] text-[#102B3F] text-sm font-medium transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>{copied ? 'Copied' : 'Copy Text'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmittedResult(null)}
                        className="text-sm text-[#667784] hover:text-[#102B3F] underline ml-auto cursor-pointer"
                      >
                        Submit Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-5 relative">
                    <div
                      className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
                      aria-hidden="true"
                    >
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>
                    {submitError && (
                      <div
                        role="alert"
                        className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm space-y-2"
                      >
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{submitError}</span>
                        </div>
                        <div className="pl-6.5 flex flex-wrap items-center gap-3 text-xs font-semibold">
                          <a
                            href={SITE_CONFIG.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#236B50] underline hover:text-[#102B3F]"
                          >
                            WhatsApp ({SITE_CONFIG.whatsappDisplay})
                          </a>
                          <a
                            href={SITE_CONFIG.emailHref}
                            className="text-[#176B87] underline hover:text-[#102B3F]"
                          >
                            {SITE_CONFIG.email}
                          </a>
                          <a
                            href={`mailto:${SITE_CONFIG.secondaryEmail}`}
                            className="text-[#176B87] underline hover:text-[#102B3F]"
                          >
                            {SITE_CONFIG.secondaryEmail}
                          </a>
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                            errors.name ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                          }`}
                        />
                        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-company"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Company / Farm <span className="text-[#667784] font-normal">(optional)</span>
                        </label>
                        <input
                          id="contact-company"
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Company, orchard, or village farm"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Phone <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0300 0000000"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                            errors.phone ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                          }`}
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Email <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@yahoo.com"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                            errors.email ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                          }`}
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {submissionMode === 'product-report' ? (
                        <div>
                          <label
                            htmlFor="contact-product"
                            className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                          >
                            Product Selected <span className="text-red-600">*</span>
                          </label>
                          <select
                            id="contact-product"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                          >
                            {PRODUCTS_DATA.map((p) => (
                              <option key={p.id} value={p.name}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label
                            htmlFor="contact-category"
                            className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                          >
                            Project Category
                          </label>
                          <select
                            id="contact-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                          >
                            {PROJECT_FORM_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="contact-location"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Village / City / Location <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="contact-location"
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="e.g. Lahore, Multan, Sargodha, Chakwal"
                          className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                            errors.location ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                          }`}
                        />
                        {errors.location && (
                          <p className="mt-1 text-xs text-red-600">{errors.location}</p>
                        )}
                      </div>
                    </div>

                    {submissionMode === 'product-report' && (
                      <div>
                        <label
                          htmlFor="contact-quantity"
                          className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                        >
                          Pond / Canal Dimensions or Roll Quantity{' '}
                          <span className="text-[#667784] font-normal">(optional)</span>
                        </label>
                        <input
                          id="contact-quantity"
                          type="text"
                          value={quantityOrArea}
                          onChange={(e) => setQuantityOrArea(e.target.value)}
                          placeholder="e.g. 150ft x 100ft pond, 1000ft khala, or 6 rolls"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#102B3F] mb-1.5"
                      >
                        {submissionMode === 'product-report' ? 'Product Report Details' : 'Message'}{' '}
                        <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          submissionMode === 'product-report'
                            ? 'Share soil condition, pond depth, preferred thickness (e.g. 0.75mm - 1.5mm), and whether installation is required...'
                            : 'Describe pond or reservoir dimensions, containment requirements, or waterproofing details...'
                        }
                        className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                          errors.message ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                        }`}
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Sending Request...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {submissionMode === 'product-report'
                              ? 'Send Product Request'
                              : 'Send Request'}
                          </span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* 12. GOOGLE MAPS INTEGRATION */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                  Lahore Office Location
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#102B3F]">
                  Zainab Tower, Model Town Link Road, Lahore
                </h3>
                <p className="mt-0.5 text-sm text-[#667784]">{SITE_CONFIG.address}</p>
              </div>
              <a
                href={SITE_CONFIG.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-[#F4F7F8] text-xs sm:text-sm font-semibold text-[#102B3F] whitespace-nowrap shrink-0"
              >
                <span>Get Directions</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-[340px] sm:h-[400px]">
              <iframe
                title="ENVIRO ENGINEERS Office Location Map — Zainab Tower, Model Town Link Road, Lahore"
                src={SITE_CONFIG.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* Project Architecture Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="single-project-modal-title"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 bg-[#102B3F] shrink-0">
              <img
                src={activeProject.image}
                alt={activeProject.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F] via-[#102B3F]/40 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project detail dialog"
                className="absolute top-4 right-4 p-2 rounded-lg bg-[#102B3F]/80 text-white hover:bg-[#102B3F] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <p className="text-xs text-[#7DD3FC] font-medium">
                  {activeProject.label} · {activeProject.category}
                </p>
                <h2 id="single-project-modal-title" className="mt-1 font-display text-2xl font-bold">
                  {activeProject.title}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-5 text-sm text-[#667784]">
              <p className="text-base text-[#102B3F] leading-relaxed">
                {activeProject.scopeDetails}
              </p>

              <div>
                <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2.5">
                  Typical System Components
                </h3>
                <ul className="space-y-2">
                  {activeProject.systemComponents.map((comp) => (
                    <li key={comp} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-[#138A8A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F7F8] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const title = activeProject.title;
                  setActiveProject(null);
                  onInquireTopic(title);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Inquire About Similar Scope
              </button>
              <a
                href={`https://wa.me/923004864923?text=${encodeURIComponent(
                  `Hello ENVIRO ENGINEERS, I would like to discuss an application similar to: ${activeProject.title}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Inquiry</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
