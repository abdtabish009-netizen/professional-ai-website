import { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS, SITE_CONFIG } from '../data/siteConfig';
import { APPLICATIONS_DATA, PRODUCTS_DATA, SERVICES_DATA } from '../data/engineeringData';
import { requestOpenCookieSettings } from '../utils/consent';

const PRODUCT_ROUTE_MAP: Record<string, string> = {
  hdpe: '/products/hdpe-geomembrane',
  lldpe: '/products/lldpe-geomembrane',
  pvc: '/products/pvc-geomembrane',
  geotextile: '/products/geotextile',
  polylock: '/services/geomembrane-installation',
};

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const handleAnchor = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onNavigateSection(id);
  };

  return (
      <footer className="relative bg-[#102B3F] text-slate-300 overflow-hidden border-t border-white/10">
        <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-65" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Introduction */}
            <div className="lg:col-span-4 space-y-5">
              <a
                href="#home"
                onClick={(e) => handleAnchor(e, 'home')}
                aria-label="ENVIRO ENGINEERS Back to top"
                className="inline-block"
              >
                <BrandLogo variant="light" />
              </a>
              <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
                Official website of ENVIRO ENGINEERS — industrial equipment and environmental
                engineering solutions supplier in Lahore, Pakistan providing HDPE, LLDPE &amp; PVC
                geomembranes, geotextiles, Poly Lock systems, geomembrane installation, water
                conservation, wastewater containment, structural waterproofing &amp; fresh water
                storage.
              </p>
              <p className="text-xs font-medium tracking-wide text-[#7DD3FC]">
                Protecting Water · Preventing Leakage · Preserving Our Future
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <a
                  href={SITE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp {SITE_CONFIG.whatsappDisplay}</span>
                </a>
                <a
                  href="#home"
                  onClick={(e) => handleAnchor(e, 'home')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to Top</span>
                </a>
              </div>
            </div>

            {/* Section Anchor Navigation */}
            <div className="lg:col-span-2">
              <h2 className="font-display text-sm font-semibold text-white tracking-wide mb-4">
                Sections
              </h2>
              <ul className="space-y-2.5 text-sm">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.id === 'home' ? '/' : `/#${item.id}`}
                      onClick={(e) => handleAnchor(e, item.id)}
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    to="/guides"
                    className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                  >
                    Engineering Guides
                  </Link>
                </li>
              </ul>
            </div>

            {/* Services, Products & Applications */}
            <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-7">
              <div>
                <h2 className="font-display text-sm font-semibold text-white tracking-wide mb-3">
                  Services &amp; Applications
                </h2>
                <ul className="space-y-2 text-sm">
                  {SERVICES_DATA.slice(0, 4).map((service) => (
                    <li key={service.id}>
                      <a
                        href="#services"
                        onClick={(e) => handleAnchor(e, 'services')}
                        className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                      >
                        {service.title}
                      </a>
                    </li>
                  ))}
                  {APPLICATIONS_DATA.slice(0, 2).map((app) => (
                    <li key={app.id}>
                      <a
                        href="#applications"
                        onClick={(e) => handleAnchor(e, 'applications')}
                        className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                      >
                        {app.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-display text-sm font-semibold text-white tracking-wide mb-3">
                  Products, Solutions &amp; Installation
                </h2>
                <ul className="space-y-2 text-sm">
                  {PRODUCTS_DATA.map((product) => {
                    const targetRoute = PRODUCT_ROUTE_MAP[product.id] ?? '/';
                    return (
                      <li key={product.id}>
                        <Link
                          to={targetRoute}
                          className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                        >
                          {product.name}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      to="/products/pit-liner"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      Pit Liner &amp; Pond Liner
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/products/nonwoven-geotextile"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      Nonwoven Geotextile
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/solutions/hdpe-waterproof-geomembrane"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      HDPE Waterproof Geomembrane
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/solutions/pvc-waterproofing-membrane"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      PVC Waterproofing Membrane
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/hdpe-geomembrane-suppliers-pakistan"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      HDPE Suppliers in Pakistan
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/services/geomembrane-installer"
                      className="text-slate-300 hover:text-[#7DD3FC] transition-colors"
                    >
                      Geomembrane Installer
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Contact Details */}
            <div className="lg:col-span-3 space-y-4">
              <h2 className="font-display text-sm font-semibold text-white tracking-wide">
                Lahore Office &amp; Contact
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">{SITE_CONFIG.companyName}</p>
                    <p className="mt-0.5 text-slate-200 leading-relaxed">{SITE_CONFIG.address}</p>
                    <a
                      href={SITE_CONFIG.mapDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#7DD3FC] hover:text-white transition-colors"
                    >
                      <span>Google Maps Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-1" aria-hidden="true" />
                  <div className="flex flex-col gap-1 font-mono-tech text-xs sm:text-sm">
                    {SITE_CONFIG.phones.map((phone) => (
                      <a
                        key={phone.display}
                        href={phone.href}
                        className="text-slate-200 hover:text-[#7DD3FC] transition-colors"
                      >
                        {phone.display}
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
                        className="text-slate-200 hover:text-[#7DD3FC] transition-colors break-all"
                      >
                        {em.display}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-white/10">
                  <ShieldCheck className="w-4 h-4 text-[#7DD3FC] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs text-slate-300 leading-relaxed space-y-0.5">
                    <p className="font-semibold text-white">Grievance &amp; Compliance Officer Desk</p>
                    <p>
                      +92 300 4864923 · {SITE_CONFIG.email}
                    </p>
                    <Link
                      to="/privacy-policy"
                      className="inline-block text-[#7DD3FC] hover:text-white underline transition-colors"
                    >
                      View Privacy &amp; Grievance Notice
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="pt-6 text-xs text-slate-400 text-center sm:text-left leading-relaxed border-b border-white/10 pb-5">
            Talab ki lining · Khala aur nehar seepage control · Pani ka tank waterproofing · Fish
            farm pond liner · HDPE geomembrane Lahore &amp; Pakistan · No hidden charges — itemized
            written quotes
          </p>

          <div className="pt-6 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p className="text-center lg:text-left">
              &copy; {new Date().getFullYear()} {SITE_CONFIG.companyName} — {SITE_CONFIG.address} All
              website content, engineering schematics &amp; media reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2">
              <Link to="/privacy-policy" className="hover:text-slate-200 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-slate-200 transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link to="/refund-policy" className="hover:text-slate-200 transition-colors">
                Refund Policy
              </Link>
              <button
                type="button"
                onClick={requestOpenCookieSettings}
                className="hover:text-slate-200 transition-colors cursor-pointer"
              >
                Cookie Settings
              </button>
              <Link to="/guides" className="hover:text-slate-200 transition-colors">
                Guides
              </Link>
              <Link to="/seo-intelligence" className="hover:text-slate-200 transition-colors">
                SEO Intelligence
              </Link>
            </div>
          </div>
        </div>
      </footer>
  );
}
