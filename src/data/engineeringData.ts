import { MEDIA_REGISTRY } from './siteConfig';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  applications: string[];
  benefits: string[];
  technicalOverview: string;
}

export interface ProductItem {
  id: 'hdpe' | 'lldpe' | 'pvc' | 'geotextile' | 'polylock';
  name: string;
  shortName: string;
  category: 'Geomembranes' | 'Geosynthetics' | 'Anchoring Systems';
  polymerType: string;
  summary: string;
  overview: string;
  properties: string[];
  applications: string[];
  considerations: string[];
  photoUrl: string | null;
}

export interface ApplicationSector {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  challenge: string;
  solution: string;
  materials: string[];
  practicalExplanation: string;
}

export interface IllustrativeProject {
  id: string;
  title: string;
  category:
    | 'Water Reservoirs'
    | 'Geomembrane Lining'
    | 'Wastewater Containment'
    | 'Industrial Containment'
    | 'Water Conservation'
    | 'Waterproofing';
  label: string;
  image: string;
  imageAlt: string;
  summary: string;
  scopeDetails: string;
  systemComponents: string[];
}

export interface PointByPointFeature {
  number: string;
  viewLabel: string;
  title: string;
  summary: string;
  bullets: string[];
  image: string;
  imageAlt: string;
  cropTop?: boolean;
}

export interface TerrainCriterion {
  code: string;
  region: string;
  title: string;
  soilChallenge: string;
  recommendedSystem: string;
  image: string | null;
  imageAlt?: string;
  cropTop?: boolean;
}

export const PAKISTAN_WATER_PROTECTION_POINTS: PointByPointFeature[] = [
  {
    number: '01',
    viewLabel: 'Longitudinal Canal View · Punjab Plains',
    title: 'Stopping Canal & Watercourse (Khala) Seepage Across Pakistan',
    summary:
      'Unlined earthen distributaries and village watercourses lose vast volumes of scarce irrigation water into sandy and loamy soils before reaching tail-end farmlands.',
    bullets: [
      'Continuous black HDPE geomembrane lining along trapezoidal slopes stops vertical and lateral percolation.',
      'Delivers substantially more canal turn water directly to village wheat, cotton, rice, and sugarcane fields.',
      'Prevents adjacent farmland waterlogging and soil salinity caused by chronic canal leakage.',
    ],
    image: MEDIA_REGISTRY.images.pkTrapezoidalCanal,
    imageAlt: 'Longitudinal field view of a trapezoidal agricultural canal in rural Punjab Pakistan lined with black HDPE geomembrane',
  },
  {
    number: '02',
    viewLabel: 'Village Reservoir View · Orchard & Crop Fields',
    title: 'Village-to-Village Agricultural Water Storage Ponds',
    summary:
      'Because canal warabandi turns arrive on fixed schedules while crops need steady irrigation, lined village storage ponds empower farming communities to store water safely on site.',
    bullets: [
      'Converts excavated earthen ponds in villages into reliable, zero-seepage fresh water reservoirs.',
      'Captures surplus canal turn flows and monsoon rainwater cleanly for drip and sprinkler networks.',
      'Eliminates embankment slumping, weed overgrowth, and repeated desilting labor.',
    ],
    image: MEDIA_REGISTRY.images.pakistanVillagePond,
    imageAlt: 'Aerial view of a rural village water storage pond in Pakistan lined with HDPE geomembrane surrounded by fields',
  },
  {
    number: '03',
    viewLabel: 'Terraced Hills View · Potohar & Northern Catchments',
    title: 'Rainwater Harvesting & Terraced Check Dams in Barani Regions',
    summary:
      'Across rain-fed regions such as Potohar, Chakwal, Attock, and hilly orchards, intense monsoon runoff disappears down ravines unless captured inside impermeable hill-terrace reservoirs.',
    bullets: [
      'Geomembrane-lined terraced basins retain rainwater runoff cleanly over fractured rock and porous gravel soils.',
      'Supplies olive, citrus, and stone-fruit orchards through dry summer months without deep bore-well depletion.',
      'Textured slope membranes maintain grip and stability along stepped stone and earthen embankments.',
    ],
    image: MEDIA_REGISTRY.images.pkPotoharDam,
    imageAlt: 'Elevated three-quarter view of a terraced rainwater harvesting reservoir lined with black HDPE geomembrane in Potohar hills',
  },
  {
    number: '04',
    viewLabel: 'Solar & Drip Irrigation View · Off-Grid Farms',
    title: 'Fresh Water Retention Integrated With Solar Pumping',
    summary:
      'Pairing lined agricultural reservoirs with solar pumping installations allows growers across rural Pakistan to run pressurized drip and sprinkler irrigation cleanly without diesel or grid dependence.',
    bullets: [
      'Carbon-black UV stabilization resists years of intense Pakistani summer sunlight.',
      'Keeps stored fresh water clear and free of suspended clay that clogs drip emitters and filters.',
      'Scalable footprint from single-farm buffer tanks to large cooperative village reservoirs.',
    ],
    image: MEDIA_REGISTRY.images.freshwaterSolarPond,
    imageAlt: 'Solar-pumped fresh water storage reservoir lined with geomembrane surrounded by green irrigated farmland',
  },
  {
    number: '05',
    viewLabel: 'Rural Aquaculture View · Village Fisheries',
    title: 'Aquaculture & Commercial Fish Farming Lined Ponds',
    summary:
      'Commercial fish farming across Punjab and Sindh suffers severe water loss and ammonia buildup in unlined mud ponds. Geomembrane lining transforms aquaculture water management.',
    bullets: [
      'Maintains stable pond water levels with sharply reduced tubewell top-up pumping costs.',
      'Smooth liner surface simplifies harvesting, sludge removal, and pond sanitization between cycles.',
      'Inert polyethylene prevents toxic soil seepage and stabilizes water quality for healthier yields.',
    ],
    image: MEDIA_REGISTRY.images.pkVillageFishPond,
    imageAlt: 'Ground-level view of a rural Pakistani fish farming pond lined with black HDPE geomembrane holding clear water',
  },
  {
    number: '06',
    viewLabel: 'Crest Trench View · Field Execution Detail',
    title: 'Disciplined Subgrade Prep, Geotextile Cushion & Anchor Trenching',
    summary:
      'Long-term membrane reliability starts below the sheet. We condition compacted soil slopes, place non-woven geotextile cushioning where needed, and lock liner edges into perimeter anchor trenches.',
    bullets: [
      'Removes sharp stones, roots, and angular clods prior to unrolling liner sheets.',
      'Heavy non-woven geotextile protects geomembranes against gravel puncture under full water head.',
      'Excavated and backfilled crest trenches anchor slopes firmly against wind uplift and hydraulic pull-out.',
    ],
    image: MEDIA_REGISTRY.images.pkAnchorTrench,
    imageAlt: 'Field engineering team tucking white geotextile cushion and black HDPE geomembrane into a perimeter crest anchor trench',
  },
  {
    number: '07',
    viewLabel: 'Concrete Gate & Joint View · Leakage Prevention',
    title: 'Watertight Concrete Headwall & Pipe Penetration Transitions',
    summary:
      'Most pond and canal leaks occur where flexible membranes join rigid concrete intake gates or steel pipes. ENVIRO ENGINEERS details every mechanical junction for monolithic sealing.',
    bullets: [
      'Cast-in-place HDPE Poly Lock profiles embed flush into concrete headwalls for direct liner welding.',
      'Extrusion fillet welding and custom HDPE pipe boots eliminate seepage around inlet and outlet culverts.',
      'Dual-track hot-wedge seams undergo air-channel pressure checks before basin commissioning.',
    ],
    image: MEDIA_REGISTRY.images.pkConcreteHeadwall,
    imageAlt: 'Close-up engineering view of a concrete sluice gate headwall joined watertight to a black HDPE reservoir liner',
  },
  {
    number: '08',
    viewLabel: 'Rural Effluent & Biogas View · Groundwater Protection',
    title: 'Dairy Farm, Agro-Processing & Village Wastewater Containment',
    summary:
      'Unlined dairy lagoons, sugar-mill effluent pits, and industrial wastewater ponds contaminate village hand-pumps and agricultural aquifers. We isolate effluent streams safely from subsoil.',
    bullets: [
      'Chemically resilient HDPE barriers withstand organic acids, salts, brines, and agricultural slurries.',
      'Protects rural community drinking water wells and neighboring farmland from subsurface contamination.',
      'Supports secondary leakage monitoring and evaporation pond containment across industrial zones.',
    ],
    image: MEDIA_REGISTRY.images.pkDairyBiogasLagoon,
    imageAlt: 'Rural dairy and agricultural effluent containment lagoons in Pakistan lined completely with black HDPE geomembrane',
  },
];

