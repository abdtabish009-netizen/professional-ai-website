import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  Info,
  Mail,
  MessageCircle,
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { ProductSchematic } from '../ProductSchematic';
import { SectionContactStrip } from '../SectionContactStrip';
import {
  MATERIAL_COMPARISON_ROWS,
  ProductItem,
  PRODUCTS_DATA,
  TECHNOLOGY_PILLARS,
} from '../../data/engineeringData';
import { MEDIA_REGISTRY, SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../../data/siteConfig';
import { trackFormSubmission, trackProductView } from '../../utils/analytics';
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

const STACK_LAYERS = [
  {
    id: 'polylock',
    code: 'L4',
    title: 'Poly Lock & Seam Fusion',
    subtitle: 'Watertight Concrete Anchor & Dual-Track Welds',
    description:
      'Dual-track hot-wedge welding fuses adjacent liner panels with a central test channel, while cast-in-place HDPE Poly Lock strips create a continuous weldable tie-in to concrete walls and sumps.',
  },
  {
    id: 'geomembrane',
    code: 'L3',
    title: 'HDPE / LLDPE / PVC Geomembrane',
    subtitle: 'Primary Impermeable Containment Barrier',
    description:
      'Low-permeability polymeric barrier engineered to stop water loss and isolate effluent streams. Selected according to chemical exposure, UV exposure, slope angle, and subgrade deformation.',
  },
  {
    id: 'geotextile',
    code: 'L2',
    title: 'Geotextile Protection System',
    subtitle: 'Puncture Cushion, Filtration & Separation',
    description:
      'Needle-punched non-woven geotextile protects the geomembrane from coarse subgrade stones while supporting lateral drainage and soil separation.',
  },
  {
    id: 'subgrade',
    code: 'L1',
    title: 'Surface Preparation & Anchor Trench',
    subtitle: 'Compacted Subgrade & Perimeter Retention',
    description:
      'Cleared, smooth-rolled earthen foundation with proper embankment slope geometry and buried perimeter anchor trenches resisting wind uplift.',
  },
];

const PRODUCT_FILTERS = ['All', 'Geomembranes', 'Geosynthetics', 'Anchoring Systems'] as const;

const PRODUCT_SPEC_LINKS: Record<ProductItem['id'], { path: string; label: string }> = {
  hdpe: { path: '/products/hdpe-geomembrane', label: 'HDPE Geomembrane Guide' },
  lldpe: { path: '/products/lldpe-geomembrane', label: 'LLDPE Geomembrane Specs' },
  pvc: { path: '/products/pvc-geomembrane', label: 'PVC Liner Specifications' },
  geotextile: { path: '/products/nonwoven-geotextile', label: 'Nonwoven Geotextile Page' },
  polylock: { path: '/services/geomembrane-installation', label: 'Installation & Embeds' },
};

interface TechnologyAndProductsProps {
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

export function TechnologyAndProducts({
  onNavigateSection,
  onInquireTopic,
}: TechnologyAndProductsProps) {
  const [activeTechTab, setActiveTechTab] = useState(TECHNOLOGY_PILLARS[0].id);
  const [activeLayer, setActiveLayer] = useState(STACK_LAYERS[1].id);
  const [productFilter, setProductFilter] = useState<(typeof PRODUCT_FILTERS)[number]>('All');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  // Client Product Request Modal State
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportProductName, setReportProductName] = useState(PRODUCTS_DATA[0].name);
  const [reportName, setReportName] = useState('');
  const [reportCompany, setReportCompany] = useState('');
  const [reportPhone, setReportPhone] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportQuantityOrArea, setReportQuantityOrArea] = useState('');
  const [reportLocation, setReportLocation] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportEmailChoice, setReportEmailChoice] = useState<EmailRecipientChoice>('both');
  const [reportConsentAccepted, setReportConsentAccepted] = useState(false);
  const [reportErrors, setReportErrors] = useState<Record<string, string>>({});
  const reportActionLockRef = useRef(false);
  const [reportActionNotice, setReportActionNotice] = useState<{
    method: 'whatsapp' | 'email';
    url: string;
    recipientLabel?: string;
    yahooUrl?: string;
    gmailUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (!activeProduct && !reportModalOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProduct(null);
        setReportModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProduct, reportModalOpen]);

  const openReportModalForProduct = (productName: string) => {
    setActiveProduct(null);
    setReportProductName(productName);
    setReportActionNotice(null);
    setReportConsentAccepted(false);
    setReportErrors({});
    setReportModalOpen(true);
  };

  const validateAndBuildProductRequest = (): RequestMessageInput | null => {
    const nextErrors: Record<string, string> = {};

    if (!reportName.trim() || reportName.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!isValidPakistaniPhone(reportPhone)) {
      nextErrors.phone =
        'Please enter a valid Pakistani mobile or landline number (e.g. 0300 4864923 or +92 300 4864923).';
    }
    if (reportEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reportEmail.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!reportLocation.trim()) {
      nextErrors.location = 'Please enter your village, city, or site location.';
    }
    if (!reportMessage.trim() || reportMessage.trim().length < 10) {
      nextErrors.message = 'Please describe your site, pond size, or product requirement (min 10 chars).';
    }
    if (!reportConsentAccepted) {
      nextErrors.consent =
        'Please confirm consent to our Privacy Policy, Terms & Conditions, and Refund Policy before submitting.';
    }

    setReportErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setReportActionNotice(null);
      const firstErrorField = ['name', 'phone', 'email', 'location', 'message', 'consent'].find(
        (key) => nextErrors[key]
      );
      if (firstErrorField && typeof document !== 'undefined') {
        document.getElementById(`report-${firstErrorField}`)?.focus();
      }
      return null;
    }

    return {
      requestType: 'Product Order / Report',
      subject: `Product Request: ${reportProductName} (${reportLocation.trim()})`,
      name: reportName.trim(),
      company: reportCompany.trim(),
      phone: reportPhone.trim(),
      email: reportEmail.trim(),
      productOrService: reportProductName,
      quantity: reportQuantityOrArea.trim(),
      location: reportLocation.trim(),
      details: reportMessage.trim(),
    };
  };

  const acquireReportActionLock = (): boolean => {
    if (reportActionLockRef.current) return false;
    reportActionLockRef.current = true;
    window.setTimeout(() => {
      reportActionLockRef.current = false;
    }, 500);
    return true;
  };

  const handleReportWhatsAppSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const requestInput = validateAndBuildProductRequest();
    if (!requestInput || !acquireReportActionLock()) return;

    const whatsappUrl = buildWhatsAppRequestUrl(requestInput);
    launchExternalUri(whatsappUrl, true);
    setReportActionNotice({
      method: 'whatsapp',
      url: whatsappUrl,
    });
    trackFormSubmission('product-report', reportProductName, 'whatsapp-direct');
  };

  const handleReportEmailSubmit = () => {
    const requestInput = validateAndBuildProductRequest();
    if (!requestInput || !acquireReportActionLock()) return;

    const mailtoUrl = buildMailtoRequestUrl(requestInput, reportEmailChoice);
    const bodyText = formatRequestText(requestInput);
    launchExternalUri(mailtoUrl, false);
    setReportActionNotice({
      method: 'email',
      url: mailtoUrl,
      recipientLabel: getEmailRecipientLabel(reportEmailChoice),
      yahooUrl: buildYahooComposeUrl(requestInput.subject, bodyText),
      gmailUrl: buildGmailComposeUrl(requestInput.subject, bodyText),
    });
    trackFormSubmission('product-report', reportProductName, 'mailto-direct');
  };

  const currentTab =
    TECHNOLOGY_PILLARS.find((t) => t.id === activeTechTab) ?? TECHNOLOGY_PILLARS[0];
  const selectedLayer = STACK_LAYERS.find((l) => l.id === activeLayer) ?? STACK_LAYERS[1];

  const filteredProducts =
    productFilter === 'All'
      ? PRODUCTS_DATA
      : PRODUCTS_DATA.filter((p) => p.category === productFilter);

  return (
    <>
      {/* 04. TECHNOLOGY SECTION */}
      <section
        id="technology"
        className="perf-section py-20 lg:py-28 bg-[#102B3F] text-white relative overflow-hidden"
      >
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#7DD3FC] uppercase">
              Engineering Technology &amp; Systems
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Advanced Materials. Reliable Engineering.
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              Long-term containment relies on the interplay of polymer selection, surface
              preparation, geotextile protection, Poly Lock concrete anchoring, thermal seam
              welding, and systematic quality inspection.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Interactive Technical Tabs + Field QA Photos */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10">
                {TECHNOLOGY_PILLARS.map((tab) => {
                  const isActive = tab.id === activeTechTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTechTab(tab.id)}
                      className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#176B87] text-white shadow-xs'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {tab.title}
                    </button>
                  );
                })}
              </div>

              <div key={activeTechTab} className="ee-panel-swap grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentTab.items.map((item) => (
                  <div
                    key={item.name}
                    className="ee-card-lift p-5 rounded-xl border border-white/10 bg-white/5 hover:border-[#7DD3FC]/40"
                  >
                    <h3 className="font-display text-base font-bold text-[#7DD3FC]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>

              {/* Technical Field Photography Pair */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="group ee-card-lift rounded-xl overflow-hidden border border-white/15 bg-[#0B1E2E]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={MEDIA_REGISTRY.images.leakageTestingQa}
                      alt="Quality control technician testing dual-track HDPE geomembrane seam with air pressure gauge"
                      width={1200}
                      height={900}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="px-4 py-2.5 text-xs text-slate-300">
                    Dual-track air-channel pressure verification for seam integrity
                  </p>
                </div>
                <div className="group ee-card-lift rounded-xl overflow-hidden border border-white/15 bg-[#0B1E2E]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={MEDIA_REGISTRY.images.extrusionWeldingDetail}
                      alt="Extrusion fillet welding around HDPE pipe penetration boot and Poly Lock junction"
                      width={1200}
                      height={900}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="px-4 py-2.5 text-xs text-slate-300">
                    Extrusion fillet sealing at pipe boots and structural concrete embeds
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Interactive Layer Inspector + Anchor Trench Schematic */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-white/15 bg-[#0B1E2E]/85 p-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="font-display text-sm font-bold text-white">
                    Composite Lining Layer Stack
                  </h3>
                  <span className="text-xs text-[#7DD3FC]">Click to inspect</span>
                </div>

                <div className="mt-4 space-y-2">
                  {STACK_LAYERS.map((layer) => {
                    const isSelected = layer.id === activeLayer;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setActiveLayer(layer.id)}
                        className={`w-full text-left px-3.5 py-3 rounded-lg border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'border-[#138A8A] bg-[#138A8A]/20 text-white shadow-xs'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono-tech text-xs px-2 py-0.5 rounded transition-colors duration-200 ${
                              isSelected
                                ? 'bg-[#138A8A] text-white font-semibold'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {layer.code}
                          </span>
                          <div className="truncate">
                            <p className="font-display text-sm font-semibold truncate">
                              {layer.title}
                            </p>
                          </div>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 text-[#7DD3FC] transition-transform duration-200 ${
                            isSelected ? 'translate-x-0.5' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <div
                  key={selectedLayer.id}
                  className="ee-panel-swap mt-4 p-4 rounded-lg bg-[#102B3F] border border-white/10"
                >
                  <p className="font-mono-tech text-xs text-[#7DD3FC]">
                    {selectedLayer.code} · {selectedLayer.subtitle}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                    {selectedLayer.description}
                  </p>
                </div>
              </div>

              {/* Anchor Trench Diagram */}
              <div className="rounded-xl border border-white/15 bg-[#0B1E2E]/85 p-5">
                <p className="font-mono-tech text-[11px] text-[#7DD3FC]">
                  Schematic · Perimeter Anchor Trench &amp; Slope Transition
                </p>
                <svg
                  viewBox="0 0 340 165"
                  className="w-full mt-2"
                  fill="none"
                  aria-label="Diagram illustrating geomembrane anchor trench and geotextile cushion"
                >
                  <path
                    d="M10 42H88V80H122V42H176L330 148V160H10Z"
                    fill="#1E293B"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <rect x="90" y="45" width="30" height="33" fill="#334155" />
                  <path
                    d="M93 45V76H118V39H178L326 141"
                    stroke="#E2E8F0"
                    strokeWidth="3"
                    strokeDasharray="5 3"
                    className="ee-flow-dash"
                  />
                  <path d="M97 45V72H114V35H180L330 138" stroke="#7DD3FC" strokeWidth="3" />
                  <path
                    d="M248 102H330"
                    stroke="#138A8A"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    className="ee-flow-dash"
                  />
                  <text x="16" y="30" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    Compacted Berm
                  </text>
                  <text x="72" y="96" fill="#7DD3FC" fontSize="9" fontFamily="monospace">
                    Anchor Trench
                  </text>
                  <text x="200" y="66" fill="#7DD3FC" fontSize="9" fontFamily="monospace">
                    Geomembrane
                  </text>
                  <text x="200" y="80" fill="#E2E8F0" fontSize="9" fontFamily="monospace">
                    Geotextile Cushion
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Clean Comparison Table */}
          <div className="mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Geomembrane Material Comparison Overview
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  General comparison of HDPE, LLDPE, and PVC systems. Exact project grades and
                  thicknesses are confirmed against engineering assessments and supplier datasheets.
                </p>
              </div>
              <a
                href="#products"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('products');
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#7DD3FC] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Inspect Geomembrane &amp; Poly Lock Products</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#0B1E2E]/90 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[660px]">
                <thead>
                  <tr className="border-b border-white/15 text-xs sm:text-sm font-display">
                    <th className="py-4 px-5 font-semibold text-white">Engineering Factor</th>
                    <th className="py-4 px-5 font-semibold text-[#7DD3FC]">HDPE Geomembrane</th>
                    <th className="py-4 px-5 font-semibold text-[#4FD1C5]">LLDPE Geomembrane</th>
                    <th className="py-4 px-5 font-semibold text-[#86EFAC]">PVC Geomembrane</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm text-slate-200">
                  {MATERIAL_COMPARISON_ROWS.map((row) => (
                    <tr key={row.property} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-white">{row.property}</td>
                      <td className="py-3.5 px-5">{row.hdpe}</td>
                      <td className="py-3.5 px-5">{row.lldpe}</td>
                      <td className="py-3.5 px-5">{row.pvc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SectionContactStrip
            topic="Lining Technology & Seam Testing"
            onInquireTopic={onInquireTopic}
            variant="dark"
          />
        </div>
      </section>

      {/* 05. PRODUCTS SECTION (Material Catalog + Client Product Reports) */}
      <section id="products" className="perf-section py-20 lg:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Material Catalog &amp; Client Product Reports
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                Engineered Materials for Water &amp; Infrastructure Protection
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#516270] leading-relaxed">
                Inspect each containment material below, submit a direct product requirement report,
                or forward your specifications straight to{' '}
                <a
                  href={buildYahooComposeUrl(
                    'Product Inquiry — ENVIRO ENGINEERS',
                    'Hello ENVIRO ENGINEERS,\n\nI would like pricing and thickness recommendations for:'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
                >
                  {SITE_CONFIG.email}
                </a>{' '}
                or{' '}
                <a
                  href={buildGmailComposeUrl(
                    'Product Inquiry — ENVIRO ENGINEERS',
                    'Hello ENVIRO ENGINEERS,\n\nI would like pricing and thickness recommendations for:'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
                >
                  {SITE_CONFIG.secondaryEmail}
                </a>
                .{' '}
                <a
                  href="#applications"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('applications');
                  }}
                  className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
                >
                  Explore sector applications →
                </a>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => openReportModalForProduct(PRODUCTS_DATA[0].name)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#176B87] hover:bg-[#102B3F] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Order / Product Report</span>
              </button>

              <div className="flex items-center gap-1.5 p-1 bg-[#F4F7F8] rounded-lg w-fit flex-wrap border border-slate-200">
                {PRODUCT_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProductFilter(cat)}
                    className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      productFilter === cat
                        ? 'bg-[#102B3F] text-white font-semibold'
                        : 'text-[#516270] hover:text-[#102B3F]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {filteredProducts.map((product, idx) => {
              const whatsappProductUrl = `https://wa.me/923004864923?text=${encodeURIComponent(
                `Hello ENVIRO ENGINEERS, I would like information and a product report quote regarding ${product.name}.`
              )}`;
              const yahooProductUrl = buildYahooComposeUrl(
                `Product Report & Quote Request: ${product.name}`,
                `Hello ENVIRO ENGINEERS,\n\nPlease share specifications and pricing for ${product.name}.\n\nVillage / City:\nPond or Canal Area:\nPhone Number:`
              );

              return (
                <Reveal key={product.id} delayMs={idx * 40} variant="scale">
                  <article className="ee-card-lift rounded-2xl border border-slate-200 bg-[#F4F7F8]/60 overflow-hidden hover:border-[#176B87]/40 hover:shadow-md">
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-5 min-h-[250px] lg:min-h-[340px]">
                        <ProductSchematic product={product} className="h-full w-full" />
                      </div>

                      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#516270]">
                            <span className="font-semibold text-[#176B87]">{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.polymerType}</span>
                          </div>

                          <h3 className="mt-2 font-display text-2xl font-bold text-[#102B3F]">
                            {product.name}
                          </h3>
                          <p className="mt-2.5 text-sm sm:text-base text-[#516270] leading-relaxed">
                            {product.overview}
                          </p>

                          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-slate-100">
                            <div>
                              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#102B3F]">
                                General Properties
                              </h4>
                              <ul className="mt-2 space-y-1.5 text-sm text-[#516270]">
                                {product.properties.slice(0, 3).map((prop) => (
                                  <li key={prop} className="flex items-start gap-2">
                                    <CheckCircle2
                                      className="w-4 h-4 text-[#138A8A] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{prop}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#102B3F]">
                                Common Applications
                              </h4>
                              <ul className="mt-2 space-y-1.5 text-sm text-[#516270]">
                                {product.applications.slice(0, 3).map((app) => (
                                  <li key={app} className="flex items-start gap-2">
                                    <CheckCircle2
                                      className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{app}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2.5 sm:gap-3">
                          <button
                            type="button"
                            onClick={() => openReportModalForProduct(product.name)}
                            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <FileText className="w-4 h-4" aria-hidden="true" />
                            <span>Order / Product Report</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProduct(product);
                              trackProductView(product.name, 'card_modal');
                            }}
                            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <span>Product Details</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <a
                            href={whatsappProductUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs sm:text-sm font-semibold transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={yahooProductUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-[#F4F7F8] text-[#102B3F] text-xs sm:text-sm font-semibold transition-colors"
                          >
                            <Mail className="w-4 h-4 text-[#176B87]" aria-hidden="true" />
                            <span>Yahoo Mail</span>
                          </a>
                          <Link
                            to={PRODUCT_SPEC_LINKS[product.id].path}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4 ml-auto"
                          >
                            <span>{PRODUCT_SPEC_LINKS[product.id].label}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <SectionContactStrip
            topic="Geomembrane Products & Material Reports"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="single-product-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="ee-modal-enter w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-[#102B3F] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#7DD3FC] font-medium">
                  {activeProduct.category} · {activeProduct.polymerType}
                </p>
                <h2 id="single-product-modal-title" className="mt-1 font-display text-2xl font-bold">
                  {activeProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Close product dialog"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm text-[#516270]">
              <p className="text-base text-[#102B3F] leading-relaxed">{activeProduct.overview}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2.5">
                    General Properties
                  </h3>
                  <ul className="space-y-2">
                    {activeProduct.properties.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#138A8A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2.5">
                    Common Applications
                  </h3>
                  <ul className="space-y-2">
                    {activeProduct.applications.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200">
                <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2">
                  Selection Considerations
                </h3>
                <ul className="space-y-1.5">
                  {activeProduct.considerations.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F7F8] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openReportModalForProduct(activeProduct.name)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Product Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = activeProduct.name;
                    setActiveProduct(null);
                    onInquireTopic(name);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Inquire via Contact Form
                </button>
                <Link
                  to={PRODUCT_SPEC_LINKS[activeProduct.id].path}
                  onClick={() => setActiveProduct(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 hover:bg-white text-[#102B3F] text-xs font-semibold transition-colors"
                >
                  <span>Full Specification Page</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <a
                href={`https://wa.me/923004864923?text=${encodeURIComponent(
                  `Hello ENVIRO ENGINEERS, I would like information on ${activeProduct.name}.`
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

      {/* Client Product Request Submission Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-report-modal-title"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="ee-modal-enter w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-[#102B3F] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#7DD3FC] font-semibold uppercase tracking-wider">
                  Direct Engineering &amp; Quote Request
                </p>
                <h2 id="product-report-modal-title" className="mt-1 font-display text-xl sm:text-2xl font-bold">
                  Submit Product Request
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label="Close product report modal"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7 overflow-y-auto">
                <form onSubmit={handleReportWhatsAppSubmit} noValidate className="space-y-4">
                  <p className="text-xs sm:text-sm text-[#516270]">
                    Enter your pond, canal, or structural waterproofing requirements below and send directly via WhatsApp (
                    <strong className="text-[#102B3F]">{SITE_CONFIG.whatsappDisplay}</strong>) or Email (
                    <strong className="text-[#102B3F]">{SITE_CONFIG.email}</strong> /{' '}
                    <strong className="text-[#102B3F]">{SITE_CONFIG.secondaryEmail}</strong>).
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="report-product"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Product Selected <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="report-product"
                        value={reportProductName}
                        onChange={(e) => setReportProductName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      >
                        {PRODUCTS_DATA.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="report-area"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Pond / Site Size or Roll Qty
                      </label>
                      <input
                        id="report-area"
                        type="text"
                        value={reportQuantityOrArea}
                        onChange={(e) => setReportQuantityOrArea(e.target.value)}
                        placeholder="e.g. 120ft x 80ft pond, or 5 rolls"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="report-name"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="report-name"
                        type="text"
                        value={reportName}
                        onChange={(e) => {
                          setReportName(e.target.value);
                          if (reportErrors.name) setReportErrors((prev) => ({ ...prev, name: '' }));
                        }}
                        aria-invalid={Boolean(reportErrors.name)}
                        placeholder="Your full name"
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                          reportErrors.name ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                        }`}
                      />
                      {reportErrors.name && (
                        <p className="mt-1 text-xs text-red-600">{reportErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="report-company"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Farm / Company <span className="text-[#516270] font-normal">(optional)</span>
                      </label>
                      <input
                        id="report-company"
                        type="text"
                        value={reportCompany}
                        onChange={(e) => setReportCompany(e.target.value)}
                        placeholder="Farm, orchard, or company name"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="report-phone"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Phone / WhatsApp <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="report-phone"
                        type="tel"
                        value={reportPhone}
                        onChange={(e) => {
                          setReportPhone(e.target.value);
                          if (reportErrors.phone) setReportErrors((prev) => ({ ...prev, phone: '' }));
                        }}
                        aria-invalid={Boolean(reportErrors.phone)}
                        placeholder="0300 0000000"
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                          reportErrors.phone ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                        }`}
                      />
                      {reportErrors.phone && (
                        <p className="mt-1 text-xs text-red-600">{reportErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="report-email"
                        className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                      >
                        Your Email <span className="text-[#516270] font-normal">(optional)</span>
                      </label>
                      <input
                        id="report-email"
                        type="email"
                        value={reportEmail}
                        onChange={(e) => {
                          setReportEmail(e.target.value);
                          if (reportErrors.email) setReportErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        aria-invalid={Boolean(reportErrors.email)}
                        placeholder="name@yahoo.com"
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                          reportErrors.email ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                        }`}
                      />
                      {reportErrors.email && (
                        <p className="mt-1 text-xs text-red-600">{reportErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="report-location"
                      className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                    >
                      Village / City / Site Location <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="report-location"
                      type="text"
                      value={reportLocation}
                      onChange={(e) => {
                        setReportLocation(e.target.value);
                        if (reportErrors.location) setReportErrors((prev) => ({ ...prev, location: '' }));
                      }}
                      aria-invalid={Boolean(reportErrors.location)}
                      placeholder="e.g. Sargodha, Multan, Chakwal, Bahawalpur"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                        reportErrors.location ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                      }`}
                    />
                    {reportErrors.location && (
                      <p className="mt-1 text-xs text-red-600">{reportErrors.location}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="report-message"
                      className="block text-xs font-semibold text-[#102B3F] mb-1.5"
                    >
                      Site Conditions &amp; Product Notes <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="report-message"
                      rows={3}
                      value={reportMessage}
                      onChange={(e) => {
                        setReportMessage(e.target.value);
                        if (reportErrors.message) setReportErrors((prev) => ({ ...prev, message: '' }));
                      }}
                      aria-invalid={Boolean(reportErrors.message)}
                      placeholder="Describe soil type (sandy/rocky/clay), desired liner thickness, or installation help needed..."
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#176B87] ${
                        reportErrors.message ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                      }`}
                    />
                    {reportErrors.message && (
                      <p className="mt-1 text-xs text-red-600">{reportErrors.message}</p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs text-[#516270] space-y-2.5">
                    <p className="text-[#102B3F] leading-relaxed">
                      <strong className="font-semibold">No Hidden Charges · Essential Details Only:</strong>{' '}
                      Quotations itemize roll area, thickness grade, freight, installation, and taxes upfront.
                    </p>
                    <label htmlFor="report-consent" className="flex items-start gap-2.5 cursor-pointer text-[#102B3F]">
                      <input
                        id="report-consent"
                        type="checkbox"
                        checked={reportConsentAccepted}
                        onChange={(e) => {
                          setReportConsentAccepted(e.target.checked);
                          if (reportErrors.consent) {
                            setReportErrors((prev) => ({ ...prev, consent: '' }));
                          }
                        }}
                        aria-invalid={Boolean(reportErrors.consent)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#176B87] focus:ring-[#176B87] shrink-0 cursor-pointer"
                      />
                      <span className="leading-relaxed">
                        I consent to ENVIRO ENGINEERS processing these project details to reply with a quote,
                        and acknowledge the{' '}
                        <Link
                          to="/privacy-policy"
                          onClick={() => setReportModalOpen(false)}
                          className="text-[#176B87] font-semibold underline hover:text-[#102B3F]"
                        >
                          Privacy Policy
                        </Link>
                        ,{' '}
                        <Link
                          to="/terms-and-conditions"
                          onClick={() => setReportModalOpen(false)}
                          className="text-[#176B87] font-semibold underline hover:text-[#102B3F]"
                        >
                          Terms &amp; Conditions
                        </Link>
                        , and{' '}
                        <Link
                          to="/refund-policy"
                          onClick={() => setReportModalOpen(false)}
                          className="text-[#176B87] font-semibold underline hover:text-[#102B3F]"
                        >
                          Refund Policy
                        </Link>
                        . <span className="text-red-600">*</span>
                      </span>
                    </label>
                    {reportErrors.consent && (
                      <p className="text-xs text-red-600 pl-6">{reportErrors.consent}</p>
                    )}
                  </div>

                  <div className="pt-2 space-y-3">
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
                            onClick={() => setReportEmailChoice(opt.id)}
                            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                              reportEmailChoice === opt.id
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

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Send Request via WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleReportEmailSubmit}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Submit via Email</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setReportModalOpen(false)}
                        className="text-xs font-medium text-[#516270] hover:text-[#102B3F] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    {reportActionNotice && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="p-3.5 rounded-xl bg-[#F4F7F8] border border-slate-200 text-xs sm:text-sm text-[#102B3F] space-y-2"
                      >
                        <div className="flex items-start gap-2">
                          <Info className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            {reportActionNotice.method === 'whatsapp'
                              ? 'Your WhatsApp message is ready—please review the prefilled details in WhatsApp and press Send. Your form details remain preserved here.'
                              : `Your email draft is ready for ${reportActionNotice.recipientLabel}—please review and press Send in your email app. Your form details remain preserved here.`}
                          </span>
                        </div>
                        <div className="pl-6 flex flex-wrap items-center gap-3 text-xs font-semibold">
                          <a
                            href={reportActionNotice.url}
                            target={reportActionNotice.method === 'whatsapp' ? '_blank' : undefined}
                            rel={reportActionNotice.method === 'whatsapp' ? 'noopener noreferrer' : undefined}
                            className="text-[#176B87] underline hover:text-[#102B3F]"
                          >
                            {reportActionNotice.method === 'whatsapp'
                              ? 'Open WhatsApp'
                              : 'Open Email App'}
                          </a>
                          {reportActionNotice.yahooUrl && (
                            <a
                              href={reportActionNotice.yahooUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#6001D2] underline hover:text-[#102B3F]"
                            >
                              Open Yahoo Webmail
                            </a>
                          )}
                          {reportActionNotice.gmailUrl && (
                            <a
                              href={reportActionNotice.gmailUrl}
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
      )}
    </>
  );
}
