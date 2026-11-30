export interface AnchorNavItem {
  id: string;
  label: string;
  href: string;
}

export interface VideoReelItem {
  id: string;
  title: string;
  category: string;
  durationLabel: string;
  description: string;
  videoSrc: string | null;
  posterSrc: string;
  reelSlides: string[];
}

export const SITE_CONFIG = {
  companyName: 'ENVIRO ENGINEERS',
  tagline: 'Protecting Water. Preventing Leakage. Preserving Our Future.',
  locationLabel: 'Lahore, Pakistan',
  address: 'Office #MB 80, Zainab Tower, Model Town Link Road, Lahore, Pakistan.',
  phones: [
    { display: '0300 4864923', href: 'tel:+923004864923' },
    { display: '0347 4572062', href: 'tel:+923474572062' },
  ],
  email: 'engramajeed@yahoo.com',
  emailHref: 'mailto:engramajeed@yahoo.com',
  secondaryEmail: 'majeedasho@gmail.com',
  secondaryEmailHref: 'mailto:majeedasho@gmail.com',
  emails: [
    { display: 'engramajeed@yahoo.com', href: 'mailto:engramajeed@yahoo.com', provider: 'Yahoo' },
    { display: 'majeedasho@gmail.com', href: 'mailto:majeedasho@gmail.com', provider: 'Gmail' },
  ],
  whatsappDisplay: '+92 300 4864923',
  whatsappUrl:
    'https://wa.me/923004864923?text=Hello%20ENVIRO%20ENGINEERS%2C%20I%20would%20like%20to%20know%20more%20about%20your%20environmental%20engineering%20and%20water%20management%20solutions.',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Zainab%20Tower%2C%20Model%20Town%20Link%20Road%2C%20Lahore%2C%20Pakistan&t=&z=15&ie=UTF8&iwloc=&output=embed',
  mapDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Office+MB+80,+Zainab+Tower,+Model+Town+Link+Road,+Lahore,+Pakistan',
  businessHoursNote: 'Monday – Saturday · 09:00 AM – 06:00 PM (Consultation by Appointment)',
} as const;

export function buildYahooComposeUrl(subject: string, body: string): string {
  const params = new URLSearchParams({
    to: SITE_CONFIG.email,
    cc: SITE_CONFIG.secondaryEmail,
    subject,
    body,
  });
  return `https://compose.mail.yahoo.com/?${params.toString()}`;
}

