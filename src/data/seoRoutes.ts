import { MEDIA_REGISTRY } from './siteConfig';

// SINGLE SOURCE OF TRUTH for your domain URL.
// When moving to a custom domain (e.g. 'https://enviroengineers.com.pk'), edit ONLY this line and rebuild.
export const CANONICAL_ORIGIN = 'https://enviro-eng.vercel.app';

// Add verified profile URLs here later (omitted from JSON-LD automatically while empty):
export const SOCIAL_SAME_AS: string[] = [
  // 'https://www.facebook.com/your-page',
  // 'https://www.linkedin.com/company/your-company',
  // 'https://www.youtube.com/@your-channel',
  // 'https://www.instagram.com/your-handle',
  // 'https://maps.google.com/?cid=your-google-business-profile-cid',
];

export interface SeoPageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoLandingPageData {
  path: string;
  navLabel: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  eyebrow: string;
  heroSummary: string;
  heroImage: string;
  heroImageAlt: string;
  serviceType: string;
  primaryCtaTopic: string;
  sections: SeoPageSection[];
  pakistanServiceRegions: {
    city: string;
    context: string;
  }[];
  faqs: SeoFaqItem[];
  relatedPaths: string[];
}

export interface GuideArticleData {
  slug: string;
  path: string;
  title: string;
  description: string;
  h1: string;
  category: string;
  readTime: string;
  dateModified: string;
  heroImage: string;
  heroImageAlt: string;
  summary: string;
  sections: SeoPageSection[];
  keyTakeaways: string[];
  relatedServicePath: string;
  relatedServiceLabel: string;
}

