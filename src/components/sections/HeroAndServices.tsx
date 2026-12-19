import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Film,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  X,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { LazyGoogleMap } from '../LazyGoogleMap';
import { SectionContactStrip } from '../SectionContactStrip';
import { CapabilitiesMarquee } from '../CapabilitiesMarquee';
import { MEDIA_REGISTRY, SITE_CONFIG, buildGmailComposeUrl, buildYahooComposeUrl } from '../../data/siteConfig';
import {
  PAKISTAN_TERRAIN_CRITERIA,
  PAKISTAN_WATER_PROTECTION_POINTS,
  PRODUCTS_DATA,
  ServiceItem,
  SERVICES_DATA,
} from '../../data/engineeringData';
import { trackServiceView } from '../../utils/analytics';

interface HeroAndServicesProps {
  onNavigateSection: (sectionId: string) => void;
  onInquireTopic: (topic: string) => void;
}

const UPLOADED_FIELD_GALLERY = [
  {
    id: 'real-orchard',
    label: 'Orchard Reservoir · Pakistan',
    caption: 'Farm water pond preserving canal turns for citrus & fruit orchards',
    src: MEDIA_REGISTRY.images.fieldOrchardPond,
    alt: 'Rural citrus orchard water reservoir in Pakistan lined with HDPE geomembrane',
    cropTop: true,
  },
  {
    id: 'real-village-welder',
    label: 'Rural Village Liner & Welder',
    caption: 'Field thermal welding crew sealing multi-acre village storage basin',
    src: MEDIA_REGISTRY.images.fieldVillagePondWelder,
    alt: 'Rural Pakistani agricultural reservoir lined with HDPE and welding equipment on berm',
    cropTop: false,
  },
  {
    id: 'real-industrial-pond',
    label: 'Excavated Containment Pond',
    caption: 'Heavy-duty polyethylene containment basin eliminating soil seepage',
    src: MEDIA_REGISTRY.images.fieldIndustrialPond,
    alt: 'Excavated trapezoidal water containment basin lined in black HDPE',
    cropTop: false,
  },
  {
    id: 'real-channel-view',
    label: 'Canal & Watercourse Lining',
    caption: 'Trapezoidal village khala & distributary lined for zero percolation loss',
    src: MEDIA_REGISTRY.images.fieldTrapezoidalChannelSmall,
    alt: 'Trapezoidal agricultural canal lined cleanly with black HDPE geomembrane',
    cropTop: false,
  },
];

