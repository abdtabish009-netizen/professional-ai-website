import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  Droplets,
  FileText,
  Info,
  Layers,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Target,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { ContactQrCard } from '../ContactQrCard';
import { LazyGoogleMap } from '../LazyGoogleMap';
import { SectionContactStrip } from '../SectionContactStrip';
import { UrduAndFaqSections } from './UrduAndFaqSections';
import {
  APPLICATIONS_DATA,
  IllustrativeProject,
  ILLUSTRATIVE_PROJECTS,
  PRODUCTS_DATA,
} from '../../data/engineeringData';
import { MEDIA_REGISTRY, SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../../data/siteConfig';
import { trackFormSubmission } from '../../utils/analytics';
import {
  buildMailtoRequestUrl,
  buildWhatsAppRequestUrl,
  EmailRecipientChoice,
  formatRequestText,
  getEmailRecipientLabel,
  isValidPakistaniPhone,
  launchExternalUri,
  RequestMessageInput,
} from '../../utils/requestLinks';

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
  const [emailRecipientChoice, setEmailRecipientChoice] = useState<EmailRecipientChoice>('both');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const actionLockRef = useRef(false);
  const [actionNotice, setActionNotice] = useState<{
    method: 'whatsapp' | 'email';
    url: string;
    recipientLabel?: string;
    yahooUrl?: string;
    gmailUrl?: string;
  } | null>(null);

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
      setActionNotice(null);
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (!activeProject) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject]);

  const filteredProjects =
    projectCategory === 'All'
      ? ILLUSTRATIVE_PROJECTS
      : ILLUSTRATIVE_PROJECTS.filter((p) => p.category === projectCategory);

  const validateAndBuildRequest = (): RequestMessageInput | null => {
    const nextErrors: Record<string, string> = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!isValidPakistaniPhone(phone)) {
      nextErrors.phone =
        'Please enter a valid Pakistani mobile or landline number (e.g. 0300 4864923 or +92 300 4864923).';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Please provide your village, city, or project location.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please describe your project scope or order details (at least 10 characters).';
    }
    if (!consentAccepted) {
      nextErrors.consent =
        'Please confirm consent to our Privacy Policy, Terms & Conditions, and Refund Policy before submitting.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setActionNotice(null);
      const firstErrorField = ['name', 'phone', 'email', 'location', 'message', 'consent'].find(
        (key) => nextErrors[key]
      );
      if (firstErrorField && typeof document !== 'undefined') {
        document.getElementById(`contact-${firstErrorField}`)?.focus();
      }
      return null;
    }

    const isReport = submissionMode === 'product-report';
    const selectedItem = isReport ? productName : category;
    const subject = `${isReport ? 'Product Order / Report' : 'Project Consultation'}: ${selectedItem} (${location.trim()})`;

    return {
      requestType: isReport ? 'Product Order / Report' : 'Project Consultation',
      subject,
      name: name.trim(),
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      productOrService: selectedItem,
      quantity: isReport ? quantityOrArea.trim() : '',
      location: location.trim(),
      details: message.trim(),
    };
  };

  const acquireActionLock = (): boolean => {
    if (actionLockRef.current) return false;
    actionLockRef.current = true;
    window.setTimeout(() => {
      actionLockRef.current = false;
    }, 500);
    return true;
  };

  const handleWhatsAppSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const requestInput = validateAndBuildRequest();
    if (!requestInput || !acquireActionLock()) return;

    const whatsappUrl = buildWhatsAppRequestUrl(requestInput);
    launchExternalUri(whatsappUrl, true);
    setActionNotice({
      method: 'whatsapp',
      url: whatsappUrl,
    });
    trackFormSubmission(submissionMode, requestInput.productOrService, 'whatsapp-direct');
  };

  const handleEmailSubmit = () => {
    const requestInput = validateAndBuildRequest();
    if (!requestInput || !acquireActionLock()) return;

    const mailtoUrl = buildMailtoRequestUrl(requestInput, emailRecipientChoice);
    const bodyText = formatRequestText(requestInput);
    launchExternalUri(mailtoUrl, false);
    setActionNotice({
      method: 'email',
      url: mailtoUrl,
      recipientLabel: getEmailRecipientLabel(emailRecipientChoice),
      yahooUrl: buildYahooComposeUrl(requestInput.subject, bodyText),
      gmailUrl: buildGmailComposeUrl(requestInput.subject, bodyText),
    });
    trackFormSubmission(submissionMode, requestInput.productOrService, 'mailto-direct');
  };

  return (
    <>
      {/* 06. APPLICATIONS SECTION */}
      <section id="applications" className="perf-section py-20 lg:py-28 bg-[#F4F7F8] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
              Sector Applications
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
              Solutions Across Industries &amp; Infrastructure
            </h2>
            <p className="mt-4 text-base text-[#516270] leading-relaxed">
              From rural irrigation canals and fresh water reservoirs to industrial effluent lagoons
              and structural concrete foundations, see how containment engineering protects critical
              assets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {APPLICATIONS_DATA.map((sector, idx) => (
              <Reveal key={sector.id} delayMs={(idx % 2) * 50} variant={idx % 2 === 0 ? 'left' : 'right'}>
                <article className="group ee-card-lift h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#176B87]/50 hover:shadow-md">
                  <div className="aspect-[16/10] overflow-hidden bg-[#102B3F] relative">
                    <img
                      src={sector.image}
                      alt={sector.imageAlt}
                      width={1376}
                      height={860}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <p className="font-mono-tech text-xs text-[#7DD3FC]">
                        {sector.number} · {sector.subtitle}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-bold">{sector.title}</h3>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4 text-sm text-[#516270]">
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
      <section id="projects" className="perf-section py-20 lg:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Illustrative Applications Gallery
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                Engineering Applications in the Real World
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#516270]">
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
                    : 'bg-[#F4F7F8] text-[#516270] hover:text-[#102B3F] hover:bg-slate-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, idx) => (
              <Reveal key={project.id} delayMs={idx * 35} variant="scale">
                <article className="group ee-card-lift h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#176B87]/50 hover:shadow-md">
                  <div className="aspect-[16/10] overflow-hidden bg-[#102B3F]">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      width={1376}
                      height={860}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-medium text-[#516270]">
                        {project.label} <span aria-hidden="true">·</span>{' '}
                        <span className="text-[#176B87] font-semibold">{project.category}</span>
                      </p>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#102B3F]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#516270] leading-relaxed">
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

          <p className="mt-6 text-xs text-[#516270] flex items-center gap-2">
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
      <section id="about" className="perf-section py-20 lg:py-28 bg-[#F4F7F8] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <Reveal className="lg:col-span-5" variant="left">
              <div className="group h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-[#102B3F]">
                <img
                  src={MEDIA_REGISTRY.images.aboutEngineersSite}
                  alt="Environmental civil engineers reviewing technical site plans beside a lined water reservoir"
                  width={1376}
                  height={768}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Reveal>

            <Reveal className="lg:col-span-7 flex flex-col justify-center" delayMs={60} variant="right">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                About ENVIRO ENGINEERS
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                ENVIRO ENGINEERS — Protecting Water &amp; Infrastructure Across Pakistan
              </h2>
              <p className="mt-4 text-base text-[#516270] leading-relaxed">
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
                  <p className="mt-2 text-sm text-[#516270] leading-relaxed">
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
                  <p className="mt-2 text-sm text-[#516270] leading-relaxed">
                    To advance practical environmental engineering across agriculture, industry,
                    and civil development—building water-secure infrastructure that performs
                    dependably.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-sm">
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Environmental Care</p>
                  <p className="mt-1 text-xs text-[#516270]">
                    Isolating contaminants before they reach soil or aquifers
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Engineering Rigor</p>
                  <p className="mt-1 text-xs text-[#516270]">
                    Subgrade prep, thermal welding &amp; seam verification
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-[#102B3F]">Responsive Support</p>
                  <p className="mt-1 text-xs text-[#516270]">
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
      <section id="why-us" className="perf-section py-20 lg:py-28 bg-white border-b border-slate-200/80">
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
                <Reveal key={item.number} delayMs={idx * 35} variant="scale">
                  <div className="ee-card-lift h-full p-6 rounded-xl border border-slate-200 bg-[#F4F7F8]/65 hover:border-[#176B87]/40 hover:shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs font-semibold text-[#176B87]">
                        {item.number}
                      </span>
                      <Icon className="w-5 h-5 text-[#138A8A]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#102B3F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#516270] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <UrduAndFaqSections />

      {/* 11. CONTACT & GOOGLE MAPS SECTION */}
      <section id="contact" className="perf-section py-20 lg:py-28 bg-[#F4F7F8]">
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
                <p className="mt-4 text-base text-[#516270] leading-relaxed">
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

              <ContactQrCard
                draft={{
                  submissionMode,
                  name,
                  company,
                  phone,
                  email,
                  productOrService: submissionMode === 'product-report' ? productName : category,
                  quantityOrArea,
                  location,
                  message,
                  emailRecipientChoice,
                }}
              />
            </div>

            {/* Right Column: Instant WhatsApp & Email Request Form */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                      <h3 className="font-display text-2xl font-bold text-[#102B3F]">
                        {submissionMode === 'product-report'
                          ? 'Product Order & Report Request'
                          : 'Project Consultation Form'}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#516270]">
                        Fill out your requirements below and send directly via WhatsApp (
                        <strong className="text-[#102B3F]">{SITE_CONFIG.whatsappDisplay}</strong>) or Email (
                        <strong className="text-[#102B3F]">{SITE_CONFIG.email}</strong> /{' '}
                        <strong className="text-[#102B3F]">{SITE_CONFIG.secondaryEmail}</strong>).
                      </p>
                    </div>

                    <div className="inline-flex items-center p-1 rounded-lg bg-[#F4F7F8] border border-slate-200 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('consultation');
                          setActionNotice(null);
                        }}
                        className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          submissionMode === 'consultation'
                            ? 'bg-[#102B3F] text-white'
                            : 'text-[#516270] hover:text-[#102B3F]'
                        }`}
                      >
                        Project Consultation
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('product-report');
                          setActionNotice(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          submissionMode === 'product-report'
                            ? 'bg-[#176B87] text-white'
                            : 'text-[#516270] hover:text-[#102B3F]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Order / Product Report</span>
                      </button>
                    </div>
                </div>

                <form onSubmit={handleWhatsAppSubmit} noValidate className="mt-6 space-y-5">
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
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                          }}
                          aria-invalid={Boolean(errors.name)}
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
                          Company / Farm <span className="text-[#516270] font-normal">(optional)</span>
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
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                          }}
                          aria-invalid={Boolean(errors.phone)}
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
                          Email <span className="text-[#516270] font-normal">(optional)</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                          }}
                          aria-invalid={Boolean(errors.email)}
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
                          onChange={(e) => {
                            setLocation(e.target.value);
                            if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                          }}
                          aria-invalid={Boolean(errors.location)}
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
                          <span className="text-[#516270] font-normal">(optional)</span>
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
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                        }}
                        aria-invalid={Boolean(errors.message)}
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

                    <div className="p-3.5 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs text-[#516270] space-y-2.5">
                      <p className="text-[#102B3F] leading-relaxed">
                        <strong className="font-semibold">Transparent Itemized Quote · No Hidden Charges:</strong>{' '}
                        We collect only essential contact and site details—never CNIC or card details. Written
                        quotations itemize liner grade, installation, freight, and applicable Pakistani taxes upfront.
                      </p>
                      <label htmlFor="contact-consent" className="flex items-start gap-2.5 cursor-pointer text-[#102B3F]">
                        <input
                          id="contact-consent"
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => {
                            setConsentAccepted(e.target.checked);
                            if (errors.consent) setErrors((prev) => ({ ...prev, consent: '' }));
                          }}
                          aria-invalid={Boolean(errors.consent)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#176B87] focus:ring-[#176B87] shrink-0 cursor-pointer"
                        />
                        <span className="leading-relaxed">
                          I agree to share only these essential project details with ENVIRO ENGINEERS for
                          quotation and follow-up, and acknowledge the{' '}
                          <Link to="/privacy-policy" className="text-[#176B87] font-semibold underline hover:text-[#102B3F]">
                            Privacy Policy
                          </Link>
                          ,{' '}
                          <Link to="/terms-and-conditions" className="text-[#176B87] font-semibold underline hover:text-[#102B3F]">
                            Terms &amp; Conditions
                          </Link>
                          , and{' '}
                          <Link to="/refund-policy" className="text-[#176B87] font-semibold underline hover:text-[#102B3F]">
                            Refund Policy
                          </Link>
                          . <span className="text-red-600">*</span>
                        </span>
                      </label>
                      {errors.consent && <p className="text-xs text-red-600 pl-6">{errors.consent}</p>}
                    </div>

                    <div className="pt-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#102B3F]">Email Recipient:</span>
                        <div
                          className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#F4F7F8] border border-slate-200 gap-1"
                          role="group"
                          aria-label="Choose email recipient"
                        >
                          {(
                            [
                              { id: 'both', label: 'Both (Yahoo & Gmail)' },
                              { id: 'yahoo', label: `Yahoo (${SITE_CONFIG.email})` },
                              { id: 'gmail', label: `Gmail (${SITE_CONFIG.secondaryEmail})` },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setEmailRecipientChoice(opt.id)}
                              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                emailRecipientChoice === opt.id
                                  ? 'bg-[#102B3F] text-white font-semibold'
                                  : 'text-[#516270] hover:text-[#102B3F]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-[#516270]">
                        Choose WhatsApp or Email to send your request directly to our business.
                      </p>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Send Request via WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleEmailSubmit}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Submit via Email</span>
                        </button>
                      </div>

                      {actionNotice && (
                        <div
                          role="status"
                          aria-live="polite"
                          className="p-3.5 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs sm:text-sm text-[#102B3F] space-y-2"
                        >
                          <div className="flex items-start gap-2">
                            <Info className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>
                              {actionNotice.method === 'whatsapp'
                                ? 'Your WhatsApp message is ready—please review the prefilled details in WhatsApp and press Send. Your form details remain preserved here.'
                                : `Your email draft is ready for ${actionNotice.recipientLabel}—please review and press Send in your email app. Your form details remain preserved here.`}
                            </span>
                          </div>
                          <div className="pl-6 flex flex-wrap items-center gap-3 text-xs font-semibold">
                            <a
                              href={actionNotice.url}
                              target={actionNotice.method === 'whatsapp' ? '_blank' : undefined}
                              rel={actionNotice.method === 'whatsapp' ? 'noopener noreferrer' : undefined}
                              className="text-[#176B87] underline hover:text-[#102B3F]"
                            >
                              {actionNotice.method === 'whatsapp'
                                ? 'Open WhatsApp'
                                : 'Open Email App'}
                            </a>
                            {actionNotice.yahooUrl && (
                              <a
                                href={actionNotice.yahooUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#6001D2] underline hover:text-[#102B3F]"
                              >
                                Open Yahoo Webmail
                              </a>
                            )}
                            {actionNotice.gmailUrl && (
                              <a
                                href={actionNotice.gmailUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#176B87] underline hover:text-[#102B3F]"
                              >
                                Open Gmail Webmail
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </form>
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
                <p className="mt-0.5 text-sm text-[#516270]">{SITE_CONFIG.address}</p>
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

            <LazyGoogleMap />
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
            className="ee-modal-enter w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 bg-[#102B3F] shrink-0">
              <img
                src={activeProject.image}
                alt={activeProject.imageAlt}
                width={1376}
                height={768}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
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

            <div className="p-6 sm:p-8 overflow-y-auto space-y-5 text-sm text-[#516270]">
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
