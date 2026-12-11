import type { KeywordCategory, PriorityLevel } from '../lib/firebaseSeo';

export interface SeedKeywordItem {
  keyword: string;
  category: KeywordCategory;
  targetPage: string;
  country: string;
  priority: PriorityLevel;
  notes: string;
}

export const MASTER_SEED_KEYWORDS: SeedKeywordItem[] = [
  // 11 Primary Master Keywords
  {
    keyword: 'HDPE Geomembrane',
    category: 'primary',
    targetPage: '/products/hdpe-geomembrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Core commercial product keyword targeting industrial, canal & reservoir buyers.',
  },
  {
    keyword: 'PVC Geomembrane',
    category: 'primary',
    targetPage: '/products/pvc-geomembrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Primary flexible geomembrane page for covered basins and structural waterproofing.',
  },
  {
    keyword: 'Pit Liner',
    category: 'primary',
    targetPage: '/products/pit-liner',
    country: 'PAK',
    priority: 'high',
    notes: 'Targets agricultural ponds, farm pits, and brackish brine containment across Punjab & Sindh.',
  },
  {
    keyword: 'HDPE Waterproof Geomembrane',
    category: 'primary',
    targetPage: '/solutions/hdpe-waterproof-geomembrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Solution-oriented containment query mapped to HDPE waterproofing page.',
  },
  {
    keyword: 'PVC Waterproofing Membrane',
    category: 'primary',
    targetPage: '/solutions/pvc-waterproofing-membrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Basement, roof slab, and underground water tank waterproofing commercial query.',
  },
  {
    keyword: 'Geotextile',
    category: 'primary',
    targetPage: '/products/geotextile',
    country: 'PAK',
    priority: 'high',
    notes: 'Core civil engineering filtration, separation, and liner protection category page.',
  },
  {
    keyword: 'Nonwoven Geotextile',
    category: 'primary',
    targetPage: '/products/nonwoven-geotextile',
    country: 'PAK',
    priority: 'high',
    notes: 'Needle-punched cushion layer paired beneath HDPE/PVC geomembranes on rocky soils.',
  },
  {
    keyword: 'HDPE Geomembrane Suppliers in Pakistan',
    category: 'primary',
    targetPage: '/hdpe-geomembrane-suppliers-pakistan',
    country: 'PAK',
    priority: 'high',
    notes: 'High-intent B2B procurement query targeting contractors and industrial buyers nationwide.',
  },
  {
    keyword: 'Geomembrane Installation',
    category: 'primary',
    targetPage: '/services/geomembrane-installation',
    country: 'PAK',
    priority: 'high',
    notes: 'Hot-wedge thermal welding, anchor trenching & QA testing service page.',
  },
  {
    keyword: 'Geomembrane Installer',
    category: 'primary',
    targetPage: '/services/geomembrane-installer',
    country: 'PAK',
    priority: 'high',
    notes: 'Contractor & turnkey field crew hiring query across Lahore, Faisalabad, Multan & Karachi.',
  },
  {
    keyword: 'ENVIRO ENGINEERS',
    category: 'primary',
    targetPage: '/',
    country: 'PAK',
    priority: 'high',
    notes: 'Primary branded entity query anchored to Lahore homepage & LocalBusiness schema.',
  },

  // 12 Secondary Variations
  {
    keyword: 'HDPE Geomembrane Pakistan',
    category: 'secondary',
    targetPage: '/products/hdpe-geomembrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Country-qualified commercial query for HDPE geomembrane supply.',
  },
  {
    keyword: 'PVC Geomembrane Pakistan',
    category: 'secondary',
    targetPage: '/products/pvc-geomembrane',
    country: 'PAK',
    priority: 'medium',
    notes: 'Country-qualified PVC liner query.',
  },
  {
    keyword: 'Geotextile in Pakistan',
    category: 'secondary',
    targetPage: '/products/geotextile',
    country: 'PAK',
    priority: 'high',
    notes: 'High-volume Pakistan infrastructure & road drainage keyword.',
  },
  {
    keyword: 'Nonwoven Geotextile Pakistan',
    category: 'secondary',
    targetPage: '/products/nonwoven-geotextile',
    country: 'PAK',
    priority: 'medium',
    notes: 'Country-qualified needle-punched cushioning query.',
  },
  {
    keyword: 'HDPE Pit Liner',
    category: 'secondary',
    targetPage: '/products/pit-liner',
    country: 'PAK',
    priority: 'medium',
    notes: 'High-density pit & farm lagoon liner variant.',
  },
  {
    keyword: 'PVC Waterproofing Sheet',
    category: 'secondary',
    targetPage: '/solutions/pvc-waterproofing-membrane',
    country: 'PAK',
    priority: 'medium',
    notes: 'Civil contractor query for sheet-format PVC waterproofing.',
  },
  {
    keyword: 'Geomembrane Installation Pakistan',
    category: 'secondary',
    targetPage: '/services/geomembrane-installation',
    country: 'PAK',
    priority: 'high',
    notes: 'Turnkey installation service variation targeting nationwide projects.',
  },
  {
    keyword: 'HDPE Geomembrane Supplier',
    category: 'secondary',
    targetPage: '/hdpe-geomembrane-suppliers-pakistan',
    country: 'PAK',
    priority: 'high',
    notes: 'Singular procurement variation.',
  },
  {
    keyword: 'Geotextile Suppliers Pakistan',
    category: 'secondary',
    targetPage: '/products/geotextile',
    country: 'PAK',
    priority: 'medium',
    notes: 'Procurement query mapped to main geotextile hub (avoiding keyword cannibalization).',
  },
  {
    keyword: 'Waterproofing Membrane Pakistan',
    category: 'secondary',
    targetPage: '/solutions/pvc-waterproofing-membrane',
    country: 'PAK',
    priority: 'high',
    notes: 'Broad waterproofing membrane search query.',
  },
  {
    keyword: 'Industrial Geomembrane Solutions',
    category: 'secondary',
    targetPage: '/solutions/hdpe-waterproof-geomembrane',
    country: 'PAK',
    priority: 'medium',
    notes: 'Factory effluent, RO reject & brine containment search term.',
  },
  {
    keyword: 'Geomembrane Installation Services',
    category: 'secondary',
    targetPage: '/services/geomembrane-installation',
    country: 'PAK',
    priority: 'high',
    notes: 'Service-intent modifier for field welding & commissioning.',
  },
];