export function buildGmailComposeUrl(subject: string, body: string): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: SITE_CONFIG.secondaryEmail,
    cc: SITE_CONFIG.email,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export const NAV_ITEMS: AnchorNavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'technology', label: 'Technology', href: '#technology' },
  { id: 'products', label: 'Products', href: '#products' },
  { id: 'applications', label: 'Applications', href: '#applications' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export interface SectionSeoMetadata {
  title: string;
  description: string;
}

export const SECTION_SEO_META: Record<string, SectionSeoMetadata> = {
  home: {
    title: 'ENVIRO ENGINEERS | Geomembrane & Pond Lining Pakistan',
    description:
      'ENVIRO ENGINEERS: HDPE, LLDPE & PVC geomembrane supplier in Pakistan for pond & canal lining, water conservation, fresh water storage & waterproofing.',
  },
  services: {
    title: 'Water Containment & Geomembrane Installation Services | ENVIRO ENGINEERS',
    description:
      'Waterproofing, canal lining, village pond lining, wastewater containment, fresh water storage, geotextile protection & geomembrane installation in Pakistan.',
  },
  technology: {
    title: 'Geomembrane Welding, Seam QA & Poly Lock Technology | ENVIRO ENGINEERS',
    description:
      'Dual-track hot-wedge thermal welding, extrusion fillet sealing, air-channel pressure testing, subgrade prep & Poly Lock concrete anchor technology.',
  },
  products: {
    title: 'HDPE, LLDPE, PVC Geomembranes, Geotextile & Poly Lock | ENVIRO ENGINEERS',
    description:
      'Explore HDPE liners, flexible LLDPE geomembranes, PVC waterproofing sheets, non-woven geotextiles & Poly Lock embeds supplied across Pakistan.',
  },
  applications: {
    title: 'Pond Lining, Canal, Industrial & Wastewater Applications | ENVIRO ENGINEERS',
    description:
      'Geomembrane containment solutions for agriculture, farm ponds, irrigation canals, fresh water reservoirs, industrial lagoons & construction waterproofing.',
  },
  projects: {
    title: 'Water Containment & Pond Lining Systems Portfolio | ENVIRO ENGINEERS',
    description:
      'Illustrative reservoir lining, rural village pond conservation, wastewater lagoon, canal seepage control & concrete waterproofing engineering models.',
  },
  about: {
    title: 'About ENVIRO ENGINEERS | Environmental Engineering Lahore Pakistan',
    description:
      'Lahore-based environmental engineering company specializing in water conservation systems, geomembrane containment, leakage prevention & site support.',
  },
  contact: {
    title: 'Contact ENVIRO ENGINEERS Lahore | Project Quotes & Product Reports',
    description:
      'Contact ENVIRO ENGINEERS at Zainab Tower, Model Town Link Road, Lahore via WhatsApp (0300 4864923), Yahoo Mail, Gmail, or our online project form.',
  },
};

export function isAutomatedCrawler(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (navigator.webdriver) return true;
  return /googlebot|google-inspectiontool|storebot-google|googleother|google-extended|adsbot-google|apis-google|mediapartners-google|bingbot|yandex|baiduspider|duckduckbot|slurp|applebot|facebot|twitterbot|linkedinbot|slackbot|lighthouse|pagespeed|chrome-lighthouse|headlesschrome/i.test(
    navigator.userAgent || ''
  );
}

export const MEDIA_REGISTRY = {
  heroSlides: [
    {
      id: 'orchard-pond-real',
      src: '/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp',
      alt: 'Orchard agricultural water reservoir in Pakistan lined with black HDPE geomembrane surrounded by citrus trees',
      caption: 'Village & Citrus Orchard Water Storage Pond (Field View)',
      cropTop: true,
    },
    {
      id: 'aerial-reservoir',
      src: '/src/assets/images/hero_aerial_reservoir_1795864004692.jpg',
      alt: 'Aerial view of an HDPE geomembrane-lined water reservoir in a natural landscape',
      caption: 'Aerial Geomembrane-Lined Water Reservoir',
      cropTop: false,
    },
    {
      id: 'village-misty-real',
      src: '/assets/aistudio/7_357961aa_c9fe0fad.webp',
      alt: 'Rural Pakistani village farm pond lined in black HDPE geomembrane with thermal welding equipment on berm',
      caption: 'Rural Village Farm Pond Welding & Installation (Pakistan)',
      cropTop: false,
    },
    {
      id: 'wastewater-infrastructure',
      src: '/src/assets/images/hero_wastewater_containment_1795864006085.jpg',
      alt: 'Industrial wastewater containment basin lined with black HDPE geomembrane and inlet piping',
      caption: 'Wastewater Containment Infrastructure',
      cropTop: false,
    },
  ],
  images: {
    aerialReservoir: '/src/assets/images/hero_aerial_reservoir_1795864004692.jpg',
    wastewaterFacility: '/src/assets/images/hero_wastewater_containment_1795864006085.jpg',
    freshwaterSolarPond: '/src/assets/images/hero_freshwater_storage_1795864005344.jpg',
    thermalWeldingCrew: '/src/assets/images/hero_geomembrane_installation_1795864007181.jpg',
    geotextileLayering: '/src/assets/images/service_geotextile_lining_1795864007174.jpg',
    waterproofingNew: '/src/assets/images/waterproofing_concrete_tank_new_1795884516694.jpg',
    canalConservation: '/src/assets/images/enviro_canal_water_conservation_1795864703737.jpg',
    leakageTestingQa: '/src/assets/images/enviro_leakage_testing_qa_1795864703762.jpg',
    evaporationPonds: '/src/assets/images/enviro_mining_evaporation_pond_1795864705183.jpg',
    aboutEngineersSite: '/src/assets/images/enviro_about_engineers_site_1795864704921.jpg',
    pakistanVillagePond: '/src/assets/images/pakistan_village_pond_lining_1795866385413.jpg',
    pakistanCanalLining: '/src/assets/images/pakistan_canal_seepage_lining_1795866385635.jpg',
    geomembraneRollsYard: '/src/assets/images/geomembrane_rolls_warehouse_1795866385134.jpg',
    extrusionWeldingDetail: '/src/assets/images/extrusion_welding_detail_1795866386364.jpg',
    fieldIndustrialPond: '/assets/aistudio/0_cad251a0_0513766b.webp',
    fieldOrchardPond: '/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp',
    fieldVillagePondWelder: '/assets/aistudio/7_357961aa_c9fe0fad.webp',
    fieldTrapezoidalChannelSmall: '/assets/aistudio/9_c0f61899_d49b75fc.webp',
    pkTrapezoidalCanal: '/src/assets/images/pk_trapezoidal_canal_lining_1795867071663.jpg',
    pkVillageFishPond: '/src/assets/images/pk_village_fish_farm_pond_1795867072962.jpg',
    pkAnchorTrench: '/src/assets/images/pk_anchor_trench_subgrade_1795867071862.jpg',
    pkDairyBiogasLagoon: '/src/assets/images/pk_dairy_biogas_lagoon_1795867073216.jpg',
    pkPotoharDam: '/src/assets/images/pk_potohar_rainwater_dam_1795867073834.jpg',
    pkConcreteHeadwall: '/src/assets/images/pk_concrete_headwall_inlet_1795867073940.jpg',
  },
  // Multi-video showcase reels: reel 1 plays the supplied field .mp4;
  // add more .mp4 paths to videoSrc below anytime to convert any walkthrough reel into native video.
  videoReels: [
    {
      id: 'field-solar-pond',
      title: 'Village & Solar-Pumped Agricultural Pond Lining',
      category: 'Field Footage',
      durationLabel: 'Field Clip',
      description:
        'Real-world field view of an excavated agricultural water storage pond in Pakistan lined with impermeable HDPE geomembrane and integrated with solar pumping.',
      videoSrc: '/assets/aistudio/WhatsApp_Video_2026-11-23_at_3.46.47_PM_ca87f127_ca87f127.mp4',
      posterSrc: '/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp',
      reelSlides: ['/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp'],
    },
    {
      id: 'canal-seepage-reel',
      title: 'Irrigation Canal & Farmland Water Conservation',
      category: 'Canal & Farm Reel',
      durationLabel: 'Visual Reel',
      description:
        'How geomembrane-lined distributaries and farm ponds stop percolation losses in sandy soils and preserve canal water across rural villages in Pakistan.',
      videoSrc: null,
      posterSrc: '/src/assets/images/pk_trapezoidal_canal_lining_1795867071663.jpg',
      reelSlides: [
        '/src/assets/images/pk_trapezoidal_canal_lining_1795867071663.jpg',
        '/assets/aistudio/7_357961aa_c9fe0fad.webp',
        '/src/assets/images/pk_potohar_rainwater_dam_1795867073834.jpg',
        '/src/assets/images/pk_village_fish_farm_pond_1795867072962.jpg',
      ],
    },
    {
      id: 'welding-qa-reel',
      title: 'Anchor Trenching, Hot-Wedge & Concrete Headwall Sealing',
      category: 'Installation QA',
      durationLabel: 'Visual Reel',
      description:
        'Step-by-step installation workflow showing perimeter anchor trenching, geotextile cushioning, dual-track wedge welding, and concrete headwall tie-ins.',
      videoSrc: null,
      posterSrc: '/src/assets/images/pk_anchor_trench_subgrade_1795867071862.jpg',
      reelSlides: [
        '/src/assets/images/pk_anchor_trench_subgrade_1795867071862.jpg',
        '/src/assets/images/hero_geomembrane_installation_1795864007181.jpg',
        '/src/assets/images/pk_concrete_headwall_inlet_1795867073940.jpg',
        '/src/assets/images/enviro_leakage_testing_qa_1795864703762.jpg',
      ],
    },
    {
      id: 'industrial-wastewater-reel',
      title: 'Dairy Effluent, Biogas & Industrial Containment Lagoons',
      category: 'Containment Systems',
      durationLabel: 'Visual Reel',
      description:
        'Chemically resilient HDPE barriers and evaporation basins engineered to isolate agricultural and industrial effluent and safeguard local groundwater tables.',
      videoSrc: null,
      posterSrc: '/src/assets/images/pk_dairy_biogas_lagoon_1795867073216.jpg',
      reelSlides: [
        '/src/assets/images/pk_dairy_biogas_lagoon_1795867073216.jpg',
        '/assets/aistudio/0_cad251a0_0513766b.webp',
        '/src/assets/images/hero_wastewater_containment_1795864006085.jpg',
        '/src/assets/images/enviro_mining_evaporation_pond_1795864705183.jpg',
      ],
    },
  ] as VideoReelItem[],
  // Product photographs (easily swappable with client studio shots anytime)
  productPhotos: {
    hdpe: '/src/assets/images/hdpe_geomembrane_roll_1795866844413.jpg',
    lldpe: '/src/assets/images/lldpe_geomembrane_roll_1795866844702.jpg',
    pvc: '/src/assets/images/pvc_waterproofing_sheet_1795866844929.jpg',
    geotextile: '/src/assets/images/nonwoven_geotextile_roll_1795866845878.jpg',
    polylock: '/src/assets/images/polylock_concrete_embed_1795866846410.jpg',
  },
};
