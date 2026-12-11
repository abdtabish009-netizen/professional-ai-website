import { ProductItem } from '../data/engineeringData';

interface ProductSchematicProps {
  product: ProductItem;
  className?: string;
}

const PRODUCT_IMAGE_ALTS: Record<ProductItem['id'], string> = {
  hdpe: 'HDPE Geomembrane black polyethylene liner roll supplied in Pakistan for pond lining, canal seepage control, and wastewater containment',
  lldpe: 'LLDPE Geomembrane flexible polyethylene liner roll for contoured agricultural water storage ponds and uneven soils in Pakistan',
  pvc: 'PVC Geomembrane pliable waterproofing sheet roll for underground concrete tanks, tunnels, and structural waterproofing',
  geotextile: 'Non-woven needle-punched geotextile fabric roll in Pakistan for geomembrane puncture protection, filtration, and separation',
  polylock: 'Poly Lock HDPE concrete embed profile for watertight extrusion-welded joints between geomembranes and concrete headwalls',
};

export function ProductSchematic({ product, className = '' }: ProductSchematicProps) {
  if (product.photoUrl) {
    return (
      <div className={`group relative overflow-hidden bg-[#102B3F] ${className}`}>
        <img
          src={product.photoUrl}
          alt={PRODUCT_IMAGE_ALTS[product.id] ?? `${product.name} engineered containment material`}
          width={1200}
          height={896}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#102B3F]/85 via-[#102B3F]/30 to-transparent flex items-center justify-between text-xs text-white">
          <span className="font-mono-tech text-[#7DD3FC] font-medium">{product.shortName}</span>
          <span className="text-slate-200">{product.category}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#102B3F] via-[#133852] to-[#176B87] p-6 flex flex-col justify-between ${className}`}
      aria-label={`${product.name} engineering profile visual`}
    >
      <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-[#7DD3FC] tracking-wide">
        <span>{product.polymerType}</span>
        <span className="text-slate-300">Engineering Profile</span>
      </div>

      <div className="relative z-10 my-auto py-4 flex items-center justify-center">
        {product.id === 'hdpe' && (
          <svg viewBox="0 0 360 150" className="w-full max-w-[320px]" fill="none" aria-hidden="true">
            <rect x="20" y="96" width="320" height="24" rx="2" fill="#334155" opacity="0.55" />
            <path d="M24 96H336" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
            <path d="M25 66L335 66L345 92L15 92Z" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.8" />
            <path d="M40 74H320" stroke="#1E293B" strokeWidth="2" />
            <path d="M55 82H305" stroke="#176B87" strokeWidth="1.5" opacity="0.75" />
            <path d="M165 56L195 56L198 66H162Z" fill="#138A8A" fillOpacity="0.35" stroke="#7DD3FC" strokeWidth="1.4" />
            <circle cx="172" cy="61" r="2.5" fill="#2DD4BF" />
            <circle cx="188" cy="61" r="2.5" fill="#2DD4BF" />
            <text x="20" y="136" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
              Smooth / Textured HDPE + Dual-Track Seam
            </text>
          </svg>
        )}

        {product.id === 'lldpe' && (
          <svg viewBox="0 0 360 150" className="w-full max-w-[320px]" fill="none" aria-hidden="true">
            <path d="M18 112Q90 92 165 112T342 104V128H18Z" fill="#334155" opacity="0.55" />
            <path d="M18 82Q90 62 165 82T342 74" stroke="#138A8A" strokeWidth="8" strokeLinecap="round" />
            <path d="M18 82Q90 62 165 82T342 74" stroke="#102B3F" strokeWidth="4" strokeLinecap="round" />
            <path d="M100 50V66M100 66L95 61M100 66L105 61" stroke="#7DD3FC" strokeWidth="1.6" />
            <path d="M250 48V64M250 64L245 59M250 64L255 59" stroke="#7DD3FC" strokeWidth="1.6" />
            <text x="20" y="140" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
              Flexible Contour Conformance Over Settlement
            </text>
          </svg>
        )}

        {product.id === 'pvc' && (
          <svg viewBox="0 0 360 150" className="w-full max-w-[320px]" fill="none" aria-hidden="true">
            <path d="M40 35H82V96H278V35H320V122H40Z" fill="#475569" opacity="0.5" stroke="#94A3B8" strokeWidth="1.4" />
            <path d="M72 35V106H288V35" stroke="#7DD3FC" strokeWidth="5" strokeLinejoin="round" />
            <path d="M72 35V106H288V35" stroke="#E0F2FE" strokeWidth="1.4" strokeDasharray="6 4" strokeLinejoin="round" />
            <text x="42" y="139" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
              Pliable Structural Waterproofing &amp; Corner Detailing
            </text>
          </svg>
        )}

        {product.id === 'geotextile' && (
          <svg viewBox="0 0 360 150" className="w-full max-w-[320px]" fill="none" aria-hidden="true">
            <rect x="24" y="42" width="312" height="16" rx="2" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.5" />
            <rect x="24" y="64" width="312" height="28" rx="2" fill="#F4F7F8" fillOpacity="0.95" />
            <path
              d="M34 72C48 68 62 86 78 72C94 68 110 86 126 72C142 68 158 86 174 72C190 68 206 86 222 72C238 68 254 86 270 72C286 68 302 86 324 74"
              stroke="#667784"
              strokeWidth="1.4"
            />
            <path
              d="M34 84C52 74 70 88 88 76C106 74 124 88 142 76C160 74 178 88 196 76C214 74 232 88 250 76C268 74 286 88 320 80"
              stroke="#475569"
              strokeWidth="1.2"
            />
            <polygon points="48,116 64,98 76,116" fill="#667784" />
            <polygon points="150,116 168,96 184,116" fill="#667784" />
            <polygon points="274,116 290,99 306,116" fill="#667784" />
            <text x="24" y="138" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
              Non-Woven Cushion Separating Subgrade &amp; Liner
            </text>
          </svg>
        )}

        {product.id === 'polylock' && (
          <svg viewBox="0 0 360 150" className="w-full max-w-[320px]" fill="none" aria-hidden="true">
            <rect x="30" y="34" width="140" height="86" rx="2" fill="#475569" opacity="0.65" stroke="#94A3B8" strokeWidth="1.5" />
            <path
              d="M162 46H172V106H162M162 56H132L126 52M162 76H126L120 72M162 96H132L126 92"
              stroke="#2DD4BF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M174 76L330 76" stroke="#7DD3FC" strokeWidth="5" />
            <circle cx="174" cy="76" r="5" fill="#F59E0B" />
            <text x="30" y="138" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
              Cast-in-Concrete Embed + Extrusion-Welded Liner
            </text>
          </svg>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-300">
        <span>{product.shortName}</span>
        <span className="text-[#7DD3FC]">Material Specification Profile</span>
      </div>
    </div>
  );
}