export interface KeywordGapRecommendation {
  id: string;
  keywordTheme: string;
  targetPage: string;
  priority: PriorityLevel;
  missingContent: string;
  suggestedHeadings: string[];
  relatedQuestions: string[];
  internalLinks: string[];
  suggestedTitle: string;
  suggestedMetaDescription: string;
  antiCannibalizationNote: string;
}

export const PAKISTAN_KEYWORD_GAPS: KeywordGapRecommendation[] = [
  {
    id: 'gap-hdpe-pak',
    keywordTheme: 'HDPE Geomembrane Pakistan',
    targetPage: '/products/hdpe-geomembrane',
    priority: 'high',
    missingContent:
      'Add a concise regional sizing & roll-dispatch table explaining how agricultural reservoirs, irrigation canals, and industrial lagoons select sheet grades and anchor trench depth in Pakistani soils (pending verified roll widths/thickness specs).',
    suggestedHeadings: [
      'Selecting HDPE Geomembrane Thickness by Containment Application in Pakistan',
      'Roll Handling, Anchor Trench Sizing & Lahore-to-Site Logistics',
    ],
    relatedQuestions: [
      'How do farmers and engineers calculate required HDPE geomembrane roll quantity?',
      'Which HDPE finish works best on steep sandy embankments in Southern Punjab?',
    ],
    internalLinks: [
      '/hdpe-geomembrane-suppliers-pakistan',
      '/products/nonwoven-geotextile',
      '/services/geomembrane-installation',
      '/guides/what-is-hdpe-geomembrane',
    ],
    suggestedTitle: 'HDPE Geomembrane Sheet & Liner Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'ENVIRO ENGINEERS supplies UV-stabilized HDPE geomembrane sheets & liners across Pakistan for water reservoirs, ponds, canals & effluent containment lagoons.',
    antiCannibalizationNote:
      'Keep material engineering & specifications on /products/hdpe-geomembrane; keep bulk supplier procurement & city dispatch intent on /hdpe-geomembrane-suppliers-pakistan.',
  },
  {
    id: 'gap-pvc-pak',
    keywordTheme: 'PVC Geomembrane Pakistan',
    targetPage: '/products/pvc-geomembrane',
    priority: 'high',
    missingContent:
      'Expand technical comparison between covered PVC potable/underground tanks vs exposed HDPE reservoirs, highlighting concrete corner detailing, waterstop transitions, and soil backfill requirements.',
    suggestedHeadings: [
      'PVC Geomembrane Corner Detailing for Concrete Tanks & Basements in Pakistan',
      'Backfill Cover & Protection Layers Over PVC Liners',
    ],
    relatedQuestions: [
      'Why must PVC geomembrane liners generally be soil-covered or structurally protected outdoors?',
      'How are PVC waterproofing sheets joined around pipe penetrations?',
    ],
    internalLinks: [
      '/solutions/pvc-waterproofing-membrane',
      '/guides/hdpe-vs-pvc-geomembrane',
      '/services/geomembrane-installation',
    ],
    suggestedTitle: 'PVC Geomembrane Liner Sheet Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Flexible PVC geomembrane sheets supplied in Pakistan by ENVIRO ENGINEERS for concrete tanks, covered canals, foundations, and structural waterproofing.',
    antiCannibalizationNote:
      'Focus /products/pvc-geomembrane on liner sheet properties; keep basement/roof/tank structural waterproofing intent on /solutions/pvc-waterproofing-membrane.',
  },
  {
    id: 'gap-geotextile-pak',
    keywordTheme: 'Geotextile in Pakistan',
    targetPage: '/products/geotextile',
    priority: 'high',
    missingContent:
      'Add a civil roadbed, canal riprap, and embankment drainage selector matrix distinguishing separation, filtration, and geomembrane cushioning functions for Pakistani consultants and NHA/irrigation contractors.',
    suggestedHeadings: [
      'Road Construction & Subgrade Separation Using Geotextile in Pakistan',
      'Canal Revetment Filtration Under Stone Pitching & Gabions',
    ],
    relatedQuestions: [
      'When do Pakistani road and canal tenders specify nonwoven vs woven geotextile?',
      'How does geotextile prevent fine soil migration behind gabion walls?',
    ],
    internalLinks: [
      '/products/nonwoven-geotextile',
      '/guides/applications-of-geotextile-in-construction',
      '/guides/geotextile-drainage-filtration-separation',
    ],
    suggestedTitle: 'Geotextile Fabric Suppliers Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Geotextile fabric supplied in Pakistan by ENVIRO ENGINEERS for road subgrade separation, French drains, riprap filtration & HDPE geomembrane cushioning.',
    antiCannibalizationNote:
      'Keep general geotextile road/drainage taxonomy on /products/geotextile and liner-cushion specifics on /products/nonwoven-geotextile.',
  },
  {
    id: 'gap-nonwoven',
    keywordTheme: 'Nonwoven Geotextile',
    targetPage: '/products/nonwoven-geotextile',
    priority: 'high',
    missingContent:
      'Provide practical subgrade inspection criteria (gravel size, stone angularity, compaction moisture) showing when cushioning beneath HDPE or LLDPE sheets prevents expensive hydrostatic punctures.',
    suggestedHeadings: [
      'Choosing Nonwoven Geotextile Cushion Weight Under HDPE Geomembranes',
      'Subgrade Preparation & Seam Overlap Rules Before Membrane Placement',
    ],
    relatedQuestions: [
      'Can nonwoven geotextile be heat-sewn or overlapped beneath a pond liner?',
      'Why does gravel subgrade require a needle-punched cushion layer?',
    ],
    internalLinks: [
      '/products/geotextile',
      '/products/hdpe-geomembrane',
      '/guides/nonwoven-geotextile-in-civil-engineering',
    ],
    suggestedTitle: 'Nonwoven Geotextile Cushion Fabric Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Needle-punched nonwoven geotextile supplied across Pakistan by ENVIRO ENGINEERS for HDPE liner puncture protection, filtration & civil drainage.',
    antiCannibalizationNote:
      'Differentiate clearly from /products/geotextile by focusing every heading and FAQ on needle-punched cushioning and liner protection.',
  },
  {
    id: 'gap-pit-liner',
    keywordTheme: 'Pit Liner Pakistan',
    targetPage: '/products/pit-liner',
    priority: 'high',
    missingContent:
      'Include Urdu/English bilingual practical sizing checklist for Punjab/Sindh fish farms, orchard storage pits (talab), and dairy effluent lagoons so rural buyers can send exact dimensions on WhatsApp.',
    suggestedHeadings: [
      'Calculating Fish Farm & Orchard Pit Liner Area Before Ordering',
      'Preventing Bank Erosion & Seepage Loss in Sandy Agricultural Pits',
    ],
    relatedQuestions: [
      'Is HDPE or LLDPE better for rural farm water storage pits in Punjab?',
      'How wide should the crest anchor trench be around a dug farm pond?',
    ],
    internalLinks: [
      '/products/hdpe-geomembrane',
      '/guides/how-to-select-a-pond-liner',
      '/guides/geomembrane-applications-in-agriculture',
    ],
    suggestedTitle: 'Pit Liner & Farm Pond Liner Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Seepage-proof HDPE pit liners & farm pond liners in Pakistan for agriculture storage basins, orchards, fish farms, and industrial effluent pits.',
    antiCannibalizationNote:
      'Use /products/pit-liner as the sole canonical home for pond/pit/talab containment; legacy /pit-pond-liner already 301-redirects here.',
  },
  {
    id: 'gap-installation-pak',
    keywordTheme: 'Geomembrane Installation Pakistan',
    targetPage: '/services/geomembrane-installation',
    priority: 'high',
    missingContent:
      'Document field mobilization prerequisites (subgrade sign-off, 3-phase/generator power, shaded storage, trial weld coupons, air-channel & vacuum-box QA records) so industrial EPC contractors know what ENVIRO ENGINEERS crews deliver.',
    suggestedHeadings: [
      'Pre-Mobilization Site Readiness & Subgrade Inspection Checklist',
      'Thermal Hot-Wedge Welding, Extrusion Detailing & Field QA Records',
    ],
    relatedQuestions: [
      'How do ENVIRO ENGINEERS welding teams test double-track fusion seams on site?',
      'What site access and trenching readiness is needed before mobilization?',
    ],
    internalLinks: [
      '/services/geomembrane-installer',
      '/guides/geomembrane-installation-planning-qa',
      '/products/hdpe-geomembrane',
    ],
    suggestedTitle: 'Geomembrane Installation Services Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Turnkey geomembrane installation across Pakistan by ENVIRO ENGINEERS: subgrade review, thermal hot-wedge welding, Poly Lock sealing & seam QA testing.',
    antiCannibalizationNote:
      'Keep technical installation method & QA workflow on /services/geomembrane-installation; keep crew hiring & regional mobilization coverage on /services/geomembrane-installer.',
  },
  {
    id: 'gap-waterproofing-pak',
    keywordTheme: 'Waterproofing Membrane Pakistan',
    targetPage: '/solutions/pvc-waterproofing-membrane',
    priority: 'medium',
    missingContent:
      'Add clear engineering distinctions between elastomeric liquid coatings vs welded polymeric sheet waterproofing membranes for deep basements, commercial underground tanks, and expansion joints in Lahore/Karachi/Islamabad.',
    suggestedHeadings: [
      'Sheet Waterproofing Membranes vs. Coatings for Deep Basements & Tanks',
      'PVC Waterstop & Pipe Collar Detailing at Concrete Construction Joints',
    ],
    relatedQuestions: [
      'Why do deep basements in high-water-table zones use welded PVC membranes?',
      'Can ENVIRO ENGINEERS inspect tank concrete joints before liner placement?',
    ],
    internalLinks: [
      '/products/pvc-geomembrane',
      '/solutions/hdpe-waterproof-geomembrane',
      '/services/geomembrane-installation',
    ],
    suggestedTitle: 'PVC Waterproofing Membrane Pakistan | Enviro Engineers',
    suggestedMetaDescription:
      'Structural PVC waterproofing membrane supply and installation in Pakistan for basements, underground concrete tanks, roofs & foundation barriers.',
    antiCannibalizationNote:
      'Avoid overlapping with /solutions/hdpe-waterproof-geomembrane by assigning concrete structures/basements to PVC and earthen/effluent lagoons to HDPE.',
  },
];

