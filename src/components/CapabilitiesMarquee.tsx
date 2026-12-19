import {
  ArrowRight,
  Building2,
  Droplets,
  Filter,
  FlaskConical,
  Layers,
  Lock,
  ShieldCheck,
  Sprout,
  Waves,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface CapabilityCardItem {
  id: string;
  title: string;
  subtitle: string;
  targetSection: string;
  icon: LucideIcon;
}

const ROW_ONE_CAPABILITIES: CapabilityCardItem[] = [
  {
    id: 'geomembrane-installation',
    title: 'Geomembrane Installation',
    subtitle: 'Hot Wedge & Extrusion Seams',
    targetSection: 'services',
    icon: Layers,
  },
  {
    id: 'pond-lining',
    title: 'Pond Lining',
    subtitle: 'Agricultural & Orchard Basins',
    targetSection: 'brand-intro',
    icon: Sprout,
  },
  {
    id: 'water-conservation',
    title: 'Water Conservation',
    subtitle: 'Seepage Prevention Systems',
    targetSection: 'services',
    icon: Droplets,
  },
  {
    id: 'wastewater-treatment',
    title: 'Wastewater Containment',
    subtitle: 'Effluent Lagoons & Clarifiers',
    targetSection: 'applications',
    icon: FlaskConical,
  },
  {
    id: 'polylock-systems',
    title: 'Poly Lock Anchoring',
    subtitle: 'Watertight Concrete Tie-Ins',
    targetSection: 'products',
    icon: Lock,
  },
  {
    id: 'leakage-prevention',
    title: 'Leakage Prevention',
    subtitle: 'Air-Channel Seam Verification',
    targetSection: 'technology',
    icon: ShieldCheck,
  },
];

const ROW_TWO_CAPABILITIES: CapabilityCardItem[] = [
  {
    id: 'membrane-installation',
    title: 'Membrane Waterproofing',
    subtitle: 'Polymeric Sheet & Concrete',
    targetSection: 'services',
    icon: Wrench,
  },
  {
    id: 'water-infrastructure',
    title: 'Water Infrastructure',
    subtitle: 'Canals, Tunnels & Civil Works',
    targetSection: 'applications',
    icon: Building2,
  },
  {
    id: 'water-filtration',
    title: 'Geotextile Protection',
    subtitle: 'Cushion, Separation & Drainage',
    targetSection: 'products',
    icon: Filter,
  },
  {
    id: 'fresh-water-storage',
    title: 'Fresh Water Storage',
    subtitle: 'Clean Reservoir Containment',
    targetSection: 'services',
    icon: Waves,
  },
  {
    id: 'rainwater-harvesting',
    title: 'Village & Farm Reservoirs',
    subtitle: 'Rainwater & Canal Storage',
    targetSection: 'projects',
    icon: Droplets,
  },
  {
    id: 'polymer-liners',
    title: 'HDPE · LLDPE · PVC',
    subtitle: 'Application-Matched Liners',
    targetSection: 'technology',
    icon: Layers,
  },
];

interface CapabilitiesMarqueeProps {
  onNavigateSection: (sectionId: string) => void;
}

export function CapabilitiesMarquee({ onNavigateSection }: CapabilitiesMarqueeProps) {
  const renderCard = (item: CapabilityCardItem, keyPrefix: string) => {
    const Icon = item.icon;
    return (
      <a
        key={`${keyPrefix}-${item.id}`}
        href={`#${item.targetSection}`}
        onClick={(e) => {
          e.preventDefault();
          onNavigateSection(item.targetSection);
        }}
        className="group ee-card-lift w-[300px] sm:w-[320px] shrink-0 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(16,43,63,0.03)] hover:border-[#176B87]/50 hover:shadow-md flex items-center justify-between gap-3.5 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-[#0A1F33] text-[#7DD3FC] flex items-center justify-center shrink-0 group-hover:bg-[#176B87] group-hover:text-white group-hover:scale-105 transition-all duration-200">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#102B3F] truncate">{item.title}</p>
            <p className="mt-0.5 text-xs text-[#516270] truncate">{item.subtitle}</p>
          </div>
        </div>
        <ArrowRight
          className="w-4 h-4 text-[#176B87] shrink-0 group-hover:translate-x-0.5 transition-transform"
          aria-hidden="true"
        />
      </a>
    );
  };

  return (
    <section
      id="capabilities"
      aria-label="Continuous Engineering Capabilities"
      className="py-12 sm:py-16 bg-[#F4F7F8] border-b border-slate-200/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
              Continuous Engineering Capabilities
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl lg:text-[2rem] font-extrabold tracking-tight text-[#102B3F] leading-tight text-balance">
              Complete Water Protection, Containment &amp; Infrastructure Scope
            </h2>
          </div>

          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('services');
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#102B3F] hover:text-[#176B87] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <span>Explore Full Engineering Scope</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Dual-row pause-on-hover horizontal marquee with smooth mist edge fades */}
      <div className="marquee-group relative space-y-4">
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-16 lg:w-28 z-10 bg-gradient-to-r from-[#F4F7F8] to-transparent"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 lg:w-28 z-10 bg-gradient-to-l from-[#F4F7F8] to-transparent"
        />
        <div className="flex w-max gap-4 animate-marquee-left">
          {ROW_ONE_CAPABILITIES.map((item) => renderCard(item, 'r1a'))}
          {ROW_ONE_CAPABILITIES.map((item) => renderCard(item, 'r1b'))}
        </div>
        <div className="flex w-max gap-4 animate-marquee-right">
          {ROW_TWO_CAPABILITIES.map((item) => renderCard(item, 'r2a'))}
          {ROW_TWO_CAPABILITIES.map((item) => renderCard(item, 'r2b'))}
        </div>
      </div>
    </section>
  );
}