export const PAKISTAN_TERRAIN_CRITERIA: TerrainCriterion[] = [
  {
    code: 'CRITERIA 01',
    region: 'Rural Village Reservoirs',
    title: 'Sandy & Permeable Farm Soils',
    soilChallenge:
      'Coarse alluvial sand and porous silt rapidly drain unlined earthen ponds and watercourses before irrigation water reaches crops.',
    recommendedSystem: 'UV-Stabilized HDPE Liner + Perimeter Crest Trench',
    image: MEDIA_REGISTRY.images.fieldVillagePondWelder,
    imageAlt: 'Rural Pakistani village reservoir lined with black HDPE geomembrane and hot-wedge welding unit',
  },
  {
    code: 'CRITERIA 02',
    region: 'Trapezoidal Field Basins',
    title: 'Engineered Cut-and-Fill Reservoirs',
    soilChallenge:
      'Steep excavated side slopes require balanced embankment compaction and anchored panel overlaps without wrinkling.',
    recommendedSystem: 'Trapezoidal Section Geometry + Dual-Track Fusion',
    image: MEDIA_REGISTRY.images.fieldIndustrialPond,
    imageAlt: 'Real field photograph of a newly excavated containment basin lined in black HDPE geomembrane',
  },
  {
    code: 'CRITERIA 03',
    region: 'Nationwide Roll Dispatch',
    title: 'Application-Matched Polymer Supply',
    soilChallenge:
      'Using incorrect polymer density or skipping geotextile under-layers causes stress cracking on rocky subgrades.',
    recommendedSystem: 'HDPE / LLDPE / PVC Rolls + Non-Woven Geotextile Cushioning',
    image: null,
  },
  {
    code: 'CRITERIA 04',
    region: 'Pipe Boots & Structural Tie-Ins',
    title: 'Zero-Leakage Junction Sealing',
    soilChallenge:
      'Pump suction lines, spillways, and concrete valve chambers create stress concentrations prone to seepage.',
    recommendedSystem: 'Extrusion Fillet Welding + Cast-in-Place Poly Lock Embeds',
    image: null,
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'waterproofing-solutions',
    number: '01',
    title: 'Waterproofing Solutions',
    shortTitle: 'Waterproofing',
    summary:
      'Protective membrane barriers engineered to stop hydrostatic seepage and moisture intrusion in concrete tanks and substructures.',
    description:
      'ENVIRO ENGINEERS designs and applies barrier waterproofing systems for concrete reservoirs, treatment chambers, basements, retaining walls, and hydraulic structures—preserving structural steel reinforcement and operational integrity.',
    image: MEDIA_REGISTRY.images.waterproofingNew,
    imageAlt: 'Underground reinforced concrete reservoir wall sealed with teal and charcoal waterproofing membrane',
    applications: [
      'Underground concrete water tanks and treatment chambers',
      'Commercial and industrial building substructures and lift pits',
      'Retaining walls, podium slabs, and concrete spillways',
    ],
    benefits: [
      'Controls hydrostatic groundwater ingress and dampness',
      'Protects concrete reinforcement from moisture corrosion',
      'Accommodates joint movement and pipe penetrations cleanly',
    ],
    technicalOverview:
      'Membrane specification accounts for groundwater head, chemical exposure, joint geometry, and surface preparation prior to positive-side or negative-side barrier installation.',
  },
  {
    id: 'water-conservation',
    number: '02',
    title: 'Water Conservation',
    shortTitle: 'Water Conservation',
    summary:
      'Impermeable lining systems eliminating percolation losses across earthen irrigation canals, village ponds, and buffer reserves.',
    description:
      'Unlined agricultural channels and earthen basins lose substantial water volumes through permeable soils. We engineer seepage-control geomembrane linings tailored for farms, orchards, canal distributaries, and rainwater harvesting infrastructure.',
    image: MEDIA_REGISTRY.images.canalConservation,
    imageAlt: 'Aerial view of a geomembrane-lined agricultural irrigation canal conserving water through farmland',
    applications: [
      'Irrigation canals, watercourses, and farm distributaries',
      'Rainwater harvesting and stormwater retention basins',
      'Solar-pumped village and agricultural buffer reservoirs',
    ],
    benefits: [
      'Minimizes soil seepage and conveyance water loss',
      'Enables reliable storage across sandy or porous terrain',
      'Preserves stored water clarity and irrigation efficiency',
    ],
    technicalOverview:
      'Basin and channel cross-sections are designed around stable side-slope ratios, perimeter anchor trenching, and UV-stabilized liners suited to exposed climatic exposure.',
  },
  {
    id: 'wastewater-containment',
    number: '03',
    title: 'Wastewater Containment',
    shortTitle: 'Wastewater Containment',
    summary:
      'Chemically resilient containment barriers isolating industrial effluent, sewage lagoons, and process water from groundwater.',
    description:
      'Industrial processing plants and municipal treatment facilities require dependable isolation for effluent ponds and oxidation lagoons. We provide low-permeability lining systems engineered to protect surrounding soils and subsurface aquifers.',
    image: MEDIA_REGISTRY.images.wastewaterFacility,
    imageAlt: 'Industrial wastewater containment basin lined with black HDPE geomembrane and inlet piping',
    applications: [
      'Industrial effluent equalization and treatment lagoons',
      'Municipal sewage oxidation and stabilization ponds',
      'Leachate containment cells and process brine basins',
    ],
    benefits: [
      'Resists varied pH levels, organic loads, and industrial salts',
      'Safeguards local groundwater tables from effluent migration',
      'Supports secondary containment and leak-collection layers',
    ],
    technicalOverview:
      'HDPE geomembranes are typically paired with non-woven geotextile cushioning and cast-in-place Poly Lock embeds at concrete headwalls for continuous containment.',
  },
  {
    id: 'fresh-water-storage',
    number: '04',
    title: 'Fresh Water Storage',
    shortTitle: 'Fresh Water Storage',
    summary:
      'Engineered lined reservoirs for clean retention of municipal buffer supplies, firefighting reserves, and agricultural water ponds.',
    description:
      'Dependable fresh water storage supports communities, industrial campuses, power plants, and agricultural estates. Our lined reservoirs deliver clean water retention with lower civil complexity than rigid all-concrete basins.',
    image: MEDIA_REGISTRY.images.freshwaterSolarPond,
    imageAlt: 'Fresh water conservation pond lined with geomembrane next to solar arrays and green farmland',
    applications: [
      'Municipal raw water and community buffer reservoirs',
      'Industrial firefighting and process fresh water storage',
      'Aquaculture and clean agricultural water reserves',
    ],
    benefits: [
      'Prevents soil-induced turbidity and subsurface water loss',
      'Provides smooth, cleanable surfaces for scheduled maintenance',
      'Built for sustained UV exposure and seasonal thermal cycling',
    ],
    technicalOverview:
      'Fresh water installations prioritize inert polymer selection, firm subgrade compaction, buried perimeter anchor trenches, and sealed pipe penetration boots.',
  },
  {
    id: 'geomembrane-lining',
    number: '05',
    title: 'Geomembrane Lining',
    shortTitle: 'Geomembrane Lining',
    summary:
      'Application-matched HDPE, LLDPE, and PVC synthetic containment liners engineered for hydraulic and environmental barriers.',
    description:
      'Choosing the right polymer formulation is central to containment reliability. ENVIRO ENGINEERS supplies and installs HDPE, LLDPE, and PVC geomembranes matched to site geology, slope angle, fluid chemistry, and expected deformation.',
    image: MEDIA_REGISTRY.images.evaporationPonds,
    imageAlt: 'Wide geometric HDPE geomembrane-lined containment ponds',
    applications: [
      'Water reservoirs, lagoons, and industrial holding ponds',
      'Landfill base liners and environmental closure caps',
      'Brine evaporation ponds and secondary containment bunds',
    ],
    benefits: [
      'Tailored polymer selection across HDPE, LLDPE, and PVC',
      'Extremely low permeability compared to earthen clay liners',
      'Fusion-welded monolithic barrier continuity across large footprints',
    ],
    technicalOverview:
      'Smooth or textured surface grades are selected based on embankment slope stability, expected subgrade settlement, and protective cover requirements.',
  },
  {
    id: 'leakage-prevention',
    number: '06',
    title: 'Leakage Prevention',
    shortTitle: 'Leakage Prevention',
    summary:
      'Integrated transition detailing, Poly Lock concrete embeds, and systematic seam verification eliminating seepage paths.',
    description:
      'Most containment leaks originate at structural joints, sharp subgrade stones, or pipe penetrations rather than across flat liner sheets. Our leakage prevention methodology addresses every critical junction and verifies seam integrity prior to filling.',
    image: MEDIA_REGISTRY.images.leakageTestingQa,
    imageAlt: 'Engineer conducting calibrated air-pressure seam integrity testing on dual-track welded HDPE liner',
    applications: [
      'Concrete-to-geomembrane structural interface sealing',
      'Pipe penetrations, sumps, and baffle wall detailing',
      'Rehabilitation of leaking concrete or earthen water basins',
    ],
    benefits: [
      'Eliminates weak points at corners, pipes, and concrete joints',
      'Combines mechanical Poly Lock anchoring with extrusion welding',
      'Verified through air-pressure and vacuum-box seam checks',
    ],
    technicalOverview:
      'Leakage control integrates smooth subgrade conditioning, geotextile puncture protection, reduced T-joint panel layouts, and non-destructive field testing.',
  },
  {
    id: 'geotextile-systems',
    number: '07',
    title: 'Geotextile Systems',
    shortTitle: 'Geotextile Systems',
    summary:
      'Non-woven and woven geosynthetic layers providing puncture cushioning, soil separation, filtration, and drainage.',
    description:
      'Geotextiles protect containment membranes from angular subgrade aggregate and stabilize civil earthworks. We integrate needle-punched non-woven cushioning layers and separation fabrics beneath and above geomembranes.',
    image: MEDIA_REGISTRY.images.geotextileLayering,
    imageAlt: 'White non-woven geotextile protective layer underneath textured black HDPE geomembrane on slope',
    applications: [
      'Under-liner and over-liner puncture protection on rocky soils',
      'Subsurface French drains and leachate collection filtration',
      'Embankment soil separation and erosion control revetments',
    ],
    benefits: [
      'Absorbs concentrated aggregate point loads beneath water head',
      'Maintains drainage flow while preventing fine soil piping',
      'Enhances slope stability when paired with textured membranes',
    ],
    technicalOverview:
      'Geotextile specification evaluates unit mass, puncture resistance, apparent opening size, and chemical stability relative to site soil gradation.',
  },
  {
    id: 'geomembrane-installation',
    number: '08',
    title: 'Geomembrane Installation',
    shortTitle: 'Geomembrane Installation',
    summary:
      'Disciplined field deployment covering subgrade review, panel layout, hot-wedge and extrusion welding, and quality inspection.',
    description:
      'Dependable liner performance requires skilled field execution. ENVIRO ENGINEERS handles panel sequencing, wind ballasting, anchor trench placement, dual-track hot-wedge thermal welding, extrusion detailing, and pre-commissioning inspection.',
    image: MEDIA_REGISTRY.images.thermalWeldingCrew,
    imageAlt: 'Field engineers operating automated hot-wedge thermal welding machine along overlapping HDPE liner sheets',
    applications: [
      'Full-scale reservoir, lagoon, and canal lining installations',
      'Complex sump, headwall, and pipe boot fabrication',
      'Composite multi-layer geotextile and geomembrane assembly',
    ],
    benefits: [
      'Minimizes field seams through disciplined panel layout planning',
      'Consistent thermal fusion using calibrated wedge welders',
      'Structured trial-weld and non-destructive seam testing routines',
    ],
    technicalOverview:
      'Field quality procedures encompass subgrade acceptance, shift-start trial welds, dual-track hot-wedge seam fusion, extrusion patching, and pressure/vacuum checks.',
  },
];