export function HeroAndServices({
  onNavigateSection,
  onInquireTopic,
}: HeroAndServicesProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const slides = MEDIA_REGISTRY.heroSlides;

  // Multi-video showcase moved early into Homepage Flow (#video right after #home)
  const videoReels = MEDIA_REGISTRY.videoReels;
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [reelSlideIndex, setReelSlideIndex] = useState(0);
  const [reelAutoPlaying, setReelAutoPlaying] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeReel = videoReels[activeReelIndex] ?? videoReels[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextIdx = (activeSlide + 1) % slides.length;
    const preloadNext = new window.Image();
    preloadNext.src = slides[nextIdx].src;
  }, [activeSlide, slides]);

  useEffect(() => {
    if (!selectedService) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedService]);

  useEffect(() => {
    setVideoPlaying(false);
    setVideoError(false);
    setReelSlideIndex(0);
    setReelAutoPlaying(true);
  }, [activeReelIndex]);

  useEffect(() => {
    if (activeReel.videoSrc || !reelAutoPlaying || activeReel.reelSlides.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setReelSlideIndex((prev) => (prev + 1) % activeReel.reelSlides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [activeReel, reelAutoPlaying]);

  const handlePlayVideo = () => {
    setVideoError(false);
    setVideoPlaying(true);
    window.setTimeout(() => {
      videoRef.current?.play().catch(() => {
        // Native video controls allow manual playback if browser blocks autoplay
      });
    }, 60);
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <>
      {/* 01. CINEMATIC HERO SLIDESHOW */}
      <section
        id="home"
        className="relative min-h-[92vh] lg:min-h-[96vh] flex items-center bg-[#102B3F] text-white overflow-hidden"
      >
        <div className="absolute inset-0">
          {slides.map((slide, index) => {
            const isActive = index === activeSlide;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  width={1376}
                  height={768}
                  referrerPolicy="no-referrer"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className={`w-full h-full object-cover ${
                    slide.cropTop ? 'object-top scale-105' : 'object-center'
                  } ${isActive ? 'hero-kenburns' : ''}`}
                />
              </div>
            );
          })}
          {/* Sophisticated dark gradient scrim ensuring crisp contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#081725]/94 via-[#102B3F]/78 to-[#102B3F]/42 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081725]/88 via-transparent to-[#081725]/55 z-10" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-32 lg:pb-24">
          <div className="max-w-4xl">
            <p className="ee-hero-enter text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-[#7DD3FC] uppercase">
              ENVIRO ENGINEERS · Official Website · Lahore, Pakistan
            </p>

            {/* Stylish Editorial Hero Headline */}
            <h1 className="ee-hero-enter ee-hero-delay-1 mt-5 font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold tracking-tight text-white leading-[1.06] text-balance">
              <span className="block text-sm sm:text-base font-bold tracking-[0.14em] text-[#BAE6FD] uppercase mb-3">
                ENVIRO ENGINEERS — Industrial &amp; Environmental Engineering Supplier
              </span>
              Protecting{' '}
              <span className="relative inline-block italic font-bold text-[#7DD3FC]">
                Water
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-gradient-to-r from-[#38BDF8] to-[#138A8A]"
                />
              </span>
              .
              <br className="hidden sm:block" /> Preventing{' '}
              <span className="relative inline-block italic font-bold text-[#4FD1C5]">
                Leakage
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#176B87]"
                />
              </span>
              .
              <br className="hidden sm:block" /> Preserving Our{' '}
              <span className="relative inline-block italic font-bold text-[#86EFAC]">
                Future
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-gradient-to-r from-[#4ADE80] to-[#138A8A]"
                />
              </span>
              .
            </h1>

            <p className="ee-hero-enter ee-hero-delay-2 mt-7 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              ENVIRO ENGINEERS (Enviro Engineers Pakistan) is an industrial equipment supplier and
              environmental engineering solutions provider based on Model Town Link Road,
              Lahore—delivering HDPE, LLDPE, and PVC geomembranes, geotextiles, Poly Lock systems,
              geomembrane installation, water conservation, wastewater containment, structural
              waterproofing, and fresh water storage nationwide.
            </p>

            <div className="ee-hero-enter ee-hero-delay-3 mt-8 flex flex-wrap items-center gap-3 sm:gap-3.5">
              <a
                href="#services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('services');
                }}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-sm font-semibold shadow-lg shadow-[#0B1E2E]/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Solutions</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-lg bg-white/12 hover:bg-white/22 border border-white/30 backdrop-blur-xs text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Discuss Your Project</span>
                <ArrowUpRight className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
              </a>
              <a
                href="#office-location"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('office-location');
                }}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg bg-white/8 hover:bg-white/18 border border-white/20 backdrop-blur-xs text-slate-100 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                <span>Lahore Office &amp; Map</span>
              </a>
              <a
                href={SITE_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
              </a>
            </div>

            {/* Pinned Direct Engineering Lines + Yahoo & Gmail in Hero */}
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5 text-[#7DD3FC] font-semibold">
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call:</span>
              </span>
              {SITE_CONFIG.phones.map((phone, index) => (
                <span key={phone.display} className="inline-flex items-center gap-3">
                  <a
                    href={phone.href}
                    className="font-mono-tech font-semibold text-white hover:text-[#7DD3FC] underline decoration-white/30 underline-offset-4 transition-colors"
                  >
                    {phone.display}
                  </a>
                  {index === 0 && (
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                  )}
                </span>
              ))}
              <span className="text-slate-400" aria-hidden="true">
                |
              </span>
              <a
                href={buildYahooComposeUrl(
                  'Website Inquiry — ENVIRO ENGINEERS',
                  'Hello ENVIRO ENGINEERS,\n\nI would like to discuss a water storage or geomembrane project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#BAE6FD] hover:text-white font-medium underline decoration-white/25 underline-offset-4 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{SITE_CONFIG.email}</span>
              </a>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <a
                href={buildGmailComposeUrl(
                  'Website Inquiry — ENVIRO ENGINEERS',
                  'Hello ENVIRO ENGINEERS,\n\nI would like to discuss a water storage or geomembrane project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#BAE6FD] hover:text-white font-medium underline decoration-white/25 underline-offset-4 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{SITE_CONFIG.secondaryEmail}</span>
              </a>
            </div>
            {/* Business Classification & Operational Standards Strip */}
            <div className="ee-hero-enter ee-hero-delay-4 mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="ee-card-lift rounded-xl border border-white/15 hover:border-[#7DD3FC]/45 bg-[#081725]/65 backdrop-blur-xs px-4 py-3">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                  01 · Material Supply
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                  HDPE · LLDPE · PVC · Geotextile · Poly Lock
                </p>
              </div>
              <div className="ee-card-lift rounded-xl border border-white/15 hover:border-[#4FD1C5]/45 bg-[#081725]/65 backdrop-blur-xs px-4 py-3">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#4FD1C5]">
                  02 · Field Installation
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                  Hot-Wedge &amp; Extrusion Seam Welding
                </p>
              </div>
              <div className="ee-card-lift rounded-xl border border-white/15 hover:border-[#86EFAC]/45 bg-[#081725]/65 backdrop-blur-xs px-4 py-3">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
                  03 · Seam Inspection QA
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                  Air-Channel Pressure &amp; Vacuum-Box Tests
                </p>
              </div>
              <div className="ee-card-lift rounded-xl border border-white/15 hover:border-[#BAE6FD]/45 bg-[#081725]/65 backdrop-blur-xs px-4 py-3">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
                  04 · Maintenance Care
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                  Seam Repair, Pipe Boots &amp; Liner Servicing
                </p>
              </div>
            </div>
          </div>

          {/* Slideshow Navigation Bar */}
          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-200">
                <span className="font-mono-tech text-[#7DD3FC]">
                  0{activeSlide + 1} / 0{slides.length}
                </span>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-white">{slides[activeSlide].caption}</span>
              </div>
              <div className="h-[2px] w-48 rounded-full bg-white/15 overflow-hidden" aria-hidden="true">
                <div
                  key={activeSlide}
                  className="ee-slide-progress h-full w-full bg-gradient-to-r from-[#38BDF8] to-[#2DD4BF]"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    aria-label={`Show slide ${idx + 1}: ${slide.caption}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeSlide
                        ? 'w-8 bg-[#138A8A]'
                        : 'w-2.5 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous slide"
                  className="p-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next slide"
                  className="p-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <a
          href="#capabilities"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('capabilities');
          }}
          aria-label="Scroll to engineering capabilities and field videos"
          className="ee-float-slow hidden md:inline-flex items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>Scroll</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* 01B. CONTINUOUS ENGINEERING CAPABILITIES MARQUEE */}
      <CapabilitiesMarquee onNavigateSection={onNavigateSection} />

      {/* 02. EARLY FIELD VIDEO & ENGINEERING REELS SHOWCASE (Positioned right after Capabilities) */}
      <section id="video" className="perf-section py-20 lg:py-24 bg-[#102B3F] text-white relative overflow-hidden">
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#7DD3FC] uppercase">
              Field Video &amp; Visual Walkthroughs
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Engineering a Better Way to Protect Water Across Pakistan
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              See real Pakistani village ponds, lined agricultural canals, anchor-trench welding,
              and industrial containment basins in action.
            </p>
          </div>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Main 16:9 Video / Visual Walkthrough Player */}
              <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-white/15 bg-[#0B1E2E] shadow-2xl flex flex-col">
                <div className="relative aspect-video bg-black overflow-hidden">
                  {activeReel.videoSrc && !videoError ? (
                    !videoPlaying ? (
                      <>
                        <img
                          src={activeReel.posterSrc}
                          alt={activeReel.title}
                          width={1376}
                          height={768}
                          referrerPolicy="no-referrer"
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover object-top scale-105 opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2E]/92 via-[#0B1E2E]/40 to-transparent flex flex-col items-center justify-center p-6 text-center">
                          <button
                            type="button"
                            onClick={handlePlayVideo}
                            aria-label={`Play ${activeReel.title}`}
                            className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-[#138A8A] hover:bg-[#176B87] text-white flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-105 cursor-pointer"
                          >
                            <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                          </button>
                          <p className="mt-4 font-mono-tech text-xs text-[#7DD3FC]">
                            {activeReel.category} · {activeReel.durationLabel}
                          </p>
                          <p className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-white max-w-xl">
                            {activeReel.title}
                          </p>
                        </div>
                      </>
                    ) : (
                      <video
                        key={activeReel.id}
                        ref={videoRef}
                        src={activeReel.videoSrc}
                        poster={activeReel.posterSrc}
                        controls
                        playsInline
                        onError={() => {
                          setVideoError(true);
                          setVideoPlaying(false);
                        }}
                        className="w-full h-full object-contain bg-black"
                      >
                        Your browser does not support video playback.
                      </video>
                    )
                  ) : (
                    /* Multi-Slide Interactive Field Walkthrough Reel */
                    <>
                      {activeReel.reelSlides.map((slideSrc, slideIdx) => {
                        const isVisible = slideIdx === reelSlideIndex;
                        return (
                          <img
                            key={slideSrc}
                            src={slideSrc}
                            alt={`${activeReel.title} — frame ${slideIdx + 1}`}
                            width={1376}
                            height={768}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
                              isVisible
                                ? 'opacity-100 scale-100 z-0'
                                : 'opacity-0 scale-105 -z-10 pointer-events-none'
                            }`}
                          />
                        );
                      })}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2E]/95 via-[#0B1E2E]/25 to-[#0B1E2E]/45 z-10 flex flex-col justify-between p-4 sm:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-xs text-[#7DD3FC]">
                            {activeReel.category} · Frame 0{reelSlideIndex + 1} / 0
                            {activeReel.reelSlides.length}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setReelSlideIndex(
                                  (prev) =>
                                    (prev - 1 + activeReel.reelSlides.length) %
                                    activeReel.reelSlides.length
                                )
                              }
                              aria-label="Previous reel frame"
                              className="p-2 rounded-lg bg-[#0B1E2E]/75 hover:bg-[#176B87] border border-white/15 text-white transition-colors cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setReelAutoPlaying((p) => !p)}
                              aria-label={reelAutoPlaying ? 'Pause walkthrough reel' : 'Play walkthrough reel'}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#138A8A] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {reelAutoPlaying ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Play</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReelSlideIndex(
                                  (prev) => (prev + 1) % activeReel.reelSlides.length
                                )
                              }
                              aria-label="Next reel frame"
                              className="p-2 rounded-lg bg-[#0B1E2E]/75 hover:bg-[#176B87] border border-white/15 text-white transition-colors cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                            {activeReel.title}
                          </h3>
                          <div className="mt-3 flex items-center gap-1.5">
                            {activeReel.reelSlides.map((s, idx) => (
                              <button
                                key={s}
                                type="button"
                                aria-label={`Jump to frame ${idx + 1}`}
                                onClick={() => setReelSlideIndex(idx)}
                                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                  idx === reelSlideIndex
                                    ? 'flex-[2] bg-[#4FD1C5]'
                                    : 'flex-1 bg-white/30 hover:bg-white/60'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-5 sm:p-6 bg-[#0B1E2E] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-xl">
                    <p className="font-display text-base font-bold text-white">{activeReel.title}</p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {activeReel.description}
                    </p>
                  </div>
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onInquireTopic(activeReel.title);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#7DD3FC] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Discuss Similar Scope</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Column: Selectable Engineering Reels Playlist */}
              <div className="lg:col-span-4 flex flex-col gap-3">
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    Select Video / Field Reel ({videoReels.length})
                  </span>
                  <Film className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                </div>

                {videoReels.map((reel, idx) => {
                  const isSelected = idx === activeReelIndex;
                  return (
                    <button
                      key={reel.id}
                      type="button"
                      onClick={() => setActiveReelIndex(idx)}
                      className={`group text-left p-3 rounded-xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#176B87]/30 border-[#7DD3FC] shadow-md'
                          : 'bg-[#0B1E2E]/75 border-white/10 hover:bg-[#0B1E2E] hover:border-white/30'
                      }`}
                    >
                      <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-black shrink-0 border border-white/10">
                        <img
                          src={reel.posterSrc}
                          alt={reel.title}
                          width={640}
                          height={360}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                            idx === 0 ? 'object-top scale-110' : ''
                          }`}
                        />
                        <div className="absolute inset-0 bg-[#0B1E2E]/40 flex items-center justify-center">
                          <Play
                            className={`w-4 h-4 ${
                              isSelected ? 'text-[#7DD3FC]' : 'text-white/90'
                            } fill-current`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-mono-tech text-[11px] text-[#7DD3FC]">
                          0{idx + 1} · {reel.durationLabel}
                        </p>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-white leading-snug line-clamp-2">
                          {reel.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-300 truncate">
                          {reel.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <SectionContactStrip
            topic="Field Video & Reservoir Assessment"
            onInquireTopic={onInquireTopic}
            variant="dark"
          />
        </div>
      </section>

      {/* 03. HOMEPAGE STORY, REAL PAKISTANI VILLAGE FIELD VIEWS, 8-POINT GUIDE & LAHORE MAP */}
      <section id="brand-intro" className="perf-section py-20 lg:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 lg:space-y-24">
          {/* Part A: Simple, Clear Village-to-Industry Introduction */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <Reveal className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] lg:min-h-[500px] rounded-2xl overflow-hidden bg-[#102B3F] border border-slate-200 shadow-sm">
                <img
                  src={MEDIA_REGISTRY.images.thermalWeldingCrew}
                  alt="ENVIRO ENGINEERS field team welding HDPE geomembrane panels for water containment in Pakistan"
                  width={1376}
                  height={768}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#102B3F]/95 via-[#102B3F]/60 to-transparent text-white">
                  <p className="font-mono-tech text-xs text-[#7DD3FC] font-medium">
                    ENVIRO ENGINEERS · Lahore, Pakistan
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base font-semibold leading-snug">
                    Built so every farmer, village landowner, and engineer can see clearly how
                    water is saved and protected underground.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6 flex flex-col justify-center" delayMs={60}>
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                About ENVIRO ENGINEERS · Easy Village &amp; Farm Guide
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance leading-[1.15]">
                Engineering Water Protection Across Canals, Farms &amp; Villages in Pakistan
              </h2>

              <div className="mt-6 space-y-4 text-base text-[#516270] leading-relaxed">
                <p>
                  <strong className="text-[#102B3F]">ENVIRO ENGINEERS</strong> (Model Town Link Road,
                  Lahore) helps farmers, rural village communities, orchards, fisheries, and factories
                  stop wasting precious water. In simple terms: when you dig an earthen pond or canal
                  in Pakistani soil, water quickly soaks away into the ground. We seal that pond or
                  watercourse with heavy-duty black geomembrane sheets so every drop stays stored
                  cleanly above the earth.
                </p>
                <p>
                  Whether storing canal turn (warabandi) water for citrus orchards, running solar
                  tube-well drip irrigation, preventing canal khala seepage, or isolating dairy and
                  factory wastewater away from village drinking wells, our engineers match the exact
                  liner and weld it watertight on site.
                </p>
              </div>

              {/* Core Product Supply Overview */}
              <div className="mt-7 p-5 rounded-xl bg-[#F4F7F8] border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-[#102B3F]">
                    <Layers className="w-4 h-4 text-[#176B87]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold">
                      Core Engineering Materials We Supply &amp; Install
                    </h3>
                  </div>
                  <a
                    href="#products"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('products');
                    }}
                    className="text-xs font-semibold text-[#176B87] hover:text-[#102B3F] cursor-pointer whitespace-nowrap"
                  >
                    Products &amp; Reports →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2 text-xs text-[#516270]">
                  {PRODUCTS_DATA.map((prod) => {
                    const specHref =
                      prod.id === 'hdpe'
                        ? '/products/hdpe-geomembrane'
                        : prod.id === 'lldpe'
                          ? '/products/lldpe-geomembrane'
                          : prod.id === 'pvc'
                            ? '/products/pvc-geomembrane'
                            : prod.id === 'geotextile'
                              ? '/products/nonwoven-geotextile'
                              : '/services/geomembrane-installation';
                    return (
                      <div key={prod.id} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[#236B50] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>
                          <Link
                            to={specHref}
                            className="font-bold text-[#102B3F] hover:text-[#176B87] underline decoration-slate-300 underline-offset-2 transition-colors"
                          >
                            {prod.name}
                          </Link>{' '}
                          — {prod.category}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('services');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>View All 8 Services</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={SITE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* 4-Photo Real Pakistani Field Reference Gallery */}
          <div className="pt-12 border-t border-slate-200">
            <Reveal className="max-w-3xl mb-8">
              <p className="text-xs font-semibold tracking-wider text-[#236B50] uppercase">
                Real Field Reference Views · Village Pakistan
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#102B3F]">
                Actual Pond &amp; Canal Lining Conditions on Pakistani Farms
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#516270]">
                Inspect actual field layouts showing trapezoidal earthen cuts, orchard buffer
                ponds, and hot-wedge welding directly on rural Pakistani sites.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {UPLOADED_FIELD_GALLERY.map((item, idx) => (
                <Reveal key={item.id} delayMs={idx * 45} variant="scale">
                  <figure className="group ee-card-lift h-full flex flex-col rounded-xl border border-slate-200 bg-[#F4F7F8] overflow-hidden hover:border-[#176B87]/50 hover:shadow-md">
                    <div className="aspect-[4/3] overflow-hidden bg-[#102B3F]">
                      <img
                        src={item.src}
                        alt={item.alt}
                        width={640}
                        height={400}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                          item.cropTop ? 'object-top scale-105' : 'object-center'
                        }`}
                      />
                    </div>
                    <figcaption className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-mono-tech text-[11px] text-[#176B87] font-semibold">
                          0{idx + 1} · Field View
                        </p>
                        <h3 className="mt-1 font-display text-sm font-bold text-[#102B3F]">
                          {item.label}
                        </h3>
                        <p className="mt-1.5 text-xs text-[#516270] leading-relaxed">
                          {item.caption}
                        </p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Part B: Point-by-Point Detailed Breakdown With Unique Different-View Images */}
          <div className="pt-14 border-t border-slate-200">
            <Reveal className="max-w-3xl mb-12 lg:mb-16">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Point-by-Point Water Conservation Guide
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                How We Protect Water in Canals, Fields &amp; Villages Across Pakistan
              </h2>
              <p className="mt-4 text-base text-[#516270] leading-relaxed">
                Every stage below shows a different angle and purpose—explained clearly so anyone
                managing a farm pond, village watercourse, fishery, or industrial lagoon can see
                how seepage is eliminated.
              </p>
            </Reveal>

            <div className="space-y-14 lg:space-y-20">
              {PAKISTAN_WATER_PROTECTION_POINTS.map((point, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <Reveal key={point.number} delayMs={40} variant={isReversed ? 'right' : 'left'}>
                    <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-2xl border border-slate-200 bg-[#F4F7F8]/55 hover:border-[#176B87]/35 transition-colors p-5 sm:p-7 lg:p-9">
                      {/* Different-View Photograph */}
                      <div
                        className={`lg:col-span-6 ${
                          isReversed ? 'lg:order-2' : 'lg:order-1'
                        }`}
                      >
                        <div className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-[#102B3F] border border-slate-200 shadow-sm">
                          <img
                            src={point.image}
                            alt={point.imageAlt}
                            width={1376}
                            height={768}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                              point.cropTop ? 'object-top scale-105' : 'object-center'
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F]/85 via-transparent to-transparent" />
                          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-white">
                            <span className="font-mono-tech text-xs text-[#7DD3FC] font-semibold">
                              Point {point.number}
                            </span>
                            <span className="text-xs font-medium text-slate-100 text-right">
                              {point.viewLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Point-by-Point Technical Narrative */}
                      <div
                        className={`lg:col-span-6 ${
                          isReversed ? 'lg:order-1' : 'lg:order-2'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tech text-sm font-bold text-[#176B87]">
                            {point.number}
                          </span>
                          <span className="h-px flex-1 bg-slate-300 max-w-12" aria-hidden="true" />
                          <span className="text-xs font-semibold text-[#236B50] uppercase tracking-wider">
                            {point.viewLabel}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-2xl sm:text-[1.65rem] font-bold text-[#102B3F] leading-snug text-balance">
                          {point.title}
                        </h3>

                        <p className="mt-3 text-sm sm:text-base text-[#516270] leading-relaxed">
                          {point.summary}
                        </p>

                        <ul className="mt-5 space-y-2.5 text-sm text-[#102B3F]">
                          {point.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5">
                              <CheckCircle2
                                className="w-4 h-4 text-[#138A8A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span className="text-[#516270] leading-relaxed">{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                          <a
                            href="#contact"
                            onClick={(e) => {
                              e.preventDefault();
                              onInquireTopic(point.title);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#102B3F] hover:text-[#176B87] transition-colors cursor-pointer"
                          >
                            <span>Discuss This Solution</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </a>

                          <a
                            href={`https://wa.me/923004864923?text=${encodeURIComponent(
                              `Hello ENVIRO ENGINEERS, I would like details regarding: ${point.title}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B50] hover:text-[#1b543f] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* Part C: Pakistan Regional Terrain Criteria (Criteria 03 & 04 intentionally text-only per instructions) */}
          <div className="pt-14 border-t border-slate-200">
            <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold tracking-wider text-[#236B50] uppercase">
                  Field Criteria &amp; Regional Engineering Guide
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                  Matched to Pakistan&apos;s Soil Profiles, Canal Geometry &amp; Site Realities
                </h2>
                <p className="mt-3 text-base text-[#516270] leading-relaxed">
                  Simple selection criteria helping village landowners, farm managers, and plant
                  engineers pick the right lining system for every soil and water condition.
                </p>
              </div>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Request Site Evaluation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {PAKISTAN_TERRAIN_CRITERIA.map((item, idx) => (
                <Reveal key={item.code} delayMs={(idx % 2) * 50} variant="scale">
                  <article className="ee-card-lift group h-full flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-[#176B87]/50 hover:shadow-md">
                    {item.image ? (
                      <div className="relative aspect-[16/9] overflow-hidden bg-[#102B3F]">
                        <img
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          width={1376}
                          height={768}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                            item.cropTop ? 'object-top scale-105' : 'object-center'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F]/90 via-[#102B3F]/25 to-transparent" />
                        <div className="absolute bottom-3.5 left-5 right-5 text-white">
                          <p className="font-mono-tech text-[11px] text-[#7DD3FC] font-semibold">
                            {item.code} · {item.region}
                          </p>
                          <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold">
                            {item.title}
                          </h3>
                        </div>
                      </div>
                    ) : (
                      <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-[#102B3F] to-[#176B87] text-white border-b border-slate-200">
                        <p className="font-mono-tech text-[11px] text-[#7DD3FC] font-semibold">
                          {item.code} · {item.region}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold">{item.title}</h3>
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#102B3F]">
                            Site &amp; Soil Challenge
                          </p>
                          <p className="mt-1 text-[#516270] leading-relaxed">
                            {item.soilChallenge}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-slate-100">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#236B50]">
                            Recommended Containment System
                          </p>
                          <p className="mt-1 font-medium text-[#102B3F]">
                            {item.recommendedSystem}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                        <a
                          href="#contact"
                          onClick={(e) => {
                            e.preventDefault();
                            onInquireTopic(`${item.title} (${item.region})`);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] hover:text-[#102B3F] transition-colors cursor-pointer"
                        >
                          <span>Inquire About Criteria</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={`https://wa.me/923004864923?text=${encodeURIComponent(
                            `Hello ENVIRO ENGINEERS, I want guidance on ${item.title} (${item.region}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B50] hover:text-[#1b543f] transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Part D: HOMEPAGE LAHORE OFFICE & LIVE GOOGLE MAPS LOCATION */}
          <div id="office-location" className="pt-14 border-t border-slate-200">
            <Reveal>
              <div className="rounded-2xl border border-slate-200 bg-[#F4F7F8] overflow-hidden shadow-xs">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-[#102B3F] text-white flex flex-col justify-between space-y-6">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#7DD3FC] uppercase">
                        Head Office &amp; Visit Us
                      </p>
                      <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                        ENVIRO ENGINEERS — Lahore Office
                      </h2>
                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                        Meet our engineering desk in Lahore to inspect geomembrane samples, review
                        farm or canal measurements, and plan installation across any village or
                        industrial zone in Pakistan.
                      </p>
                    </div>

                    <div className="space-y-3.5 text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-1" aria-hidden="true" />
                        <p className="text-slate-100 leading-relaxed">{SITE_CONFIG.address}</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-1" aria-hidden="true" />
                        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono-tech">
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
                      <div className="flex items-start gap-3">
                        <Mail className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-1" aria-hidden="true" />
                        <div className="flex flex-col gap-1">
                          {SITE_CONFIG.emails.map((em) => (
                            <a
                              key={em.display}
                              href={em.href}
                              className="text-[#BAE6FD] hover:text-white transition-colors break-all"
                            >
                              {em.display}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <a
                        href={SITE_CONFIG.mapDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#176B87] hover:bg-[#138A8A] text-white text-xs font-semibold transition-colors"
                      >
                        <span>Open Google Maps Directions</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <a
                        href={SITE_CONFIG.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>WhatsApp Office</span>
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-7 min-h-[340px] sm:min-h-[400px] bg-[#F4F7F8]">
                    <LazyGoogleMap className="w-full h-full min-h-[340px] sm:min-h-[400px] bg-[#F4F7F8]" />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <SectionContactStrip
            topic="Pakistan Water Conservation & Site Visit"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* 04. SERVICES SECTION */}
      <section
        id="services"
        className="perf-section py-20 lg:py-28 bg-[#F4F7F8] bg-engineering-grid border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
              Engineering Services
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
              Complete Water Protection &amp; Environmental Engineering Solutions
            </h2>
            <p className="mt-4 text-base text-[#516270] leading-relaxed">
              Explore a comprehensive range of engineering solutions designed for water storage,
              containment, waterproofing, leakage prevention, and infrastructure protection.{' '}
              <a
                href="#products"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('products');
                }}
                className="font-semibold text-[#176B87] hover:text-[#102B3F] underline underline-offset-4"
              >
                Compare HDPE, LLDPE, PVC, Geotextile &amp; Poly Lock materials →
              </a>{' '}
              <span className="text-slate-400" aria-hidden="true">·</span>{' '}
              <Link
                to="/guides"
                className="font-semibold text-[#236B50] hover:text-[#102B3F] underline underline-offset-4"
              >
                Read Technical Guides →
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES_DATA.map((service, idx) => {
              const whatsappServiceUrl = `https://wa.me/923004864923?text=${encodeURIComponent(
                `Hello ENVIRO ENGINEERS, I would like to inquire about your ${service.title} services.`
              )}`;

              return (
                <Reveal key={service.id} delayMs={(idx % 4) * 40} variant="scale">
                  <article className="ee-card-lift group h-full flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-[#176B87]/50 hover:shadow-lg">
                    <div className="aspect-[4/3] overflow-hidden bg-[#102B3F]">
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        width={1376}
                        height={860}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="font-mono-tech text-xs text-[#176B87] font-semibold">
                        {service.number}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#102B3F] group-hover:text-[#176B87] transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-[#516270] leading-relaxed flex-1">
                        {service.summary}
                      </p>
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedService(service);
                            trackServiceView(service.title, 'card_modal');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#102B3F] hover:text-[#176B87] transition-colors cursor-pointer"
                        >
                          <span>Learn More</span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <a
                          href={whatsappServiceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp inquiry for ${service.title}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B50] hover:text-[#1b543f] transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* A-to-Z Service Classification & Maintenance Lifecycle */}
          <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                  A-to-Z Project Execution &amp; Maintenance Lifecycle
                </p>
                <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#102B3F] text-balance">
                  Structured From Site Classification to Long-Term Containment Care
                </h3>
                <p className="mt-2 text-sm text-[#516270] leading-relaxed">
                  Every project follows a clear five-stage engineering rhythm across material
                  classification, subgrade preparation, thermal installation, seam QA, and ongoing
                  liner maintenance.
                </p>
              </div>
              <Link
                to="/services/geomembrane-installation"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#176B87] hover:text-[#102B3F] whitespace-nowrap shrink-0"
              >
                <span>Full Installation &amp; QA Workflow</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  step: 'STEP 01',
                  title: 'Site Classification',
                  detail:
                    'Evaluate soil angularity, groundwater pressure, slope grade, UV exposure, and stored liquid chemistry.',
                  href: '/products/pit-liner',
                  linkLabel: 'Pit & Pond Liners',
                },
                {
                  step: 'STEP 02',
                  title: 'Material Selection',
                  detail:
                    'Specify HDPE, LLDPE, or PVC geomembrane sheets paired with nonwoven geotextile cushion & Poly Lock.',
                  href: '/hdpe-geomembrane-suppliers-pakistan',
                  linkLabel: 'Compare & Source',
                },
                {
                  step: 'STEP 03',
                  title: 'Subgrade & Anchoring',
                  detail:
                    'Compact stone-free earthwork, install geotextile protection, and excavate perimeter crest trenches.',
                  href: '/products/geotextile',
                  linkLabel: 'Geotextile Cushion',
                },
                {
                  step: 'STEP 04',
                  title: 'Welding & Seam QA',
                  detail:
                    'Execute dual-track hot-wedge fusion, extrusion pipe-boot seals, air-channel & vacuum-box checks.',
                  href: '/services/geomembrane-installation',
                  linkLabel: 'Seam Testing QA',
                },
                {
                  step: 'STEP 05',
                  title: 'Maintenance & Repair',
                  detail:
                    'Support periodic berm & anchor inspection, headwall re-sealing, patch repairs, and clean desilting.',
                  href: '/services/geomembrane-installer',
                  linkLabel: 'Installer Team',
                },
              ].map((stage) => (
                <div
                  key={stage.step}
                  className="flex flex-col justify-between p-4 rounded-xl bg-[#F4F7F8] border border-slate-200/80"
                >
                  <div>
                    <p className="font-mono-tech text-[11px] font-bold text-[#176B87]">
                      {stage.step}
                    </p>
                    <h4 className="mt-1.5 font-display text-base font-bold text-[#102B3F]">
                      {stage.title}
                    </h4>
                    <p className="mt-2 text-xs text-[#516270] leading-relaxed">{stage.detail}</p>
                  </div>
                  <Link
                    to={stage.href}
                    className="mt-4 pt-3 border-t border-slate-200/70 inline-flex items-center gap-1 text-xs font-semibold text-[#102B3F] hover:text-[#176B87] transition-colors"
                  >
                    <span>{stage.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <SectionContactStrip
            topic="Environmental Engineering & Lining Services"
            onInquireTopic={onInquireTopic}
          />
        </div>
      </section>

      {/* In-Page Service Specification Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="ee-modal-enter w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 sm:h-56 bg-[#102B3F] shrink-0">
              <img
                src={selectedService.image}
                alt={selectedService.imageAlt}
                width={1376}
                height={768}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B3F] via-[#102B3F]/45 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute top-4 right-4 p-2 rounded-lg bg-[#102B3F]/80 text-white hover:bg-[#102B3F] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <p className="font-mono-tech text-xs text-[#7DD3FC]">
                  Service {selectedService.number}
                </p>
                <h2 id="service-modal-title" className="mt-1 font-display text-2xl font-bold">
                  {selectedService.title}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm text-[#516270]">
              <p className="text-base text-[#102B3F] leading-relaxed">
                {selectedService.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2.5">
                    Typical Applications
                  </h3>
                  <ul className="space-y-2">
                    {selectedService.applications.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#176B87] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-sm font-bold text-[#102B3F] mb-2.5">
                    Engineering Benefits
                  </h3>
                  <ul className="space-y-2">
                    {selectedService.benefits.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#236B50] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F7F8] border border-slate-200">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#102B3F]">
                  Technical Considerations
                </h3>
                <p className="mt-1.5 text-sm text-[#516270] leading-relaxed">
                  {selectedService.technicalOverview}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F7F8] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const title = selectedService.title;
                  setSelectedService(null);
                  onInquireTopic(title);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#102B3F] hover:bg-[#176B87] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Request Consultation
              </button>
              <a
                href={`https://wa.me/923004864923?text=${encodeURIComponent(
                  `Hello ENVIRO ENGINEERS, I would like to discuss ${selectedService.title} for my project.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp · {SITE_CONFIG.whatsappDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
