import { ChevronRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveModal, BrandConfig, Stage } from '../types/residence';
import { BrandMonogram } from './BrandMonogram';

interface NavbarProps {
  brand: BrandConfig;
  stage: Stage;
  selectedFloor: number;
  onNavigateStage: (stage: Stage) => void;
  onOpenModal: (modal: ActiveModal) => void;
}

const STAGE_ITEMS: { id: Stage; label: string }[] = [
  { id: 1, label: 'Tower' },
  { id: 2, label: 'Elevation' },
  { id: 3, label: 'Floorplan' },
  { id: 4, label: 'Interior' },
];

export function Navbar({
  brand,
  stage,
  selectedFloor,
  onNavigateStage,
  onOpenModal,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-[#060913]/82 border-b border-white/[0.08]">
      {/* Left: Monogram + Brand Wordmark + Interactive Stage Breadcrumb */}
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={() => onNavigateStage(1)}
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 whitespace-nowrap group cursor-pointer"
          aria-label={`${brand.projectName} home — return to Tower overview`}
        >
          <BrandMonogram className="w-7 h-7 shrink-0 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-serif text-base sm:text-xl font-semibold tracking-[0.1em] sm:tracking-[0.16em] text-[#F8FAFC] uppercase truncate max-w-[155px] sm:max-w-none">
            {brand.projectName}
          </span>
        </button>

        <nav
          aria-label="3D exploration stage"
          className="hidden xl:flex items-center gap-1 pl-4 border-l border-white/12 text-xs tracking-[0.08em]"
        >
          {STAGE_ITEMS.map((item, idx) => {
            const active = stage === item.id;
            const reachable = item.id <= stage || item.id <= 3;
            return (
              <div key={item.id} className="flex items-center gap-1">
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-white/25 shrink-0" aria-hidden="true" />
                )}
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onNavigateStage(item.id)}
                  aria-current={active ? 'step' : undefined}
                  className={`px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#F5C77A] font-semibold'
                      : reachable
                        ? 'text-[#F8FAFC]/60 hover:text-[#F8FAFC]'
                        : 'text-[#F8FAFC]/28 cursor-not-allowed'
                  }`}
                >
                  {item.label}
                  {item.id === 3 && stage >= 3 ? ` · F${selectedFloor}` : ''}
                </button>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Center/Right: Portal Navigation Links + Primary Enquire Gold CTA */}
      <div className="flex items-center gap-3 sm:gap-6 shrink-0">
        <nav
          aria-label="Sales portal"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium tracking-[0.04em] text-[#F8FAFC]/78"
        >
          <button
            type="button"
            onClick={() => onOpenModal('availability')}
            className="hover:text-[#F5C77A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Availability
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('amenities')}
            className="hover:text-[#F5C77A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Amenities
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('emi')}
            className="hover:text-[#F5C77A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            EMI Calculator
          </button>
        </nav>

        <button
          type="button"
          onClick={() => onOpenModal('enquire')}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.08em] uppercase hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-[#D4AF37]/20"
        >
          Enquire
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-[#F8FAFC]/85 hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-16 left-0 right-0 z-40 glass-panel border-b border-white/10 px-5 py-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-white/10">
            {STAGE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigateStage(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  stage === item.id
                    ? 'bg-[#D4AF37]/20 text-[#F5C77A] border border-[#D4AF37]/50'
                    : 'bg-white/5 text-[#F8FAFC]/75 border border-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                onOpenModal('availability');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 text-sm font-medium text-[#F8FAFC]/90 hover:text-[#F5C77A] cursor-pointer"
            >
              Availability Stacking Plan
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenModal('amenities');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 text-sm font-medium text-[#F8FAFC]/90 hover:text-[#F5C77A] cursor-pointer"
            >
              Tower Amenities
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenModal('emi');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 text-sm font-medium text-[#F8FAFC]/90 hover:text-[#F5C77A] cursor-pointer"
            >
              EMI Calculator
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
