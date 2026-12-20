import { Palette, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import type { BrandConfig } from '../types/residence';
import { DEFAULT_BRAND_CONFIG } from '../utils/finance';

interface QuickRebrandPopoverProps {
  brand: BrandConfig;
  onSaveBrand: (next: BrandConfig) => void;
}

export function QuickRebrandPopover({ brand, onSaveBrand }: QuickRebrandPopoverProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BrandConfig>(brand);

  const handleOpen = () => {
    setDraft(brand);
    setOpen((v) => !v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBrand({
      projectName: draft.projectName.trim() || DEFAULT_BRAND_CONFIG.projectName,
      tagline: draft.tagline.trim() || DEFAULT_BRAND_CONFIG.tagline,
      city: draft.city.trim() || DEFAULT_BRAND_CONFIG.city,
      builderName: draft.builderName.trim() || DEFAULT_BRAND_CONFIG.builderName,
      whatsappNumber: draft.whatsappNumber.trim() || DEFAULT_BRAND_CONFIG.whatsappNumber,
      reraNumber: draft.reraNumber.trim() || DEFAULT_BRAND_CONFIG.reraNumber,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setDraft(DEFAULT_BRAND_CONFIG);
    onSaveBrand(DEFAULT_BRAND_CONFIG);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleOpen}
        aria-expanded={open}
        aria-label="Quick Rebrand for live pitch"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] text-[#F8FAFC]/55 hover:text-[#F5C77A] hover:bg-white/[0.06] transition-colors cursor-pointer"
      >
        <Palette className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Quick Rebrand</span>
      </button>

      {open && (
        <div
          className="fixed sm:absolute bottom-10 right-3 sm:right-0 z-40 w-[300px] max-w-[calc(100vw-1.5rem)] glass-panel-modal rounded-2xl p-4 animate-fade-in-up"
          role="dialog"
          aria-label="Quick Rebrand settings"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-serif text-lg font-medium text-[#F8FAFC] leading-none">
                Live Pitch Rebrand
              </h3>
              <p className="text-[11px] text-[#F8FAFC]/55 mt-0.5">
                Instant white-label for developer demos
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-[#F8FAFC]/55 hover:text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
              aria-label="Close quick rebrand popover"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div>
              <label htmlFor="rebrand-project" className="block text-[11px] text-[#F8FAFC]/65 mb-1">
                Project Name
              </label>
              <input
                id="rebrand-project"
                type="text"
                value={draft.projectName}
                onChange={(e) => setDraft({ ...draft, projectName: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs text-[#F8FAFC] placeholder:text-white/30"
              />
            </div>

            <div>
              <label htmlFor="rebrand-city" className="block text-[11px] text-[#F8FAFC]/65 mb-1">
                City / Location
              </label>
              <input
                id="rebrand-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs text-[#F8FAFC] placeholder:text-white/30"
              />
            </div>

            <div>
              <label htmlFor="rebrand-builder" className="block text-[11px] text-[#F8FAFC]/65 mb-1">
                Builder Name
              </label>
              <input
                id="rebrand-builder"
                type="text"
                value={draft.builderName}
                onChange={(e) => setDraft({ ...draft, builderName: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs text-[#F8FAFC] placeholder:text-white/30"
              />
            </div>

            <div>
              <label htmlFor="rebrand-wa" className="block text-[11px] text-[#F8FAFC]/65 mb-1">
                WhatsApp Number
              </label>
              <input
                id="rebrand-wa"
                type="tel"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs text-[#F8FAFC] tabular-nums placeholder:text-white/30"
              />
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold hover:brightness-110 cursor-pointer"
              >
                Apply Brand
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset to default branding"
                className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[#F8FAFC]/75 cursor-pointer"
                aria-label="Reset branding to default"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