export const PRODUCTS_DATA: ProductItem[] = [
  {
    id: 'hdpe',
    name: 'HDPE Geomembrane',
    shortName: 'HDPE Liner',
    category: 'Geomembranes',
    polymerType: 'High-Density Polyethylene',
    summary:
      'High-strength, chemically stable impermeable liner for exposed reservoirs, industrial wastewater basins, and environmental containment.',
    overview:
      'High-Density Polyethylene (HDPE) geomembranes offer very low permeability, broad chemical resistance, and UV durability for exposed hydraulic and environmental infrastructure. Supplied in smooth or friction-textured finishes depending on slope geometry.',
    properties: [
      'Very low permeability for dependable water and effluent retention',
      'Strong resistance to acids, alkalis, salts, and biological growth',
      'Carbon-black UV stabilization suited to prolonged solar exposure',
      'Available in smooth and slope-textured profiles',
      'Joinable via dual-track hot-wedge and extrusion welding',
    ],
    applications: [
      'Fresh water storage reservoirs and village agricultural ponds',
      'Industrial wastewater lagoons and effluent equalization basins',
      'Municipal landfill base liners and environmental capping',
      'Evaporation ponds, brine cells, and irrigation canals',
    ],
    considerations: [
      'Requires smooth, stone-free subgrade preparation or geotextile cushion',
      'Textured surface grades help maintain embankment slope friction',
      'Exact thickness and technical datasheet values are matched to project requirements',
    ],
    photoUrl: MEDIA_REGISTRY.productPhotos.hdpe,
  },
  {
    id: 'lldpe',
    name: 'LLDPE Geomembrane',
    shortName: 'LLDPE Liner',
    category: 'Geomembranes',
    polymerType: 'Linear Low-Density Polyethylene',
    summary:
      'Flexible polyethylene liner offering high elongation and conformability for settlement-prone soils and contoured basins.',
    overview:
      'Linear Low-Density Polyethylene (LLDPE) geomembranes combine polyethylene chemical durability with enhanced multi-axial flexibility, allowing the liner to conform cleanly over uneven subgrades and localized differential settlement.',
    properties: [
      'High flexibility and elongation under localized soil settlement',
      'Strong resistance to puncture deformation and stress cracking',
      'Conforms readily to complex basin corners and transitions',
      'Thermally weldable using hot-wedge and extrusion equipment',
    ],
    applications: [
      'Containment basins over compressible or uneven soils',
      'Landfill final closure caps and environmental covers',
      'Agricultural reservoirs and landscape water features',
      'Canal lining and irregular earthen embankments',
    ],
    considerations: [
      'Greater drape flexibility simplifies installation on contoured slopes',
      'Verify chemical compatibility for aggressive hydrocarbon streams',
      'Consult project engineering requirements and supplier datasheets for grade selection',
    ],
    photoUrl: MEDIA_REGISTRY.productPhotos.lldpe,
  },
  {
    id: 'pvc',
    name: 'PVC Geomembrane',
    shortName: 'PVC Liner',
    category: 'Geomembranes',
    polymerType: 'Polyvinyl Chloride',
    summary:
      'Highly pliable waterproofing membrane tailored for structural concrete barriers, tunnels, basements, and covered reservoirs.',
    overview:
      'Polyvinyl Chloride (PVC) geomembranes deliver high pliability for intricate civil details, tight structural corners, and factory-prefabricated panels in below-grade waterproofing and covered containment applications.',
    properties: [
      'Exceptional pliability for structural corners and tight transitions',
      'Supports large prefabricated panels to reduce field seams',
      'Dependable puncture resistance in covered civil assemblies',
      'Joinable via hot-air thermal welding or solvent fusion',
    ],
    applications: [
      'Foundation, basement, and underground concrete tank waterproofing',
      'Tunnels, culverts, and below-grade civil infrastructure',
      'Covered water cisterns and buried containment barriers',
      'Concrete canal and structural joint protection',
    ],
    considerations: [
      'Standard formulations are typically specified for buried or covered service',
      'Confirm compatibility where oils or elevated temperatures are present',
      'Review project-specific datasheets with our engineering team prior to specification',
    ],
    photoUrl: MEDIA_REGISTRY.productPhotos.pvc,
  },
  {
    id: 'geotextile',
    name: 'Geotextile',
    shortName: 'Geotextile Systems',
    category: 'Geosynthetics',
    polymerType: 'Non-Woven & Woven Polypropylene / Polyester',
    summary:
      'Permeable geosynthetic fabrics engineered for geomembrane puncture cushioning, soil separation, filtration, and drainage.',
    overview:
      'Needle-punched non-woven geotextiles cushion geomembranes against sharp subgrade stones and overburden loads, while woven and filtration grades separate soils and allow controlled subsurface water drainage.',
    properties: [
      'Thick needle-punched structure absorbs aggregate point loads',
      'High hydraulic permittivity for subsurface drainage relief',
      'Prevents fine soil migration into gravel drainage blankets',
      'Resistant to soil microorganisms and normal ground chemistry',
    ],
    applications: [
      'Protective cushion underlayment and overlay for geomembranes',
      'Subsurface French drains and groundwater relief blankets',
      'Separation between soft subgrades and structural aggregate',
      'Bank erosion protection beneath rock riprap',
    ],
    considerations: [
      'Unit weight selection depends on aggregate angularity and water head',
      'Minimize prolonged direct UV exposure prior to covering',
      'Refer to project engineering specs for filtration and tensile parameters',
    ],
    photoUrl: MEDIA_REGISTRY.productPhotos.geotextile,
  },
  {
    id: 'polylock',
    name: 'Poly Lock Systems',
    shortName: 'Poly Lock Profiles',
    category: 'Anchoring Systems',
    polymerType: 'Extruded High-Density Polyethylene Embed',
    summary:
      'Cast-in-place HDPE mechanical embed strips providing a continuous, weldable watertight seal between liners and concrete.',
    overview:
      'Poly Lock (HDPE concrete embed strip) is cast flush into fresh concrete walls, sumps, or headwalls with ribbed anchors gripping the cured concrete—exposing a clean HDPE welding face so geomembranes can be extrusion-welded directly to concrete structures.',
    properties: [
      'Continuous extruded HDPE strip with mechanical anchoring ribs',
      'Provides a flush, weldable polyethylene surface on concrete faces',
      'Eliminates corrodible metal batten strips in harsh water or effluent',
      'Enables continuous watertight extrusion welding at concrete tie-ins',
    ],
    applications: [
      'Concrete inlet and outlet headwalls in lined ponds and lagoons',
      'Sumps, spillways, manholes, and concrete channel transitions',
      'Tank perimeter walls and industrial containment curbs',
      'Concrete pipe collars and structural expansion interfaces',
    ],
    considerations: [
      'Must be secured accurately to formwork before concrete pouring',
      'Proper concrete vibration around anchor ribs prevents voids',
      'Clean, dry extrusion weld preparation ensures watertight liner tie-in',
    ],
    photoUrl: MEDIA_REGISTRY.productPhotos.polylock,
  },
];

