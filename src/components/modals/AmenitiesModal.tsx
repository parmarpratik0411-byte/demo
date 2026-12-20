import {
  Compass,
  Film,
  HeartPulse,
  ShieldCheck,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { AMENITIES } from '../../data/towerData';
import type { AmenityItem } from '../../types/residence';

interface AmenitiesModalProps {
  projectName: string;
  onClose: () => void;
  onBookTour: () => void;
}

function getAmenityIcon(icon: AmenityItem['icon']) {
  switch (icon) {
    case 'pool':
      return Waves;
    case 'observatory':
      return Compass;
    case 'theatre':
      return Film;
    case 'wellness':
      return HeartPulse;
    case 'ev':
      return Zap;
    case 'security':
      return ShieldCheck;
  }
}

export function AmenitiesModal({ projectName, onClose, onBookTour }: AmenitiesModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060913]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="amenities-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] max-h-[86vh] glass-panel-modal rounded-2xl flex flex-col overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#F5C77A]">
              Curated Lifestyle · {projectName}
            </p>
            <h2 id="amenities-title" className="font-serif text-3xl font-medium text-[#F8FAFC] mt-0.5">
              Signature Amenities
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#F8FAFC]/65 hover:text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
            aria-label="Close amenities showcase"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto arch-scroll p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AMENITIES.map((item, idx) => {
              const Icon = getAmenityIcon(item.icon);
              return (
                <article
                  key={item.id}
                  className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.08] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-[#F5C77A] mb-4">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[11px] text-[#F8FAFC]/45 tabular-nums">
                        0{idx + 1} · {item.level}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-medium text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#F5C77A]/85">
                      {item.highlight}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#F8FAFC]/68">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#060913]/45">
          <p className="text-xs text-[#F8FAFC]/60">
            Exclusive residents-only access with private concierge programming.
          </p>
          <button
            type="button"
            onClick={onBookTour}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.06em] uppercase hover:brightness-110 cursor-pointer"
          >
            Schedule Private Tour
          </button>
        </div>
      </div>
    </div>
  );
}