export const SEO_LANDING_PAGES: SeoLandingPageData[] = [
  {
    path: '/hdpe-geomembrane',
    navLabel: 'HDPE Geomembrane',
    title: 'HDPE Geomembrane Price & Supplier in Pakistan | Enviro Engineers',
    description:
      'ENVIRO ENGINEERS supplies and installs UV-stabilized HDPE geomembrane sheets and waterproof liners across Pakistan for reservoirs, ponds, canals, and lagoons.',
    keywords:
      'HDPE Geomembrane, HDPE Waterproof Geomembrane, HDPE Geomembrane Sheet, HDPE Geomembrane Liner, HDPE Geomembrane Suppliers in Pakistan, HDPE Liner Price in Pakistan, HDPE Geomembrane Installation',
    h1: 'HDPE Geomembrane Sheets & Waterproof Liners in Pakistan',
    eyebrow: 'Polymeric Containment Barrier · Supply & Field Installation',
    heroSummary:
      'High-Density Polyethylene (HDPE) geomembranes engineered by ENVIRO ENGINEERS for low-permeability water reservoirs, agricultural storage ponds, irrigation canals, and chemically demanding effluent containment across Pakistan.',
    heroImage: MEDIA_REGISTRY.productPhotos.hdpe,
    heroImageAlt: 'Industrial HDPE geomembrane liner rolls supplied by ENVIRO ENGINEERS in Pakistan',
    serviceType: 'HDPE Geomembrane Supply and Installation',
    primaryCtaTopic: 'HDPE Geomembrane Supply & Installation',
    sections: [
      {
        heading: 'Why HDPE Waterproof Geomembrane Is Preferred Across Pakistan',
        paragraphs: [
          'High-Density Polyethylene (HDPE) geomembrane sheets provide an impermeable synthetic barrier engineered to stop water percolation into sandy, silty, and fractured subgrades. Formulated with carbon-black UV stabilization, HDPE liners withstand prolonged Pakistani summer sunlight in exposed ponds, canals, and reservoirs.',
          'Unlike unlined earthen basins or rigid concrete slabs prone to shrinkage cracking, heat-welded HDPE liners form continuous monolithic containment across large footprints with broad resistance to agricultural salts, industrial brines, and wastewater.',
        ],
        bullets: [
          'Very low hydraulic permeability to eliminate seepage loss in water reservoirs and farm ponds.',
          'Available in smooth surfaces for low-friction containment and textured finishes for steeper embankments.',
          'Dual-track hot-wedge thermal welding creates inspectable seams with air-channel pressure testing.',
          'Direct tie-in to concrete headwalls and sluice gates using cast-in-place HDPE Poly Lock profiles.',
        ],
      },
      {
        heading: 'Core Applications for HDPE Geomembrane Liners',
        paragraphs: [
          'ENVIRO ENGINEERS supplies HDPE geomembrane sheets and delivers turnkey installation teams for municipal, agricultural, civil infrastructure, and industrial clients nationwide.',
        ],
        bullets: [
          'Fresh water buffer reservoirs, village agricultural water storage ponds, and orchard tanks.',
          'Irrigation canals, distributaries, and village watercourses (khala lining) to prevent seepage.',
          'Industrial effluent lagoons, dairy farm biogas ponds, evaporation cells, and landfill base liners.',
          'Aquaculture and commercial fish farming ponds requiring stable water depth and cleanable surfaces.',
        ],
      },
      {
        heading: 'HDPE Liner Price in Pakistan — Factors That Determine Project Cost',
        paragraphs: [
          'Because every containment basin and civil site differs in subgrade condition, chemical exposure, and geometry, HDPE geomembrane pricing in Pakistan is quoted accurately against project requirements rather than fixed generic rates.',
        ],
        bullets: [
          'Sheet thickness specification and surface profile (smooth vs. single- or double-textured).',
          'Total lined area (square meters / square feet) including slope run-out and anchor trench allowance.',
          'Subgrade protection requirements such as needle-punched nonwoven geotextile cushioning.',
          'Roll-only supply dispatch vs. complete site installation with hot-wedge welding and seam testing.',
        ],
      },
    ],
    pakistanServiceRegions: [
      {
        city: 'Lahore & Central Punjab',
        context:
          'Headquartered at Model Town Link Road, Lahore, providing rapid roll dispatch and installation teams for municipal reservoirs, industrial estates, and peri-urban farms.',
      },
      {
        city: 'Multan, Bahawalpur & Southern Punjab',
        context:
          'Agricultural water storage ponds, citrus/mango orchard irrigation reserves, and watercourse seepage lining for sandy and alluvial plains.',
      },
      {
        city: 'Faisalabad, Sargodha & Industrial Corridors',
        context:
          'Industrial wastewater equalization lagoons, textile effluent isolation ponds, and farm storage reservoirs.',
      },
      {
        city: 'Islamabad, Rawalpindi & Potohar Belt',
        context:
          'Terraced rainwater harvesting basins, barani orchard storage ponds, and rocky-subgrade composite geotextile-HDPE lining.',
      },
      {
        city: 'Karachi & Sindh Infrastructure',
        context:
          'Supply and installation for industrial brine evaporation cells, coastal containment bunds, and aquaculture ponds.',
      },
    ],
    faqs: [
      {
        question: 'Can ENVIRO ENGINEERS supply HDPE geomembrane rolls without installation?',
        answer:
          'Yes. We supply HDPE geomembrane sheets across Pakistan either as material-only roll orders or as a complete supply-and-installation package with thermal welding equipment and seam QA checks.',
      },
      {
        question: 'When should nonwoven geotextile be placed underneath an HDPE liner?',
        answer:
          'Whenever the excavated subgrade contains angular gravel, fractured rock, or coarse clods, a needle-punched nonwoven geotextile cushion is placed beneath the HDPE liner to prevent puncture under hydrostatic water load.',
      },
    ],
    relatedPaths: [
      '/pit-pond-liner',
      '/geotextile',
      '/geomembrane-installation',
      '/guides/what-is-hdpe-geomembrane',
      '/guides/hdpe-vs-pvc-geomembrane',
    ],
  },
  {
    path: '/pvc-geomembrane',
    navLabel: 'PVC Geomembrane',
    title: 'PVC Geomembrane & Waterproofing Sheet Pakistan | Enviro Engineers',
    description:
      'Pliable PVC geomembrane and waterproofing liners supplied across Pakistan by ENVIRO ENGINEERS for concrete tanks, basements, tunnels, and covered reservoirs.',
    keywords:
      'PVC Geomembrane, PVC Waterproofing Membrane, PVC Liner, PVC Geomembrane Supplier Pakistan, Structural Waterproofing Membrane Pakistan',
    h1: 'PVC Geomembrane & Structural Waterproofing Membranes in Pakistan',
    eyebrow: 'Pliable Civil Waterproofing · Concrete & Buried Containment',
    heroSummary:
      'Polyvinyl Chloride (PVC) geomembrane liners supplied by ENVIRO ENGINEERS for projects requiring high drape pliability around concrete corners, below-grade basements, tunnels, and covered water structures.',
    heroImage: MEDIA_REGISTRY.productPhotos.pvc,
    heroImageAlt: 'Flexible PVC waterproofing geomembrane sheet supplied by ENVIRO ENGINEERS',
    serviceType: 'PVC Geomembrane Supply and Waterproofing',
    primaryCtaTopic: 'PVC Geomembrane & Waterproofing Solutions',
    sections: [
      {
        heading: 'How PVC Waterproofing Membrane Protects Civil Structures',
        paragraphs: [
          'Plasticized Polyvinyl Chloride (PVC) geomembranes deliver high elongation and flexibility compared to rigid polyethylene barriers. That pliability allows waterproofing crews to wrap reinforced concrete corners, footing steps, pipe penetrations, and structural expansion joints cleanly without stressing the sheet.',
          'ENVIRO ENGINEERS supplies PVC liners for buried and covered civil assemblies across Pakistan where groundwater hydrostatic pressure or internal liquid retention threatens concrete durability.',
        ],
        bullets: [
          'High conformity around intricate basement walls, lift pits, retaining structures, and culvert joints.',
          'Supports wide factory-prefabricated panels, minimizing field seam length inside tight excavations.',
          'Reliable puncture resistance when paired with protective geotextile separation layers.',
          'Joined via hot-air thermal fusion or solvent welding depending on site geometry.',
        ],
      },
      {
        heading: 'Recommended Applications & Engineering Considerations',
        paragraphs: [
          'Standard PVC geomembranes are typically designed for covered, buried, or ballasted service rather than long-term open UV exposure. Selecting between PVC and HDPE starts with a realistic assessment of sunlight exposure, fluid chemistry, and structural movement.',
        ],
        bullets: [
          'Underground reinforced concrete water tanks, overhead cisterns, and treatment chambers.',
          'Commercial building basements, podium slabs, and foundation waterproofing barriers.',
          'Buried canal sections, hydraulic tunnels, and covered reservoir linings.',
          'Compatibility review with our Lahore engineering desk prior to ordering for hydrocarbon-bearing fluids.',
        ],
      },
    ],
    pakistanServiceRegions: [
      {
        city: 'Lahore & Punjab Commercial Construction',
        context:
          'Material dispatch and technical detailing from our Lahore office for basement waterproofing, concrete water tanks, and civil substructures.',
      },
      {
        city: 'Islamabad & Rawalpindi',
        context:
          'Subsurface foundation barriers, retaining wall waterproofing, and covered water cistern linings.',
      },
      {
        city: 'Karachi, Multan & Faisalabad',
        context:
          'Nationwide PVC liner roll supply for industrial tanks, subterranean utilities, and civil waterproofing packages.',
      },
    ],
    faqs: [
      {
        question: 'Should I choose PVC or HDPE geomembrane for an open farm pond?',
        answer:
          'For open, sun-exposed water storage ponds and canals, UV-stabilized HDPE or LLDPE geomembranes are generally preferred. PVC geomembrane excels in covered concrete tanks, basements, and buried civil waterproofing.',
      },
      {
        question: 'How are PVC geomembrane sheets joined on site?',
        answer:
          'PVC liner panels are thermally welded with calibrated hot-air equipment or solvent-welded under clean, dry conditions following project specifications.',
      },
    ],
    relatedPaths: [
      '/hdpe-geomembrane',
      '/geotextile',
      '/geomembrane-installation',
      '/guides/hdpe-vs-pvc-geomembrane',
    ],
  },
  {
    path: '/pit-pond-liner',
    navLabel: 'Pit Liner & Pond Liner',
    title: 'Pond Liner & LLDPE Pit Liner Supplier Pakistan | Enviro Engineers',
    description:
      'Durable pit liners and pond liners in Pakistan from ENVIRO ENGINEERS for agricultural farm ponds, fish farming, rainwater dams, and industrial water pits.',
    keywords:
      'Pit Liner, Pond Liner, Water Storage Liner, Pond Lining Solutions, Pond Liner Installation, Geomembrane in Pakistan, Farm Pond Liner Pakistan',
    h1: 'Pit Liners, Pond Liners & Water Storage Lining Solutions in Pakistan',
    eyebrow: 'Zero-Seepage Reservoirs · Agriculture, Aquaculture & Industry',
    heroSummary:
      'Impermeable pit liners and pond liners engineered by ENVIRO ENGINEERS to stop water loss in rural village storage ponds, citrus orchards, solar-pumped farms, commercial fish ponds, and industrial buffer pits across Pakistan.',
    heroImage: MEDIA_REGISTRY.images.pakistanVillagePond,
    heroImageAlt: 'Agricultural water storage pond in Pakistan lined with black HDPE pond liner',
    serviceType: 'Pond Liner and Pit Liner Supply and Installation',
    primaryCtaTopic: 'Pond Liner & Pit Liner Project Quote',
    sections: [
      {
        heading: 'Solving Water Loss with Engineered Pond & Pit Liners',
        paragraphs: [
          'Across Punjab, Sindh, Balochistan, and Potohar, unlined earthen water pits and farm ponds lose substantial stored water every day through sandy and silty soil beds. Lining excavated basins with UV-stabilized HDPE or flexible LLDPE geomembrane converts leaky earthwork into dependable multi-year storage.',
          'Whether storing canal warabandi turns for drip irrigation, rainwater runoff in barani check dams, or clear water for commercial aquaculture, ENVIRO ENGINEERS sizes and installs pond liners built for site soils.',
        ],
        bullets: [
          'Stops vertical and lateral soil percolation in permeable farmland and sandy desert belts.',
          'Keeps stored fresh water free of mud turbidity that clogs solar pumps and drip emitters.',
          'Anchored firmly inside excavated perimeter crest trenches to prevent wind uplift.',
          'Cleanable interior liner surfaces simplify aquaculture harvesting and routine desilting.',
        ],
      },
      {
        heading: 'Pit Liner & Pond Liner Applications',
        paragraphs: [
          'Our engineering desk matches polymer formulation and geotextile underlayment to each basin’s depth, embankment slope, and stored liquid.',
        ],
        bullets: [
          'Agricultural water storage ponds, orchard reservoirs, and solar irrigation buffer basins.',
          'Commercial fish farming and village aquaculture ponds.',
          'Industrial process water pits, firefighting reserves, and brine holding pits.',
          'Dairy farm slurry lagoons and rainwater harvesting check dams.',
        ],
      },
    ],
    pakistanServiceRegions: [
      {
        city: 'Multan, Sargodha, Bahawalpur & Rural Punjab',
        context:
          'Field installation of village farm pond liners, citrus orchard reservoirs, and solar-pumped water storage pits.',
      },
      {
        city: 'Lahore & Faisalabad',
        context:
          'Industrial buffer pits, firefighting storage ponds, and commercial estate reservoirs supplied from our Lahore office.',
      },
      {
        city: 'Potohar (Chakwal, Attock, Rawalpindi, Islamabad)',
        context:
          'Rainwater check dams and terraced farm pond liners paired with geotextile protection over stony soils.',
      },
      {
        city: 'Karachi & Interior Sindh',
        context:
          'Aquaculture fish pond liners, evaporation pits, and agricultural storage basins.',
      },
    ],
    faqs: [
      {
        question: 'What details should I share to get a pond liner or pit liner quote?',
        answer:
          'Share the pond length, width, and depth (or total area), soil condition (sandy, clay, or rocky), your village or city location, and whether you need liner rolls only or complete installation.',
      },
      {
        question: 'Can a geomembrane pond liner handle rocky or stony soil?',
        answer:
          'Yes, after removing sharp loose stones and compacting the subgrade, a protective nonwoven geotextile cushion is laid under the geomembrane liner to prevent puncture.',
      },
    ],
    relatedPaths: [
      '/hdpe-geomembrane',
      '/geotextile',
      '/geomembrane-installation',
      '/guides/how-to-select-a-pond-liner',
      '/guides/plan-water-storage-pond-lining-project',
    ],
  },
  {
    path: '/geotextile',
    navLabel: 'Geotextile',
    title: 'Nonwoven Geotextile Fabric Supplier Pakistan | Enviro Engineers',
    description:
      'ENVIRO ENGINEERS supplies needle-punched nonwoven and woven geotextile fabrics in Pakistan for liner cushioning, filtration, drainage, and soil separation.',
    keywords:
      'Geotextile, Nonwoven Geotextile, Non-Woven Geotextile, Geotextile Fabric, Geotextile Supplier Pakistan, Geotextile Suppliers in Pakistan, Nonwoven Geotextile Suppliers Pakistan',
    h1: 'Nonwoven Geotextile & Civil Geosynthetic Fabrics in Pakistan',
    eyebrow: 'Protection, Filtration & Separation · Civil & Containment Layers',
    heroSummary:
      'Needle-punched nonwoven and woven geotextile fabrics supplied across Pakistan by ENVIRO ENGINEERS to protect geomembrane liners from subgrade puncture, stabilize roadbeds, and maintain subsurface drainage.',
    heroImage: MEDIA_REGISTRY.productPhotos.geotextile,
    heroImageAlt: 'White needle-punched nonwoven geotextile rolls supplied in Pakistan',
    serviceType: 'Geotextile Fabric Supply and System Integration',
    primaryCtaTopic: 'Nonwoven Geotextile Supply Inquiry',
    sections: [
      {
        heading: 'Why Nonwoven Geotextile Is Essential Under Geomembrane Liners',
        paragraphs: [
          'Even high-strength HDPE geomembranes can experience concentrated stress when pressed by water head against sharp stones, gravel, or compacted clods. Placing a needle-punched nonwoven geotextile cushion beneath (and where cover soil is used, above) the geomembrane absorbs point loads and preserves barrier integrity.',
          'Beyond containment protection, ENVIRO ENGINEERS supplies permeable geotextile fabrics engineered for civil filtration, French drains, and soil separation across infrastructure projects in Pakistan.',
        ],
        bullets: [
          'High puncture cushioning capacity protecting geomembranes over rocky or coarse subgrades.',
          'Permits groundwater and pore-pressure drainage without allowing fine soil migration (piping).',
          'Improves embankment interface friction when paired with textured containment liners.',
          'Available in multiple GSM unit weights matched to aggregate angularity and water head.',
        ],
      },
      {
        heading: 'Civil & Containment Applications of Geotextile Fabric',
        paragraphs: [
          'Geotextiles serve dual roles in water conservation earthworks and civil construction projects nationwide.',
        ],
        bullets: [
          'Under-liner and over-liner protection cushions in ponds, reservoirs, canals, and landfills.',
          'Subsurface French drains, retaining wall drainage wraps, and groundwater relief blankets.',
          'Soil separation between soft subgrade clays and crushed stone road or embankment bases.',
          'Erosion-control filter layers beneath riprap along canal banks and spillways.',
        ],
      },
    ],
    pakistanServiceRegions: [
      {
        city: 'Lahore, Islamabad & Rawalpindi',
        context:
          'Prompt geotextile roll dispatch from Lahore for civil drainage, retaining walls, and rocky-soil pond cushioning.',
      },
      {
        city: 'Faisalabad, Multan & Industrial Zones',
        context:
          'Composite nonwoven geotextile and HDPE packages for industrial effluent lagoons and factory containment basins.',
      },
      {
        city: 'Karachi & Nationwide Sites',
        context:
          'Bulk roll supply for port, highway, drainage, and environmental engineering contractors.',
      },
    ],
    faqs: [
      {
        question: 'How are nonwoven geotextile sheets joined on site?',
        answer:
          'Adjacent nonwoven geotextile panels are overlapped per engineering specifications and either heat-tacked with hot-air tools or sewn continuously using industrial portable bag-closer machines.',
      },
      {
        question: 'Should geotextile be left exposed to sunlight permanently?',
        answer:
          'No. Standard polypropylene/polyester geotextiles should be covered promptly by the geomembrane, ballast aggregate, or protective soil cover to avoid prolonged UV degradation.',
      },
    ],
    relatedPaths: [
      '/hdpe-geomembrane',
      '/pit-pond-liner',
      '/geomembrane-installation',
      '/guides/nonwoven-geotextile-in-civil-engineering',
      '/guides/geotextile-drainage-filtration-separation',
    ],
  },
  {
    path: '/geomembrane-installation',
    navLabel: 'Geomembrane Installation',
    title: 'Geomembrane Installation & Poly Lock Pakistan | Enviro Engineers',
    description:
      'Professional geomembrane installation, hot-wedge thermal welding, extrusion sealing, and seam pressure testing across Pakistan by ENVIRO ENGINEERS.',
    keywords:
      'Geomembrane Installation, Geomembrane Installer, Geomembrane Installation Services, HDPE Geomembrane Installation, Geomembrane Lining, Pond Liner Installation, Reservoir Lining, Canal Lining, Waterproofing Membrane Installation',
    h1: 'Geomembrane Installation, Thermal Welding & Lining Services in Pakistan',
    eyebrow: 'Field Engineering Execution · Subgrade to Commissioning QA',
    heroSummary:
      'Trained field installation teams from ENVIRO ENGINEERS delivering subgrade conditioning, panel layout, dual-track hot-wedge thermal welding, Poly Lock concrete tie-ins, and seam testing across Pakistan.',
    heroImage: MEDIA_REGISTRY.images.thermalWeldingCrew,
    heroImageAlt: 'ENVIRO ENGINEERS installation crew performing automated hot-wedge welding on HDPE liner',
    serviceType: 'Geomembrane Installation and Seam Welding Services',
    primaryCtaTopic: 'Geomembrane Installation Services Quote',
    sections: [
      {
        heading: 'Our Structured Field Installation Workflow',
        paragraphs: [
          'A geomembrane barrier is only as dependable as its subgrade preparation, seam welding discipline, and concrete transitions. ENVIRO ENGINEERS executes every reservoir, canal, lagoon, and waterproofing project through repeatable engineering quality steps.',
        ],
        bullets: [
          '1. Subgrade Conditioning & Anchor Trenching: Clearing sharp stones/roots, compacting side slopes, and excavating perimeter crest anchor trenches.',
          '2. Geotextile Underlayment: Deploying needle-punched nonwoven geotextile cushion layers where soil angularity requires protection.',
          '3. Disciplined Panel Layout & Ballasting: Unrolling HDPE/LLDPE/PVC sheets with minimized T-seams and clean overlaps secured against wind.',
          '4. Automated Dual-Track Hot-Wedge Welding: Thermally fusing primary overlaps while forming a central test channel between dual weld tracks.',
          '5. Extrusion Fillet Detailing & Poly Lock Tie-Ins: Fabricating pipe boots and welding liners flush onto cast-in-place HDPE Poly Lock strips on concrete headwalls.',
          '6. Non-Destructive Seam Verification: Performing calibrated air-channel pressure tests and vacuum-box checks prior to water filling.',
        ],
      },
      {
        heading: 'Preventing Leaks at Critical Transitions',
        paragraphs: [
          'Most reservoir and canal leaks start around concrete intake gates, pump suction pipes, and sharp corners rather than flat liner panels. Our field crews detail custom HDPE pipe boots, extrusion-welded patches, and Poly Lock concrete embeds so the entire basin acts as a single watertight envelope.',
        ],
      },
    ],
    pakistanServiceRegions: [
      {
        city: 'Lahore & All Punjab Districts',
        context:
          'Mobilization of welding technicians, calibrated wedge welders, extrusion guns, and seam test rigs from our Lahore engineering base.',
      },
      {
        city: 'Multan, Bahawalpur, Faisalabad & Sargodha',
        context:
          'Turnkey pond lining, irrigation canal lining, and industrial effluent lagoon installation.',
      },
      {
        city: 'Islamabad, Rawalpindi, Karachi & Nationwide',
        context:
          'Scheduled field crew deployment for commercial waterproofing, bulk reservoirs, and industrial containment facilities across Pakistan.',
      },
    ],
    faqs: [
      {
        question: 'Do you handle both material supply and full installation?',
        answer:
          'Yes. Clients can book a complete supply-and-installation package with ENVIRO ENGINEERS, or request field welding and seam testing support for site-supplied geomembrane projects.',
      },
      {
        question: 'How are field seams checked before filling a pond or reservoir?',
        answer:
          'Dual-track hot-wedge seams are checked via calibrated air-channel pressure testing, while extrusion-welded details, T-seams, and pipe boots undergo vacuum-box or spark inspection.',
      },
    ],
    relatedPaths: [
      '/hdpe-geomembrane',
      '/pit-pond-liner',
      '/geotextile',
      '/guides/geomembrane-installation-planning-qa',
      '/guides/geomembrane-lining-for-water-reservoirs',
    ],
  },
];