export interface ContentRecommendationTopic {
  id: string;
  title: string;
  targetSlug: string;
  primaryKeyword: string;
  targetAudience: string;
  suggestedOutline: string[];
  companyVerificationRequired: string[];
}

export const CONTENT_RECOMMENDATIONS: ContentRecommendationTopic[] = [
  {
    id: 'content-hdpe-guide',
    title: 'Complete Guide to HDPE Geomembrane Selection & Roll Planning in Pakistan',
    targetSlug: '/guides/what-is-hdpe-geomembrane',
    primaryKeyword: 'HDPE Geomembrane Pakistan',
    targetAudience: 'EPC contractors, industrial plant managers, and municipal reservoir engineers',
    suggestedOutline: [
      'Resin density, carbon-black UV package, and smooth vs. textured sheet roles',
      'When to specify HDPE vs. LLDPE based on differential settlement risk',
      'Subgrade preparation, geotextile cushion pairing, and anchor trench geometry',
      'Bill-of-quantities (BOQ) checklist: overlap waste allowance & Poly Lock strips',
    ],
    companyVerificationRequired: [
      'Confirm exact standard roll widths, roll lengths, and available mm thickness stock at Lahore warehouse.',
      'Confirm whether manufacturer GRI-GM13 test certificates are issued per batch upon buyer request.',
    ],
  },
  {
    id: 'content-pvc-guide',
    title: 'How to Choose PVC Geomembrane for Tanks, Canals & Concrete Structures',
    targetSlug: '/guides/hdpe-vs-pvc-geomembrane',
    primaryKeyword: 'PVC Geomembrane Pakistan',
    targetAudience: 'Civil contractors, basement waterproofing engineers, and institutional planners',
    suggestedOutline: [
      'Pliability advantages around columns, sumps, and tight concrete transitions',
      'Covered soil/screed protection requirements to maximize service life',
      'Field joining methods and hydrostatic QA around concrete waterstops',
    ],
    companyVerificationRequired: [
      'Verify exact available PVC membrane thicknesses and roll dimensions.',
      'Confirm potable water certification requirements if quoted for drinking-water concrete tanks.',
    ],
  },
  {
    id: 'content-geotextile-roads',
    title: 'Geotextile Applications in Road Construction, Canals & Civil Drainage',
    targetSlug: '/guides/applications-of-geotextile-in-construction',
    primaryKeyword: 'Geotextile in Pakistan',
    targetAudience: 'Highway/road contractors, irrigation departments, and civil consultants',
    suggestedOutline: [
      'Subgrade-aggregate separation on soft silty/clayey Pakistani soils',
      'French drains, subsoil collectors, and retention behind stone riprap',
      'Protective needle-punched nonwoven cushion layer beneath HDPE liners',
    ],
    companyVerificationRequired: [
      'Confirm stocked GSM weight range (e.g., GSM options kept in Lahore inventory).',
      'Confirm UV packaging / storage handling guidance prior to site cover.',
    ],
  },
  {
    id: 'content-pit-liner',
    title: 'Pit Liner & Water Storage Tank Containment for Farms, Orchards & Industry',
    targetSlug: '/products/pit-liner',
    primaryKeyword: 'Pit Liner Pakistan',
    targetAudience: 'Farm owners, orchard operators, fish farmers, and factory EHS teams',
    suggestedOutline: [
      'Stopping sandy-soil seepage in talab and irrigation water storage pits',
      'Safe embankment slope ratios and anchor trench execution by local earthmovers',
      'Integrating inlet/outlet concrete aprons with Poly Lock embedment strips',
    ],
    companyVerificationRequired: [
      'Confirm current lead time for custom pre-welded panels vs. on-site field welding.',
    ],
  },
  {
    id: 'content-installation-qa',
    title: 'Field Quality Assurance During Geomembrane Installation in High-Heat Climates',
    targetSlug: '/guides/geomembrane-installation-planning-qa',
    primaryKeyword: 'Geomembrane Installation Pakistan',
    targetAudience: 'Project engineers, resident QA inspectors, and factory facility teams',
    suggestedOutline: [
      'Ambient sheet temperature, wrinkle control, and hot-wedge speed/pressure calibration',
      'Trial weld destructive peel/shear verification prior to morning and afternoon runs',
      '100% air-channel pressure testing & extrusion vacuum-box seam inspection',
    ],
    companyVerificationRequired: [
      'Verify ENVIRO ENGINEERS internal QA inspection log format and test-equipment calibration policy.',
    ],
  },
];

