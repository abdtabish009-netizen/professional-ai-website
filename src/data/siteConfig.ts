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

const WHATSAPP_NUMBER_DIGITS = '923004864923';
const WHATSAPP_DEFAULT_MESSAGE =
  'Hello ENVIRO ENGINEERS, I would like to know more about your geomembrane and water protection solutions.';
const QUICK_EMAIL_TO = 'engramajeed@yahoo.com';
const QUICK_EMAIL_CC = 'majeedasho@gmail.com';
const QUICK_EMAIL_SUBJECT = 'Website Inquiry - ENVIRO ENGINEERS';
const QUICK_EMAIL_BODY = [
  'Hello ENVIRO ENGINEERS,',
  '',
  'Please share details regarding your geomembrane / waterproofing solutions.',
  '',
  'Name:',
  'Village / City:',
  'Pond or canal size:',
  'Phone number:',
].join('\n');

export const QUICK_CONTACT_CONFIG = {
  whatsappNumber: WHATSAPP_NUMBER_DIGITS,
  whatsappDisplay: '+92 300 4864923',
  whatsappMessage: WHATSAPP_DEFAULT_MESSAGE,
  whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`,
  emailTo: QUICK_EMAIL_TO,
  emailCc: QUICK_EMAIL_CC,
  emailSubject: QUICK_EMAIL_SUBJECT,
  emailBody: QUICK_EMAIL_BODY,
  mailtoUrl: `mailto:${QUICK_EMAIL_TO}?cc=${encodeURIComponent(QUICK_EMAIL_CC)}&subject=${encodeURIComponent(QUICK_EMAIL_SUBJECT)}&body=${encodeURIComponent(QUICK_EMAIL_BODY)}`,
} as const;

export const SITE_CONFIG = {
  companyName: 'ENVIRO ENGINEERS',
  tagline: 'Protecting Water. Preventing Leakage. Preserving Our Future.',
  locationLabel: 'Lahore, Pakistan',
  address: 'Office #MB 80, Zainab Tower, Model Town Link Road, Lahore, Pakistan.',
  phones: [
    { display: '0300 4864923', href: 'tel:+923004864923' },
    { display: '0347 4572062', href: 'tel:+923474572062' },
  ],
  email: QUICK_CONTACT_CONFIG.emailTo,
  emailHref: `mailto:${QUICK_CONTACT_CONFIG.emailTo}`,
  secondaryEmail: QUICK_CONTACT_CONFIG.emailCc,
  secondaryEmailHref: `mailto:${QUICK_CONTACT_CONFIG.emailCc}`,
  emails: [
    { display: QUICK_CONTACT_CONFIG.emailTo, href: `mailto:${QUICK_CONTACT_CONFIG.emailTo}`, provider: 'Yahoo' },
    { display: QUICK_CONTACT_CONFIG.emailCc, href: `mailto:${QUICK_CONTACT_CONFIG.emailCc}`, provider: 'Gmail' },
  ],
  whatsappDisplay: QUICK_CONTACT_CONFIG.whatsappDisplay,
  whatsappUrl: QUICK_CONTACT_CONFIG.whatsappUrl,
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
    title: 'Enviro Engineers Lahore | HDPE Geomembrane & Pond Liner Supplier Pakistan',
    description:
      'ENVIRO ENGINEERS in Lahore supplies and installs HDPE, LLDPE & PVC geomembranes, pond liners, geotextiles, Poly Lock & waterproofing across Pakistan.',
  },
  services: {
    title: 'ENVIRO ENGINEERS Services | Geomembrane & Waterproofing',
    description:
      'ENVIRO ENGINEERS provides structural waterproofing, water conservation, wastewater containment, fresh water storage, geotextiles & geomembrane installation.',
  },
  technology: {
    title: 'ENVIRO ENGINEERS Technology | Welding & Poly Lock QA',
    description:
      'Dual-track hot-wedge thermal welding, extrusion fillet sealing, air-channel pressure testing & Poly Lock concrete anchor technology by ENVIRO ENGINEERS.',
  },
  products: {
    title: 'ENVIRO ENGINEERS Products | HDPE, LLDPE, PVC & Geotextile',
    description:
      'Explore HDPE, LLDPE & PVC geomembranes, nonwoven geotextiles & Poly Lock concrete embed systems supplied in Pakistan by ENVIRO ENGINEERS.',
  },
  applications: {
    title: 'ENVIRO ENGINEERS Applications | Ponds, Canals & Effluent',
    description:
      'Geomembrane containment solutions for agriculture, farm ponds, irrigation canals, fresh water reservoirs, industrial lagoons & concrete waterproofing.',
  },
  projects: {
    title: 'ENVIRO ENGINEERS Systems Portfolio | Water Containment',
    description:
      'Illustrative reservoir lining, village pond conservation, wastewater lagoon, canal seepage control & structural waterproofing models by ENVIRO ENGINEERS.',
  },
  about: {
    title: 'About ENVIRO ENGINEERS | Lahore, Pakistan Headquarters',
    description:
      'ENVIRO ENGINEERS is an industrial & environmental engineering solutions supplier at Zainab Tower, Model Town Link Road, Lahore, Pakistan.',
  },
  contact: {
    title: 'Contact ENVIRO ENGINEERS Lahore | Quotes & Inquiries',
    description:
      'Contact ENVIRO ENGINEERS at Office #MB 80, Zainab Tower, Model Town Link Road, Lahore via WhatsApp (+92 300 4864923), Yahoo Mail, Gmail, or inquiry form.',
  },
};

export const MEDIA_REGISTRY = {
  heroSlides: [
    {
      id: 'orchard-pond-real',
      src: '/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp',
      alt: 'ENVIRO ENGINEERS agricultural water reservoir in Pakistan lined with black HDPE geomembrane surrounded by citrus trees',
      caption: 'Village & Citrus Orchard Water Storage Pond (Field View)',
      cropTop: true,
    },
    {
      id: 'aerial-reservoir',
      src: '/assets/opt/hero_aerial_reservoir_1795864004692.webp',
      alt: 'Aerial view of an HDPE geomembrane-lined fresh water reservoir supplied by ENVIRO ENGINEERS',
      caption: 'Aerial Geomembrane-Lined Water Reservoir',
      cropTop: false,
    },
    {
      id: 'village-misty-real',
      src: '/assets/aistudio/7_357961aa_c9fe0fad.webp',
      alt: 'ENVIRO ENGINEERS field installation crew lining a rural Pakistani village pond in black HDPE geomembrane',
      caption: 'Rural Village Farm Pond Welding & Installation (Pakistan)',
      cropTop: false,
    },
    {
      id: 'wastewater-infrastructure',
      src: '/assets/opt/hero_wastewater_containment_1795864006085.webp',
      alt: 'Industrial wastewater containment lagoon lined with HDPE geomembrane by ENVIRO ENGINEERS',
      caption: 'Wastewater Containment Infrastructure',
      cropTop: false,
    },
  ],
  images: {
    aerialReservoir: '/assets/opt/hero_aerial_reservoir_1795864004692.webp',
    wastewaterFacility: '/assets/opt/hero_wastewater_containment_1795864006085.webp',
    freshwaterSolarPond: '/assets/opt/hero_freshwater_storage_1795864005344.webp',
    thermalWeldingCrew: '/assets/opt/hero_geomembrane_installation_1795864007181.webp',
    geotextileLayering: '/assets/opt/service_geotextile_lining_1795864007174.webp',
    waterproofingNew: '/assets/opt/waterproofing_concrete_tank_new_1795884516694.webp',
    canalConservation: '/assets/opt/enviro_canal_water_conservation_1795864703737.webp',
    leakageTestingQa: '/assets/opt/enviro_leakage_testing_qa_1795864703762.webp',
    evaporationPonds: '/assets/opt/enviro_mining_evaporation_pond_1795864705183.webp',
    aboutEngineersSite: '/assets/opt/enviro_about_engineers_site_1795864704921.webp',
    pakistanVillagePond: '/assets/opt/pakistan_village_pond_lining_1795866385413.webp',
    pakistanCanalLining: '/assets/opt/pakistan_canal_seepage_lining_1795866385635.webp',
    geomembraneRollsYard: '/assets/opt/geomembrane_rolls_warehouse_1795866385134.webp',
    extrusionWeldingDetail: '/assets/opt/extrusion_welding_detail_1795866386364.webp',
    fieldIndustrialPond: '/assets/aistudio/0_cad251a0_0513766b.webp',
    fieldOrchardPond: '/assets/aistudio/WhatsApp_Image_2026-11-22_at_12.07.45_PM_ec2571c3_eae96d2f.webp',
    fieldVillagePondWelder: '/assets/aistudio/7_357961aa_c9fe0fad.webp',
    fieldTrapezoidalChannelSmall: '/assets/aistudio/9_c0f61899_d49b75fc.webp',
    pkTrapezoidalCanal: '/assets/opt/pk_trapezoidal_canal_lining_1795867071663.webp',
    pkVillageFishPond: '/assets/opt/pk_village_fish_farm_pond_1795867072962.webp',
    pkAnchorTrench: '/assets/opt/pk_anchor_trench_subgrade_1795867071862.webp',
    pkDairyBiogasLagoon: '/assets/opt/pk_dairy_biogas_lagoon_1795867073216.webp',
    pkPotoharDam: '/assets/opt/pk_potohar_rainwater_dam_1795867073834.webp',
    pkConcreteHeadwall: '/assets/opt/pk_concrete_headwall_inlet_1795867073940.webp',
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
      posterSrc: '/assets/opt/pk_trapezoidal_canal_lining_1795867071663.webp',
      reelSlides: [
        '/assets/opt/pk_trapezoidal_canal_lining_1795867071663.webp',
        '/assets/aistudio/7_357961aa_c9fe0fad.webp',
        '/assets/opt/pk_potohar_rainwater_dam_1795867073834.webp',
        '/assets/opt/pk_village_fish_farm_pond_1795867072962.webp',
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
      posterSrc: '/assets/opt/pk_anchor_trench_subgrade_1795867071862.webp',
      reelSlides: [
        '/assets/opt/pk_anchor_trench_subgrade_1795867071862.webp',
        '/assets/opt/hero_geomembrane_installation_1795864007181.webp',
        '/assets/opt/pk_concrete_headwall_inlet_1795867073940.webp',
        '/assets/opt/enviro_leakage_testing_qa_1795864703762.webp',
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
      posterSrc: '/assets/opt/pk_dairy_biogas_lagoon_1795867073216.webp',
      reelSlides: [
        '/assets/opt/pk_dairy_biogas_lagoon_1795867073216.webp',
        '/assets/aistudio/0_cad251a0_0513766b.webp',
        '/assets/opt/hero_wastewater_containment_1795864006085.webp',
        '/assets/opt/enviro_mining_evaporation_pond_1795864705183.webp',
      ],
    },
  ] as VideoReelItem[],
  // Product photographs (easily swappable with client studio shots anytime)
  productPhotos: {
    hdpe: '/assets/opt/hdpe_geomembrane_roll_1795866844413.webp',
    lldpe: '/assets/opt/lldpe_geomembrane_roll_1795866844702.webp',
    pvc: '/assets/opt/pvc_waterproofing_sheet_1795866844929.webp',
    geotextile: '/assets/opt/nonwoven_geotextile_roll_1795866845878.webp',
    polylock: '/assets/opt/polylock_concrete_embed_1795866846410.webp',
  },
};