export const APPLICATIONS_DATA: ApplicationSector[] = [
  {
    id: 'agriculture-irrigation',
    number: '01',
    title: 'Agriculture and Irrigation',
    subtitle: 'Farm Ponds, Watercourses & Solar Irrigation Reserves',
    image: MEDIA_REGISTRY.images.pakistanVillagePond,
    imageAlt: 'Village agricultural water storage pond lined with HDPE geomembrane amidst farmland in Pakistan',
    challenge:
      'Unlined earthen farm ponds and village irrigation channels lose substantial water volumes through porous soils, raising pumping costs and limiting crop irrigation reliability.',
    solution:
      'Impermeable geomembrane storage reservoirs and canal linings retain harvested canal and tubewell water cleanly for drip, sprinkler, and solar-pumped irrigation.',
    materials: ['HDPE Geomembrane', 'LLDPE Geomembrane', 'Geotextile'],
    practicalExplanation:
      'Lined farm ponds transform sandy or gravelly land across rural villages into reliable water storage without the cost of full reinforced concrete construction.',
  },
  {
    id: 'water-reservoirs',
    number: '02',
    title: 'Water Reservoirs',
    subtitle: 'High-Capacity Municipal & Regional Storage',
    image: MEDIA_REGISTRY.images.aerialReservoir,
    imageAlt: 'Aerial view of an engineered geomembrane-lined water reservoir',
    challenge:
      'Constructing large-volume reservoirs solely from concrete entails high cost and cracking vulnerability under thermal cycling or foundation settlement.',
    solution:
      'Compacted earthen embankments lined with UV-stabilized geomembranes provide dependable bulk storage with controlled seepage protection.',
    materials: ['HDPE Geomembrane', 'Geotextile', 'Poly Lock Systems'],
    practicalExplanation:
      'Textured liners on embankment slopes paired with Poly Lock concrete intake seals maintain structural stability across large reservoir footprints.',
  },
  {
    id: 'fresh-water-storage-app',
    number: '03',
    title: 'Fresh Water Storage',
    subtitle: 'Potable, Firefighting & Process Water Reserves',
    image: MEDIA_REGISTRY.images.freshwaterSolarPond,
    imageAlt: 'Fresh water storage pond lined with geomembrane and solar pumping system',
    challenge:
      'Maintaining clean, turbidity-free fresh water storage for campuses, communities, and industrial firefighting reserves requires complete soil isolation.',
    solution:
      'Inert polymeric liner basins isolate stored fresh water from surrounding soil, preventing mud contamination and subsurface seepage loss.',
    materials: ['HDPE Geomembrane', 'LLDPE Geomembrane', 'Poly Lock Systems'],
    practicalExplanation:
      'Smooth geomembrane surfaces allow straightforward sediment cleaning and long-term retention of clean operational water supplies.',
  },
  {
    id: 'industrial-containment',
    number: '04',
    title: 'Industrial Containment',
    subtitle: 'Process Ponds, Brine Cells & Secondary Bunds',
    image: MEDIA_REGISTRY.images.evaporationPonds,
    imageAlt: 'Aerial view of geometric HDPE-lined industrial evaporation and containment ponds',
    challenge:
      'Industrial facilities store saline brines, cooling blowdown, and process liquids that can attack unprotected concrete or contaminate site groundwater.',
    solution:
      'Chemically resilient containment barriers isolate process streams inside primary ponds and secondary tank-farm containment bunds.',
    materials: ['HDPE Geomembrane', 'Geotextile', 'Poly Lock Systems'],
    practicalExplanation:
      'High-density polyethylene liners resist harsh chemical exposure while dual-track welded seams allow air-pressure integrity verification.',
  },
  {
    id: 'wastewater-facilities',
    number: '05',
    title: 'Wastewater Facilities',
    subtitle: 'Effluent Lagoons, Oxidation Ponds & Leachate Control',
    image: MEDIA_REGISTRY.images.wastewaterFacility,
    imageAlt: 'Industrial wastewater containment lagoon with HDPE liner and stainless steel piping',
    challenge:
      'Unlined or fissured treatment lagoons allow untreated industrial effluent or municipal sewage to percolate downward into groundwater aquifers.',
    solution:
      'Continuous thermal-welded geomembrane lagoon systems provide reliable hydraulic isolation for anaerobic, aeration, and evaporation ponds.',
    materials: ['HDPE Geomembrane', 'Geotextile', 'Poly Lock Systems'],
    practicalExplanation:
      'Poly Lock strips cast into concrete inlet chambers allow watertight extrusion welding directly between lagoon liners and treatment structures.',
  },
  {
    id: 'infrastructure',
    number: '06',
    title: 'Infrastructure',
    subtitle: 'Canals, Drainage Channels & Civil Earthworks',
    image: MEDIA_REGISTRY.images.pakistanCanalLining,
    imageAlt: 'Agricultural irrigation canal lined with black HDPE geomembrane in rural farmland',
    challenge:
      'Canals, stormwater conveyance channels, and highway embankments suffer erosion, waterlogging, and base weakening from uncontrolled water seepage.',
    solution:
      'Integrated geomembrane barriers and geotextile separation/filtration layers stabilize earthworks and protect civil foundations from washout.',
    materials: ['HDPE Geomembrane', 'PVC Geomembrane', 'Geotextile'],
    practicalExplanation:
      'Geotextiles prevent fine subgrade soils from migrating into drainage gravel while geomembranes keep conveyance water inside the channel.',
  },
  {
    id: 'construction',
    number: '07',
    title: 'Construction',
    subtitle: 'Basements, Underground Tanks & Concrete Waterproofing',
    image: MEDIA_REGISTRY.images.pkConcreteHeadwall,
    imageAlt: 'Concrete headwall and sluice structure integrated with watertight HDPE liner seam',
    challenge:
      'Subsurface foundations, basements, and reinforced concrete water tanks face continuous groundwater hydrostatic pressure and shrinkage hairline cracks.',
    solution:
      'Flexible polymeric waterproofing membranes shield concrete substructures from moisture ingress and steel reinforcement corrosion.',
    materials: ['PVC Geomembrane', 'LLDPE Geomembrane', 'Geotextile'],
    practicalExplanation:
      'Pliable membranes wrap cleanly around complex footing corners, construction joints, and below-grade utility penetrations.',
  },
  {
    id: 'environmental-protection',
    number: '08',
    title: 'Environmental Protection',
    subtitle: 'Landfill Cells, Ash Ponds & Soil Safeguards',
    image: MEDIA_REGISTRY.images.geotextileLayering,
    imageAlt: 'Composite environmental barrier combining white geotextile cushion and textured HDPE liner',
    challenge:
      'Solid waste disposal cells, industrial ash ponds, and remediation sites require multi-layer containment to stop rainfall infiltration and leachate release.',
    solution:
      'Composite base liners and capping barriers isolate waste materials from surrounding soil and direct leachate safely to collection pipes.',
    materials: ['HDPE Geomembrane', 'LLDPE Geomembrane', 'Geotextile'],
    practicalExplanation:
      'Heavy non-woven geotextiles cushion textured geomembranes against coarse drainage gravel and steep waste-cell embankment slopes.',
  },
];