export interface InitialSeoTaskTemplate {
  problem: string;
  recommendedFix: string;
  relevantPage: string;
  priority: PriorityLevel;
  expectedBenefit: string;
  weekLabel: string;
}

export const INITIAL_WEEKLY_TASKS: InitialSeoTaskTemplate[] = [
  {
    problem: 'Verified Search Console property data needs weekly monitoring for Pakistan queries',
    recommendedFix:
      'Connect Google Search Console via OAuth (or upload Queries.csv / Pages.csv) and save a 28-day Pakistan snapshot to baseline clicks and impressions.',
    relevantPage: '/seo-intelligence',
    priority: 'high',
    expectedBenefit: 'Establishes verifiable click, impression, and ranking deltas across all 23 target keywords.',
    weekLabel: 'Week 1 Baseline',
  },
  {
    problem: 'Product pages benefit from verified downloadable TDS/roll specification notes',
    recommendedFix:
      'Confirm exact stocked thickness grades & roll widths with ENVIRO ENGINEERS engineering desk and publish an approved spec summary table.',
    relevantPage: '/products/hdpe-geomembrane',
    priority: 'high',
    expectedBenefit: 'Improves commercial query relevance and qualified engineering inquiries without risking unverified claims.',
    weekLabel: 'Week 1 Baseline',
  },
  {
    problem: 'Local Lahore entity trust signals (Google Business Profile & citations) not yet linked in schema',
    recommendedFix:
      'Verify official Google Business Profile CID and social links, then add confirmed URLs to SOCIAL_SAME_AS in src/data/seoRoutes.ts.',
    relevantPage: '/',
    priority: 'high',
    expectedBenefit: 'Strengthens LocalBusiness entity association for Lahore and Pakistan searches.',
    weekLabel: 'Week 1 Baseline',
  },
  {
    problem: 'B2B supplier hub needs regular regional project inquiry examples & city dispatch FAQs',
    recommendedFix:
      'Review /hdpe-geomembrane-suppliers-pakistan FAQ copy against customer questions received on WhatsApp from Multan, Faisalabad, and Karachi.',
    relevantPage: '/hdpe-geomembrane-suppliers-pakistan',
    priority: 'medium',
    expectedBenefit: 'Captures long-tail supplier & pricing queries across major Pakistani industrial cities.',
    weekLabel: 'Week 1 Baseline',
  },
];