export const GUIDE_ARTICLES: GuideArticleData[] = [
  {
    slug: 'what-is-hdpe-geomembrane',
    path: '/guides/what-is-hdpe-geomembrane',
    title: 'What Is HDPE Geomembrane & Its Uses? | ENVIRO ENGINEERS',
    description:
      'Technical guide explaining HDPE geomembrane liners, UV stabilization, chemical resistance, and civil, agricultural, and industrial uses in Pakistan.',
    h1: 'What Is HDPE Geomembrane and Where Is It Used?',
    category: 'Material Science',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.evaporationPonds,
    heroImageAlt: 'Exposed black HDPE geomembrane containment ponds engineered for zero seepage',
    summary:
      'An engineering overview of High-Density Polyethylene (HDPE) geomembrane sheets, how they stop seepage, and why they are widely specified across Pakistan.',
    sections: [
      {
        heading: 'Understanding HDPE Geomembrane',
        paragraphs: [
          'An HDPE geomembrane is a synthetic, very-low-permeability polymeric barrier extruded from high-density polyethylene resin blended with carbon black and thermal stabilizers. It replaces or reinforces porous clay or cracked concrete in water and waste containment structures.',
          'Because panels are thermally fused on site using hot-wedge and extrusion welding machines, an installed HDPE liner forms a continuous, watertight membrane across multi-acre reservoirs and lagoons.',
        ],
      },
      {
        heading: 'Primary Uses Across Pakistan',
        paragraphs: [
          'From rural agricultural ponds to municipal and factory treatment lagoons, HDPE geomembranes solve persistent water loss and groundwater contamination challenges.',
        ],
        bullets: [
          'Village agricultural water storage ponds and orchard irrigation buffer basins.',
          'Irrigation canals and distributaries losing water through sandy plains.',
          'Industrial effluent lagoons, brine evaporation cells, and dairy biogas ponds.',
          'Municipal landfill base liners and environmental containment cells.',
        ],
      },
    ],
    keyTakeaways: [
      'Carbon-black stabilization equips HDPE sheets for prolonged exposed UV service.',
      'Dual-track thermal welding enables pressure testing of field seams before water filling.',
      'Smooth and slope-textured finishes match flat floors and inclined embankments.',
    ],
    relatedServicePath: '/hdpe-geomembrane',
    relatedServiceLabel: 'Explore HDPE Geomembrane Supply & Specs',
  },
  {
    slug: 'hdpe-vs-pvc-geomembrane',
    path: '/guides/hdpe-vs-pvc-geomembrane',
    title: 'HDPE vs PVC Geomembrane Differences | ENVIRO ENGINEERS',
    description:
      'Compare HDPE vs PVC geomembrane flexibility, UV stability, welding methods, and best-fit civil, tank, or farm pond lining applications in Pakistan.',
    h1: 'HDPE vs PVC Geomembrane: Applications and Engineering Differences',
    category: 'Material Selection',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.waterproofingNew,
    heroImageAlt: 'Structural concrete waterproofing barrier compared with exposed geomembrane containment',
    summary:
      'Choosing between HDPE and PVC geomembranes depends on sunlight exposure, structural geometry, chemical load, and installation conditions.',
    sections: [
      {
        heading: 'Key Material & Performance Differences',
        paragraphs: [
          'HDPE geomembranes have higher stiffness and exceptional chemical and UV durability, making them the benchmark for sun-exposed reservoirs, open agricultural ponds, canals, and effluent lagoons.',
          'PVC geomembranes are plasticized for high pliability, allowing easy folding and detailing inside underground concrete water tanks, basement walls, tunnels, and covered civil structures.',
        ],
        bullets: [
          'UV Exposure: HDPE excels in exposed outdoor basins; PVC is generally specified buried or covered.',
          'Flexibility: PVC conforms tightly to sharp structural corners; HDPE offers higher chemical resistance.',
          'Welding: HDPE uses dual-track hot-wedge and extrusion fusion; PVC uses hot-air or solvent welding.',
        ],
      },
      {
        heading: 'When to Use LLDPE as a Middle Ground',
        paragraphs: [
          'Where an exposed pond or cap sits over compressible or uneven soils, Linear Low-Density Polyethylene (LLDPE) combines polyethylene chemical resilience with higher multi-axial elongation.',
        ],
      },
    ],
    keyTakeaways: [
      'Use UV-stabilized HDPE for exposed ponds, canals, and wastewater lagoons.',
      'Use pliable PVC for concrete basements, underground tanks, and covered civil works.',
      'Consider LLDPE when differential soil settlement or contoured slopes are expected.',
    ],
    relatedServicePath: '/pvc-geomembrane',
    relatedServiceLabel: 'Compare PVC & HDPE Containment Systems',
  },
  {
    slug: 'how-to-select-a-pond-liner',
    path: '/guides/how-to-select-a-pond-liner',
    title: 'How to Select a Pond Liner | ENVIRO ENGINEERS Pakistan',
    description:
      'Practical checklist for selecting a pond liner or pit liner in Pakistan based on soil type, pond depth, UV exposure, and geotextile protection.',
    h1: 'How to Select a Pond Liner for Water Storage Projects',
    category: 'Pond Lining',
    readTime: '4 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.pakistanVillagePond,
    heroImageAlt: 'Lined village agricultural pond conserving fresh irrigation water in Pakistan',
    summary:
      'Step-by-step engineering criteria for choosing the right pond liner, thickness profile, and cushion layer for farms, orchards, and fish ponds.',
    sections: [
      {
        heading: 'Four Engineering Factors That Govern Pond Liner Selection',
        paragraphs: [
          'Selecting a pond liner solely by lowest roll price often leads to premature tearing on stony soils or UV cracking under intense summer sun. Matching polymer and under-layer protection to site geology protects your investment.',
        ],
        bullets: [
          'Subgrade Soil Condition: Sandy/loamy soils allow direct lined placement after compaction, whereas gravel or fractured rock requires a nonwoven geotextile cushion.',
          'Sunlight Exposure: Open agricultural and solar-pumped ponds require UV-stabilized HDPE or LLDPE sheets.',
          'Water Chemistry & Use: Fresh irrigation, fish farming, and industrial brine/effluent each place distinct durability demands on the liner.',
          'Embankment Slope & Anchoring: Safe slope ratios and buried crest anchor trenches prevent liner slip during rapid drawdown.',
        ],
      },
    ],
    keyTakeaways: [
      'Never lay a thin liner directly over sharp stones or roots without compaction and geotextile.',
      'Always factor perimeter anchor trench run-out into sheet area calculations.',
      'Use welded pipe boots wherever pump suction or inlet pipes cross the liner.',
    ],
    relatedServicePath: '/pit-pond-liner',
    relatedServiceLabel: 'Explore Pit Liner & Pond Liner Solutions',
  },
  {
    slug: 'geomembrane-lining-for-water-reservoirs',
    path: '/guides/geomembrane-lining-for-water-reservoirs',
    title: 'Geomembrane Lining for Water Reservoirs | ENVIRO ENGINEERS',
    description:
      'How engineered HDPE and LLDPE geomembrane lining systems stop seepage in municipal water reservoirs, farm dams, and irrigation canals across Pakistan.',
    h1: 'Geomembrane Lining for Water Reservoirs and Irrigation Canals',
    category: 'Water Infrastructure',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.aerialReservoir,
    heroImageAlt: 'Aerial view of an HDPE geomembrane-lined bulk water reservoir',
    summary:
      'Engineering overview of reservoir embankment geometry, textured slope liners, Poly Lock concrete headwall tie-ins, and canal seepage control.',
    sections: [
      {
        heading: 'Stopping Percolation Losses in Bulk Storage & Canals',
        paragraphs: [
          'Large water reservoirs and irrigation canals constructed purely in unlined earth lose substantial stored water into permeable strata, while rigid unreinforced concrete linings crack over time due to thermal movement and soil settlement.',
          'Lining compacted earthen embankments with smooth or textured HDPE geomembranes isolates the water body from surrounding soils at lower civil complexity than all-concrete tanks.',
        ],
        bullets: [
          'Textured geomembrane grades increase interface friction on reservoir side slopes.',
          'Cast-in-place HDPE Poly Lock profiles seal liner edges directly into concrete inlet gates and spillways.',
          'Subsurface drainage relief beneath the liner protects against groundwater uplift when the reservoir is empty.',
        ],
      },
    ],
    keyTakeaways: [
      'Dual-track hot-wedge welding minimizes field seams across large reservoir floors.',
      'Concrete headwalls and culverts require mechanical Poly Lock transitions.',
      'Consistent anchor trench backfilling secures slopes against wind uplift.',
    ],
    relatedServicePath: '/geomembrane-installation',
    relatedServiceLabel: 'View Reservoir & Canal Installation Services',
  },
  {
    slug: 'nonwoven-geotextile-in-civil-engineering',
    path: '/guides/nonwoven-geotextile-in-civil-engineering',
    title: 'Nonwoven Geotextile in Civil Works | ENVIRO ENGINEERS',
    description:
      'Learn how needle-punched nonwoven geotextile protects geomembranes from puncture, stabilizes soft subgrades, and manages drainage in civil works.',
    h1: 'The Role of Nonwoven Geotextile in Civil Engineering',
    category: 'Geosynthetics',
    readTime: '4 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.geotextileLayering,
    heroImageAlt: 'White nonwoven geotextile cushion installed beneath textured black HDPE geomembrane',
    summary:
      'Why civil and environmental engineers pair needle-punched nonwoven geotextiles with geomembranes, aggregate drains, and earthwork foundations.',
    sections: [
      {
        heading: 'What Nonwoven Geotextile Accomplishes in Containment & Civil Works',
        paragraphs: [
          'Needle-punched nonwoven geotextiles are permeable felt-like geosynthetic fabrics made from interlocking polypropylene or polyester fibers. Under hydraulic water pressure in a reservoir or landfill, a geotextile cushions the geomembrane against angular gravel stones.',
          'In roadbeds, embankments, and retaining structures, geotextiles prevent fine underlying clay from pumping upward into clean crushed aggregate while allowing water to drain freely.',
        ],
        bullets: [
          'Puncture Protection: Shields HDPE and PVC liners against aggregate indentation.',
          'Filtration & Drainage: Wraps perforated subsurface pipes and gravel drainage blankets.',
          'Soil Separation: Maintains structural strength of compacted aggregate over soft soils.',
        ],
      },
    ],
    keyTakeaways: [
      'Unit weight (GSM) should increase with aggregate size and water head depth.',
      'Continuous overlap and sewing/tacking prevents gaps during liner unrolling.',
      'Covering geotextile promptly protects polymer fibers from UV exposure.',
    ],
    relatedServicePath: '/geotextile',
    relatedServiceLabel: 'Explore Nonwoven Geotextile Specifications',
  },
  {
    slug: 'geomembrane-installation-planning-qa',
    path: '/guides/geomembrane-installation-planning-qa',
    title: 'Geomembrane Installation & Seam QA | ENVIRO ENGINEERS',
    description:
      'Checklist covering subgrade inspection, trial welds, hot-wedge seam fusion, extrusion patching, and non-destructive pressure testing for geomembranes.',
    h1: 'Geomembrane Installation: Project Planning and Quality Considerations',
    category: 'Installation QA',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.leakageTestingQa,
    heroImageAlt: 'Technician performing calibrated air-pressure seam integrity test on welded HDPE liner',
    summary:
      'Key planning steps and non-destructive seam quality checks that ensure long-term watertight performance on geomembrane installation sites.',
    sections: [
      {
        heading: 'Planning and Field Quality Assurance',
        paragraphs: [
          'Successful geomembrane installation begins before the first roll arrives on site. Compaction quality, anchor trench geometry, weather windows, and seam testing discipline directly govern containment life.',
        ],
        bullets: [
          'Subgrade Acceptance: Ensure smooth, rolled surfaces free of standing water, sharp gravel, and vegetation.',
          'Trial Welds: Run test fusion strips at shift start or weather changes to calibrate temperature and speed.',
          'Dual-Track Air-Channel Pressure Testing: Pressurize the center channel of hot-wedge seams to verify continuous seal integrity.',
          'Vacuum-Box Testing: Check extrusion welds at T-joints, patches, sumps, and pipe boots.',
        ],
      },
    ],
    keyTakeaways: [
      'Never weld wet, dusty, or oil-contaminated overlap edges.',
      'Minimize horizontal T-seams on steep slopes through smart panel layout.',
      'Document seam tests prior to backfilling anchor trenches or filling the basin.',
    ],
    relatedServicePath: '/geomembrane-installation',
    relatedServiceLabel: 'Request Geomembrane Installation Support',
  },
  {
    slug: 'geotextile-drainage-filtration-separation',
    path: '/guides/geotextile-drainage-filtration-separation',
    title: 'Geotextile Drainage & Soil Separation | ENVIRO ENGINEERS',
    description:
      'Learn how permeable nonwoven geotextile fabrics prevent soil clogging in French drains, retaining walls, canal bank revetments, and road sub-bases.',
    h1: 'Geotextile Uses in Drainage, Filtration and Soil Separation',
    category: 'Geosynthetics',
    readTime: '4 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.pkAnchorTrench,
    heroImageAlt: 'Geotextile fabric and geomembrane tucked cleanly into perimeter soil anchor trench',
    summary:
      'Understanding permittivity, apparent opening size, and practical site detailing when using geotextiles for civil drainage and soil stabilization.',
    sections: [
      {
        heading: 'Balancing Water Flow With Soil Retention',
        paragraphs: [
          'In unlined gravel French drains or retaining wall backfill, migrating silt gradually clogs drainage voids, causing hydrostatic pressure buildup. Wrapping clean aggregate in a nonwoven geotextile allows water to enter freely while holding soil particles in place.',
          'In canal banks and erosion revetments, geotextile filter layers sit beneath stone riprap to prevent wave action from washing away underlying embankment soil.',
        ],
        bullets: [
          'Subsurface groundwater relief beneath lined reservoirs and concrete basements.',
          'Retaining wall and bridge abutment drainage blankets.',
          'Stabilization separation between saturated clays and structural crushed stone.',
        ],
      },
    ],
    keyTakeaways: [
      'Match geotextile apparent opening size to fine site soil gradation.',
      'Overlap seams generously inside drainage trenches to prevent soil intrusion.',
      'Combine geotextile relief layers with geomembranes in high-water-table zones.',
    ],
    relatedServicePath: '/geotextile',
    relatedServiceLabel: 'View Geotextile Fabric Options',
  },
  {
    slug: 'plan-water-storage-pond-lining-project',
    path: '/guides/plan-water-storage-pond-lining-project',
    title: 'Plan a Water Storage Pond Liner Project | ENVIRO ENGINEERS',
    description:
      'Step-by-step guide for Pakistani farms, orchards, and facilities planning a geomembrane-lined water storage pond from excavation to commissioning.',
    h1: 'How to Plan a Water Storage Pond Lining Project',
    category: 'Project Planning',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.freshwaterSolarPond,
    heroImageAlt: 'Solar-pumped fresh water storage reservoir lined with geomembrane surrounded by farmland',
    summary:
      'From sizing storage volume and safe embankment slopes to anchor trench dimensions and solar pump intake detailing.',
    sections: [
      {
        heading: 'Practical Planning Sequence for Farm & Facility Reservoirs',
        paragraphs: [
          'Well-planned excavation saves material waste and simplifies field welding. Before excavating, determine required storage volume, water depth, safe side-slope gradient, and pump suction placement.',
        ],
        bullets: [
          '1. Geometry & Side Slopes: Stable embankment slopes (typically 1V:2H to 1V:3H depending on soil) prevent slumping and make liner installation safer.',
          '2. Anchor Trench Allowance: Allow an extra run-out around the perimeter crest to tuck and backfill the liner securely.',
          '3. Inlet & Suction Detailing: Route pump suction lines over the berm crest or through custom welded HDPE pipe boots rather than cutting unsealed holes.',
          '4. Pre-Commissioning Inspection: Inspect every seam and remove tools before opening the canal or tubewell inflow.',
        ],
      },
    ],
    keyTakeaways: [
      'Gentle compacted side slopes reduce embankment erosion and weld stress.',
      'Over-the-crest suction piping avoids unnecessary below-waterline penetrations.',
      'Fencing around lined farm ponds protects the barrier from livestock hooves.',
    ],
    relatedServicePath: '/pit-pond-liner',
    relatedServiceLabel: 'Plan Your Pond Liner Project With Us',
  },
  {
    slug: 'geomembrane-wastewater-containment',
    path: '/guides/geomembrane-wastewater-containment',
    title: 'Wastewater Containment Geomembranes | ENVIRO ENGINEERS',
    description:
      'Learn how HDPE geomembranes, geotextile cushions, and Poly Lock concrete embeds isolate industrial effluent and sewage lagoons from groundwater.',
    h1: 'Geomembrane Solutions for Wastewater Containment',
    category: 'Environmental Containment',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.wastewaterFacility,
    heroImageAlt: 'Industrial wastewater containment lagoon lined with chemically resistant HDPE geomembrane',
    summary:
      'Engineering barriers designed to isolate industrial effluent, dairy slurries, and municipal sewage from soil and community aquifers.',
    sections: [
      {
        heading: 'Protecting Groundwater Beneath Treatment Lagoons',
        paragraphs: [
          'Unlined industrial evaporation ponds, agro-processing lagoons, and dairy slurry pits leak pollutants directly into shallow water tables. High-Density Polyethylene (HDPE) geomembranes resist organic acids, alkalis, salts, and biological activity across treatment cycles.',
          'Where effluent lagoons tie into reinforced concrete distribution chambers or weir boxes, cast-in-place HDPE Poly Lock strips allow extrusion welding directly to concrete.',
        ],
        bullets: [
          'Primary chemically resistant HDPE liner over protective nonwoven geotextile cushion.',
          'Gas-venting relief trenches under anaerobic or high-organic-load lagoons.',
          'Leak-detection double-liner options for sensitive industrial containment sites.',
        ],
      },
    ],
    keyTakeaways: [
      'Always verify effluent temperature and chemical composition before specifying liner grade.',
      'Detail concrete inlet headwalls with Poly Lock embed profiles during civil pouring.',
      'Include perimeter monitoring and surface-water diversion berms around lagoons.',
    ],
    relatedServicePath: '/hdpe-geomembrane',
    relatedServiceLabel: 'Explore Industrial & Wastewater HDPE Liners',
  },
  {
    slug: 'geomembrane-materials-faq',
    path: '/guides/geomembrane-materials-faq',
    title: 'Common Questions About Geomembrane Liners | ENVIRO ENGINEERS',
    description:
      'Answers to common engineering and procurement questions about HDPE, LLDPE, PVC geomembranes, geotextile protection, and liner installation in Pakistan.',
    h1: 'Common Questions About Geomembrane Materials and Liners',
    category: 'Buyer FAQ',
    readTime: '5 min read',
    dateModified: '2026-11-30',
    heroImage: MEDIA_REGISTRY.images.geomembraneRollsYard,
    heroImageAlt: 'Industrial geomembrane rolls staged for inspection and project dispatch in Pakistan',
    summary:
      'Direct technical answers for farm owners, civil contractors, and procurement engineers comparing geomembrane polymers, testing methods, and installation.',
    sections: [
      {
        heading: 'Frequently Asked Material & Procurement Questions',
        paragraphs: [
          'Clients ordering geomembranes in Pakistan often ask how HDPE, LLDPE, and PVC differ in real service conditions, whether geotextile is always mandatory, and what determines project cost.',
          'Material selection is always governed by UV exposure, basin soil angularity, embankment slope angle, fluid chemistry, and concrete junction details rather than one universal sheet.',
        ],
        bullets: [
          'What is the difference between HDPE, LLDPE, and PVC? HDPE suits open UV-exposed ponds and effluent lagoons; LLDPE adds elongation for uneven subgrades; pliable PVC fits concrete tanks, basements, and covered civil works.',
          'Do I always need nonwoven geotextile? Geotextile cushioning is essential whenever the subgrade contains angular stones, gravel, or coarse clods, or where protective soil cover sits over the liner.',
          'How are pricing and roll quantities calculated? Pricing is quoted per project against thickness specification, surface finish, anchor-trench run-out area, and supply-only vs. turnkey installation.',
        ],
      },
    ],
    keyTakeaways: [
      'Share site dimensions, soil type, and stored liquid to confirm the right liner polymer.',
      'Include perimeter crest anchor trenches when measuring total liner area.',
      'Insist on dual-track air-channel pressure checks and vacuum-box QA on field welds.',
    ],
    relatedServicePath: '/hdpe-geomembrane',
    relatedServiceLabel: 'Request Material Guidance & Project Quote',
  },
];

export const ALL_INDEXABLE_ROUTES = [
  { path: '/', lastmod: '2026-12-07', changefreq: 'weekly', priority: '1.0' },
  ...SEO_LANDING_PAGES.map((p) => ({
    path: p.path,
    lastmod: '2026-12-07',
    changefreq: 'weekly',
    priority: '0.9',
  })),
  { path: '/guides', lastmod: '2026-12-07', changefreq: 'weekly', priority: '0.8' },
  ...GUIDE_ARTICLES.map((g) => ({
    path: g.path,
    lastmod: g.dateModified,
    changefreq: 'monthly',
    priority: '0.7',
  })),
];