export const ILLUSTRATIVE_PROJECTS: IllustrativeProject[] = [
  {
    id: 'proj-reservoirs',
    title: 'Geomembrane-Lined Fresh Water Storage Reservoir',
    category: 'Water Reservoirs',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.aerialReservoir,
    imageAlt: 'Illustrative aerial view of a large geomembrane-lined water reservoir',
    summary:
      'Sample multi-acre reservoir lining model engineered for bulk water retention, embankment slope stability, and zero subsurface seepage.',
    scopeDetails:
      'Demonstrates balanced earthen embankment geometry, perimeter anchor trenching, and smooth/textured HDPE geomembrane deployment for regional or municipal water reserves.',
    systemComponents: [
      'UV-stabilized HDPE geomembrane (smooth base, textured slopes)',
      'Compacted subgrade and perimeter anchor trench',
      'Non-woven geotextile protection where coarse soils exist',
      'Air-pressure tested dual-track hot-wedge seams',
    ],
  },
  {
    id: 'proj-storage-pond',
    title: 'Industrial Water Containment & Evaporation Ponds',
    category: 'Industrial Containment',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.evaporationPonds,
    imageAlt: 'Illustrative geometric industrial evaporation and water containment ponds lined with black HDPE',
    summary:
      'Sample multi-cell industrial pond layout providing reliable process water buffering, brine evaporation, and controlled containment.',
    scopeDetails:
      'Engineered to isolate industrial process water from site soils using chemically durable polyethylene membranes, sealed pipe penetrations, and perimeter crest anchoring.',
    systemComponents: [
      'Heavy-duty HDPE containment membrane',
      'Extrusion-welded inlet/outlet pipe boots',
      'Prepared embankment slopes with ballast trench',
      'Pre-filling visual and vacuum-box seam QA checks',
    ],
  },
  {
    id: 'proj-wastewater',
    title: 'Wastewater Effluent & Equalization Lagoon',
    category: 'Wastewater Containment',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.wastewaterFacility,
    imageAlt: 'Illustrative wastewater containment lagoon with HDPE liner and steel inlet manifold',
    summary:
      'Sample wastewater containment configuration combining chemically resistant HDPE lining with watertight concrete headwall tie-ins.',
    scopeDetails:
      'Designed to prevent effluent percolation into groundwater beneath treatment facilities. Incorporates cast-in-place Poly Lock embeds where the liner joins concrete inlet structures.',
    systemComponents: [
      'Chemically resistant HDPE geomembrane',
      'Cast-in-place HDPE Poly Lock concrete embed strips',
      'Geotextile protective underlayment',
      'Dual-track thermal seam welds across lagoon footprint',
    ],
  },
  {
    id: 'proj-conservation',
    title: 'Rural Village & Canal Agricultural Water Conservation',
    category: 'Water Conservation',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.pakistanVillagePond,
    imageAlt: 'Illustrative village agricultural water storage pond lined with HDPE geomembrane in Pakistan',
    summary:
      'Sample on-farm and village water conservation system storing canal and tubewell water cleanly for seasonal crop irrigation.',
    scopeDetails:
      'Eliminates percolation losses in permeable rural soils across Pakistan, preserving irrigation water for orchards, row crops, and solar drip irrigation.',
    systemComponents: [
      'UV-stabilized HDPE or flexible LLDPE liner',
      'Crest anchor trench around pond perimeter',
      'Protective suction pipe sleeve detailing',
      'Smooth cleanable interior surface',
    ],
  },
  {
    id: 'proj-installation',
    title: 'Composite Slope Lining & Thermal Seam Welding',
    category: 'Geomembrane Lining',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.thermalWeldingCrew,
    imageAlt: 'Illustrative field installation showing engineers operating hot-wedge welding equipment on HDPE liner',
    summary:
      'Sample field execution workflow showcasing automated hot-wedge thermal seaming, panel alignment, and embankment anchoring.',
    scopeDetails:
      'Illustrates disciplined field installation sequencing—from trial weld calibration and sheet overlap management to continuous dual-track fusion welding.',
    systemComponents: [
      'Panel deployment minimized for transverse T-seams',
      'Automated hot-wedge dual-track thermal welding',
      'Extrusion fillet welding at patches and details',
      'Calibrated air-channel pressure testing',
    ],
  },
  {
    id: 'proj-waterproofing',
    title: 'Reinforced Concrete Basin & Foundation Waterproofing',
    category: 'Waterproofing',
    label: 'Illustrative Engineering Application',
    image: MEDIA_REGISTRY.images.waterproofingNew,
    imageAlt: 'Illustrative reinforced concrete water basin and foundation wall with polymeric waterproofing barrier',
    summary:
      'Sample structural waterproofing assembly shielding concrete water-retaining walls and below-grade slabs from hydrostatic seepage.',
    scopeDetails:
      'Engineered to protect concrete reinforcement against moisture ingress across construction joints, wall-to-slab junctions, and pipe sleeves.',
    systemComponents: [
      'Flexible PVC or polymeric waterproofing barrier',
      'Protective geotextile separation and cushion layer',
      'Joint and corner reinforcement detailing',
      'Mechanical top-edge termination profiles',
    ],
  },
];