export interface EthicalOutreachTarget {
  name: string;
  category: 'Local Business Profile' | 'Engineering & Construction' | 'Trade Association' | 'Partner & Vendor';
  actionNote: string;
  priority: PriorityLevel;
}

export const ETHICAL_OUTREACH_RECOMMENDATIONS: EthicalOutreachTarget[] = [
  {
    name: 'Google Business Profile — ENVIRO ENGINEERS (Lahore)',
    category: 'Local Business Profile',
    actionNote:
      'Ensure exact NAP match (Office 26-27, First Floor, Zainab Tower, Model Town Link Road, Lahore; +92 300 4864923) linking to https://enviro-eng.vercel.app/.',
    priority: 'high',
  },
  {
    name: 'Pakistan Engineering Council / Construction Material Supplier Listings',
    category: 'Engineering & Construction',
    actionNote:
      'List verified company credentials and geosynthetic capabilities in legitimate national engineering & contractor directories only.',
    priority: 'medium',
  },
  {
    name: 'Lahore Chamber of Commerce & Industry (LCCI) Member Directory',
    category: 'Trade Association',
    actionNote:
      'Verify member profile URL and category tags for industrial waterproofing and environmental engineering supplies.',
    priority: 'medium',
  },
  {
    name: 'Manufacturer / Authorized Distributor & Civil Contractor Partners',
    category: 'Partner & Vendor',
    actionNote:
      'Request authentic project collaboration links or partner references from civil/EPC partners where ENVIRO ENGINEERS supplied or welded geomembranes.',
    priority: 'low',
  },
];
