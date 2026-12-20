import type { ResidenceUnit } from '../types/residence';

interface BlueprintSVGProps {
  unit: ResidenceUnit;
}

export function BlueprintSVG({ unit }: BlueprintSVGProps) {
  const isPenthouse = unit.tier === 'Penthouse';
  const is4Bhk = unit.tier === '4 BHK';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      <div className="w-full max-w-[780px] glass-panel-modal rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/10">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#F5C77A]">
              2D Architectural Blueprint · Unit {unit.unitNumber}
            </p>
            <h3 className="font-serif text-2xl font-medium text-[#F8FAFC]">
              {unit.tierLabel} — Floor {unit.floor}
            </h3>
          </div>
          <div className="text-right text-xs text-[#F8FAFC]/65 tabular-nums">
            <p>Saleable Area: {unit.areaSqFt.toLocaleString('en-US')} sq. ft.</p>
            <p>Carpet Area: {unit.carpetSqFt.toLocaleString('en-US')} sq. ft.</p>
          </div>
        </div>

        <svg
          viewBox="0 0 760 470"
          className="w-full h-auto mt-5"
          role="img"
          aria-label={`Architectural floorplan blueprint for ${unit.tierLabel} Unit ${unit.unitNumber}`}
        >
          <defs>
            <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(245,199,122,0.06)" strokeWidth="0.7" />
            </pattern>
          </defs>

          {/* Background technical grid */}
          <rect x="0" y="0" width="760" height="470" rx="8" fill="#070d1b" />
          <rect x="0" y="0" width="760" height="470" rx="8" fill="url(#bpGrid)" />

          {/* Overall Outer Dimension Line Top */}
          <line x1="60" y1="30" x2="700" y2="30" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.6" />
          <line x1="60" y1="22" x2="60" y2="38" stroke="#D4AF37" strokeWidth="0.8" />
          <line x1="700" y1="22" x2="700" y2="38" stroke="#D4AF37" strokeWidth="0.8" />
          <text x="380" y="23" textAnchor="middle" fill="#F5C77A" fontSize="11" letterSpacing="1.5">
            {isPenthouse ? "64' - 0\" TOTAL SPAN" : is4Bhk ? "54' - 0\" TOTAL SPAN" : "46' - 6\" TOTAL SPAN"}
          </text>

          {/* Panoramic Sky Deck Balcony (North facing waterfront) */}
          <rect x="60" y="52" width="640" height="82" fill="rgba(25,78,128,0.18)" stroke="#F5C77A" strokeWidth="1.6" />
          <line x1="60" y1="93" x2="700" y2="93" stroke="rgba(245,199,122,0.2)" strokeDasharray="6 6" />
          <text x="380" y="88" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="600" letterSpacing="1.5">
            PANORAMIC SKY DECK
          </text>
          <text x="380" y="106" textAnchor="middle" fill="#F5C77A" fontSize="10.5">
            {isPenthouse ? "42' × 9' · WATERFRONT TERRACE" : "32' × 7' · FRAMELESS GLASS RAILING"}
          </text>

          {/* Outdoor lounge chair outlines */}
          <rect x="200" y="72" width="32" height="38" rx="3" fill="none" stroke="rgba(248,250,252,0.4)" strokeWidth="1" />
          <rect x="248" y="72" width="32" height="38" rx="3" fill="none" stroke="rgba(248,250,252,0.4)" strokeWidth="1" />

          {/* Main Apartment Shell */}
          <rect x="60" y="134" width="640" height="292" fill="rgba(14,21,37,0.85)" stroke="#F8FAFC" strokeWidth="2.8" />

          {/* Dining Lounge (Top Left) */}
          <line x1="250" y1="134" x2="250" y2="275" stroke="rgba(248,250,252,0.22)" strokeDasharray="4 4" />
          <rect x="108" y="176" width="96" height="44" rx="2" fill="none" stroke="rgba(245,199,122,0.75)" strokeWidth="1.2" />
          <text x="156" y="252" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
            DINING LOUNGE
          </text>
          <text x="156" y="268" textAnchor="middle" fill="rgba(248,250,252,0.6)" fontSize="10">
            16&apos;0&quot; × 12&apos;0&quot;
          </text>

          {/* Grand Living Salon (Center) */}
          <path d="M 285 225 H 410 V 170 H 442 V 256 H 285 Z" fill="none" stroke="rgba(245,199,122,0.7)" strokeWidth="1.2" />
          <rect x="315" y="182" width="68" height="34" rx="2" fill="none" stroke="rgba(248,250,252,0.45)" strokeWidth="1" />
          <text x="366" y="282" textAnchor="middle" fill="#F8FAFC" fontSize="12.5" fontWeight="600">
            LIVING SALON
          </text>
          <text x="366" y="298" textAnchor="middle" fill="rgba(248,250,252,0.6)" fontSize="10">
            26&apos;0&quot; × 17&apos;0&quot;
          </text>

          {/* Open Designer Kitchen (Bottom Center) */}
          <line x1="250" y1="318" x2="480" y2="318" stroke="rgba(248,250,252,0.22)" strokeDasharray="4 4" />
          <rect x="295" y="334" width="136" height="30" fill="rgba(212,175,55,0.12)" stroke="#D4AF37" strokeWidth="1.2" />
          <rect x="264" y="400" width="202" height="22" fill="none" stroke="rgba(248,250,252,0.5)" strokeWidth="1" />
          <text x="363" y="353" textAnchor="middle" fill="#F5C77A" fontSize="9.5">
            MARBLE ISLAND
          </text>
          <text x="365" y="388" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600">
            OPEN KITCHEN · 14&apos; × 11&apos;
          </text>

          {/* Partition: Master Suite (Right Wing) */}
          <line x1="480" y1="134" x2="480" y2="426" stroke="#F8FAFC" strokeWidth="2.4" />
          {/* Door opening gap indicator */}
          <line x1="480" y1="220" x2="480" y2="256" stroke="#070d1b" strokeWidth="4" />
          <path d="M 480 256 A 36 36 0 0 1 516 220" fill="none" stroke="rgba(245,199,122,0.65)" strokeWidth="0.9" />

          {/* Master Bed */}
          <rect x="572" y="166" width="108" height="94" rx="2" fill="none" stroke="rgba(245,199,122,0.75)" strokeWidth="1.2" />
          <rect x="652" y="176" width="20" height="30" rx="2" fill="none" stroke="rgba(248,250,252,0.45)" strokeWidth="1" />
          <rect x="652" y="218" width="20" height="30" rx="2" fill="none" stroke="rgba(248,250,252,0.45)" strokeWidth="1" />
          <text x="588" y="294" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
            MASTER SUITE
          </text>
          <text x="588" y="310" textAnchor="middle" fill="rgba(248,250,252,0.6)" fontSize="10">
            18&apos;0&quot; × 14&apos;0&quot;
          </text>

          {/* En-suite Bath + Walk-in Wardrobe (Bottom Right) */}
          <line x1="480" y1="328" x2="700" y2="328" stroke="#F8FAFC" strokeWidth="1.8" />
          <line x1="575" y1="328" x2="575" y2="426" stroke="rgba(248,250,252,0.5)" strokeWidth="1.4" />
          <ellipse cx="642" cy="368" rx="34" ry="18" fill="rgba(25,126,166,0.18)" stroke="#62b4d4" strokeWidth="1.2" />
          <text x="528" y="380" textAnchor="middle" fill="rgba(248,250,252,0.8)" fontSize="10">
            WARDROBE
          </text>
          <text x="640" y="408" textAnchor="middle" fill="#F8FAFC" fontSize="10">
            EN-SUITE BATH
          </text>

          {/* Guest / Second Bedroom (Bottom Left) */}
          <line x1="250" y1="275" x2="250" y2="426" stroke="#F8FAFC" strokeWidth="2.2" />
          <line x1="60" y1="286" x2="210" y2="286" stroke="#F8FAFC" strokeWidth="2" />
          <rect x="76" y="314" width="76" height="86" rx="2" fill="none" stroke="rgba(245,199,122,0.65)" strokeWidth="1.2" />
          <text x="200" y="352" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="600">
            {is4Bhk || isPenthouse ? 'SUITE 02' : 'BEDROOM 02'}
          </text>
          <text x="200" y="368" textAnchor="middle" fill="rgba(248,250,252,0.6)" fontSize="10">
            14&apos;0&quot; × 12&apos;6&quot;
          </text>

          {/* Compass Rose */}
          <g transform="translate(65, 450)">
            <text x="14" y="4" fill="#F5C77A" fontSize="10" fontWeight="600">
              N · BAY VIEW ({unit.facing})
            </text>
            <path d="M0 4 L4 -6 L8 4 L4 1 Z" fill="#F5C77A" />
          </g>

          {/* Scale Bar */}
          <g transform="translate(560, 446)">
            <line x1="0" y1="0" x2="120" y2="0" stroke="rgba(248,250,252,0.5)" strokeWidth="1.5" />
            <line x1="0" y1="-4" x2="0" y2="4" stroke="rgba(248,250,252,0.5)" strokeWidth="1.5" />
            <line x1="60" y1="-3" x2="60" y2="3" stroke="rgba(248,250,252,0.5)" strokeWidth="1" />
            <line x1="120" y1="-4" x2="120" y2="4" stroke="rgba(248,250,252,0.5)" strokeWidth="1.5" />
            <text x="128" y="4" fill="rgba(248,250,252,0.6)" fontSize="9.5">
              10 ft
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