export const MATERIAL_COMPARISON_ROWS = [
  {
    property: 'Polymer Base',
    hdpe: 'High-Density Polyethylene',
    lldpe: 'Linear Low-Density Polyethylene',
    pvc: 'Plasticized Polyvinyl Chloride',
  },
  {
    property: 'Flexibility & Drape',
    hdpe: 'Moderate (higher stiffness)',
    lldpe: 'High flexibility & elongation',
    pvc: 'Very high pliability',
  },
  {
    property: 'Chemical Stability',
    hdpe: 'Broad acid, alkali & brine resistance',
    lldpe: 'Good general chemical resistance',
    pvc: 'Project-specific (verify hydrocarbons)',
  },
  {
    property: 'UV Weathering',
    hdpe: 'Suited for long-term exposed service',
    lldpe: 'Suitable with UV stabilization',
    pvc: 'Generally preferred buried/covered',
  },
  {
    property: 'Welding Method',
    hdpe: 'Hot-wedge & extrusion welding',
    lldpe: 'Hot-wedge & extrusion welding',
    pvc: 'Hot-air thermal or solvent fusion',
  },
  {
    property: 'Primary Uses',
    hdpe: 'Reservoirs, effluent lagoons, canals',
    lldpe: 'Uneven subgrades, caps, farm ponds',
    pvc: 'Concrete waterproofing, tunnels, tanks',
  },
];

