import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Layers,
  MessageCircle,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { ROOM_HOTSPOTS } from '../data/towerData';
import type { BrandConfig, Currency, ResidenceUnit, RoomId } from '../types/residence';
import { buildWhatsappUrl, formatCurrencyPrice } from '../utils/finance';

interface ResidenceSpecPanelProps {
  brand: BrandConfig;
  unit: ResidenceUnit;
  floorUnits: ResidenceUnit[];
  currency: Currency;
  viewMode: '3d' | '2d';
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCurrencyChange: (currency: Currency) => void;
  onViewModeChange: (mode: '3d' | '2d') => void;
  onSelectUnit: (unit: ResidenceUnit) => void;
  onEnterRoom: (roomId: RoomId) => void;
  onBookVisit: () => void;
  onBackToElevation: () => void;
}

export function ResidenceSpecPanel({
  brand,
  unit,
  floorUnits,
  currency,
  viewMode,
  collapsed,
  onToggleCollapse,
  onCurrencyChange,
  onViewModeChange,
  onSelectUnit,
  onEnterRoom,
  onBookVisit,
  onBackToElevation,
}: ResidenceSpecPanelProps) {
  const statusLabel =
    unit.status === 'available' ? 'Available' : unit.status === 'hold' ? 'On Hold' : 'Sold';
  const statusStyle =
    unit.status === 'available'
      ? 'text-emerald-300'
      : unit.status === 'hold'
        ? 'text-amber-300'
        : 'text-slate-400';

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggleCollapse}
        className="fixed right-4 top-20 z-20 glass-panel rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#F5C77A] hover:text-[#F8FAFC] transition-colors cursor-pointer"
        aria-label="Expand residence specifications panel"
      >
        <PanelRightOpen className="w-4 h-4" />
        Unit {unit.unitNumber}
      </button>
    );
  }

  return (
    <aside
      aria-label="Residence specifications"
      className="fixed right-4 sm:right-6 top-20 bottom-14 z-20 w-[312px] sm:w-[348px] max-w-[calc(100vw-2rem)] glass-panel rounded-2xl flex flex-col overflow-hidden animate-fade-in-up"
    >
      {/* Top Bar inside panel */}
      <div className="px-5 pt-4 pb-3 border-b border-white/[0.08] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToElevation}
          className="inline-flex items-center gap-1 text-xs text-[#F5C77A] hover:text-[#F8FAFC] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Elevation
        </button>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${statusStyle}`}>{statusLabel}</span>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-[#F8FAFC]/60 hover:text-[#F8FAFC] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Collapse residence specifications panel"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto arch-scroll px-5 py-3.5 space-y-4">
        <div>
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#F5C77A]/85">
            Floor {unit.floor} · Wing {unit.wing}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-medium text-[#F8FAFC] leading-tight">
            {unit.tierLabel} {unit.unitNumber}
          </h2>
          {/* Unit selector within floor */}
          {floorUnits.length > 1 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Units on this floor">
              {floorUnits.map((u) => {
                const active = u.id === unit.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSelectUnit(u)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#060913]'
                        : 'bg-white/[0.06] text-[#F8FAFC]/75 hover:bg-white/[0.12]'
                    }`}
                  >
                    {u.unitNumber}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3D Dollhouse / 2D Blueprint View Switcher */}
        <div
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/[0.08]"
          role="tablist"
          aria-label="Floorplan view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === '3d'}
            onClick={() => onViewModeChange('3d')}
            className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#D4AF37] text-[#060913]'
                : 'text-[#F8FAFC]/75 hover:text-[#F8FAFC]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            3D Dollhouse
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === '2d'}
            onClick={() => onViewModeChange('2d')}
            className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === '2d'
                ? 'bg-[#D4AF37] text-[#060913]'
                : 'text-[#F8FAFC]/75 hover:text-[#F8FAFC]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            2D Blueprint
          </button>
        </div>

        {/* Price + Currency Toggle */}
        <div className="flex items-end justify-between gap-2 pb-3.5 border-b border-white/[0.08]">
          <div>
            <p className="text-[11px] text-[#F8FAFC]/55">Indicative Price</p>
            <p className="font-serif text-3xl font-medium text-[#F5C77A] tabular-nums leading-none mt-1">
              {formatCurrencyPrice(unit.priceInrCr, currency)}
            </p>
          </div>
          <div
            className="flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08]"
            role="group"
            aria-label="Currency toggle"
          >
            <button
              type="button"
              onClick={() => onCurrencyChange('INR')}
              aria-pressed={currency === 'INR'}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                currency === 'INR'
                  ? 'bg-[#F8FAFC]/15 text-[#F5C77A]'
                  : 'text-[#F8FAFC]/55 hover:text-[#F8FAFC]'
              }`}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              aria-pressed={currency === 'USD'}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                currency === 'USD'
                  ? 'bg-[#F8FAFC]/15 text-[#F5C77A]'
                  : 'text-[#F8FAFC]/55 hover:text-[#F8FAFC]'
              }`}
            >
              $ USD
            </button>
          </div>
        </div>

        {/* Specs Grid */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          <div>
            <dt className="text-[#F8FAFC]/50">Configuration</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC]">{unit.tier}</dd>
          </div>
          <div>
            <dt className="text-[#F8FAFC]/50">Total Area</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC] tabular-nums">
              {unit.areaSqFt.toLocaleString('en-US')} sq. ft.
            </dd>
          </div>
          <div>
            <dt className="text-[#F8FAFC]/50">Facing</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC]">{unit.facing}</dd>
          </div>
          <div>
            <dt className="text-[#F8FAFC]/50">Possession</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC] tabular-nums">{unit.possession}</dd>
          </div>
          <div>
            <dt className="text-[#F8FAFC]/50">Baths · Parking</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC] tabular-nums">
              {unit.bathrooms} Baths · {unit.parkingSlots} Bays
            </dd>
          </div>
          <div>
            <dt className="text-[#F8FAFC]/50">Carpet Area</dt>
            <dd className="mt-0.5 font-medium text-[#F8FAFC] tabular-nums">
              {unit.carpetSqFt.toLocaleString('en-US')} sq. ft.
            </dd>
          </div>
        </dl>

        {/* Quick Room Dive-In Grid (all 4 visible without scrolling) */}
        <div className="pt-2.5 border-t border-white/[0.08]">
          <p className="text-[11px] tracking-[0.12em] uppercase text-[#F8FAFC]/55 mb-2 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#F5C77A]" />
            Step Inside Residence
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {ROOM_HOTSPOTS.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => onEnterRoom(room.id)}
                className="px-2.5 py-2 rounded-xl bg-white/[0.04] hover:bg-[#D4AF37]/16 border border-white/[0.07] hover:border-[#D4AF37]/45 flex items-center justify-between gap-1 text-left transition-colors cursor-pointer group"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#F8FAFC] group-hover:text-[#F5C77A] transition-colors truncate">
                    {room.shortLabel}
                  </p>
                  <p className="text-[10px] text-[#F8FAFC]/48 tabular-nums">{room.dimensions}</p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#F8FAFC]/40 group-hover:text-[#F5C77A] transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-white/[0.08] space-y-2 bg-[#060913]/45">
        <button
          type="button"
          onClick={onBookVisit}
          className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.06em] uppercase hover:brightness-110 transition-all cursor-pointer"
        >
          Book Site Visit
        </button>
        <a
          href={buildWhatsappUrl(brand, unit, currency)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-full bg-white/[0.06] hover:bg-emerald-600/25 border border-white/[0.12] hover:border-emerald-400/50 text-[#F8FAFC] text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
          WhatsApp Enquiry
        </a>
      </div>
    </aside>
  );
}