export const TECHNOLOGY_PILLARS = [
  {
    id: 'materials',
    title: 'Geomembrane & Geotextile Material Systems',
    items: [
      {
        name: 'HDPE & LLDPE Geomembranes',
        detail:
          'Engineered low-permeability polyethylene sheets tailored for exposed reservoirs, wastewater lagoons, and settlement-prone basins.',
      },
      {
        name: 'PVC Geomembranes',
        detail:
          'Pliable waterproofing membranes suited for concrete tanks, below-grade foundations, tunnels, and intricate civil corners.',
      },
      {
        name: 'Non-Woven Geotextiles',
        detail:
          'Needle-punched cushioning layers placed beneath and above liners to prevent aggregate puncture and manage subsurface drainage.',
      },
      {
        name: 'Poly Lock Concrete Embeds',
        detail:
          'Cast-in-place HDPE anchor profiles providing a continuous, weldable watertight transition at concrete headwalls and sumps.',
      },
    ],
  },
  {
    id: 'welding',
    title: 'Welding, Seam Integrity & Leakage Prevention',
    items: [
      {
        name: 'Dual-Track Hot-Wedge Welding',
        detail:
          'Automated thermal fusion joining overlapping polyethylene panels while forming a central channel for non-destructive air-pressure verification.',
      },
      {
        name: 'Extrusion Fillet Welding',
        detail:
          'Molten polymer extrusion applied around pipe boots, patches, T-joints, and Poly Lock concrete anchor strips.',
      },
      {
        name: 'Vacuum-Box & Air-Pressure QA',
        detail:
          'Systematic field testing across welded seams combined with trial-weld verification before commissioning.',
      },
      {
        name: 'Leakage Prevention Detailing',
        detail:
          'Focused engineering around high-risk junctions, sump corners, and mechanical terminations where leaks typically originate.',
      },
    ],
  },
  {
    id: 'preparation',
    title: 'Surface Preparation & Lining System Execution',
    items: [
      {
        name: 'Subgrade Conditioning',
        detail:
          'Clearing vegetation, roots, and angular stones followed by grading, smooth rolling, and moisture-controlled compaction.',
      },
      {
        name: 'Perimeter Anchor Trenching',
        detail:
          'Excavating and backfilling crest anchor trenches to secure liner edges against wind uplift and slope pull-out.',
      },
      {
        name: 'Sub-Liner Drainage Relief',
        detail:
          'Integrating gravel blankets, perforated pipes, or geocomposite drains where high groundwater tables or uplift risks exist.',
      },
      {
        name: 'Project-Specific Datasheets',
        detail:
          'Final thickness, surface texture, and material grades are confirmed from verified manufacturer datasheets and site assessment.',
      },
    ],
  },
];
