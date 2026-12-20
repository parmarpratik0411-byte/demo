import { ChevronLeft } from 'lucide-react';
import { filterFloors, TOWER_FLOORS } from '../data/towerData';
import type { Currency, FloorFilter } from '../types/residence';
import { formatCurrencyPrice } from '../utils/finance';

interface FloorSelectorRailProps {
  selectedFloor: number;
  activeFilter: FloorFilter;
  currency: Currency;
  onFilterChange: (filter: FloorFilter) => void;
  onHoverFloor: (floor: number | null) => void;
  onSelectFloor: (floor: number) => void;
  onBackToTower: () => void;
}

const FILTER_OPTIONS: FloorFilter[] = ['All', 'Available', '3 BHK', '4 BHK', 'Penthouse'];

export function FloorSelectorRail({
  selectedFloor,
  activeFilter,
  currency,
  onFilterChange,
  onHoverFloor,
  onSelectFloor,
  onBackToTower,
}: FloorSelectorRailProps) {
  const filtered = filterFloors(TOWER_FLOORS, activeFilter).slice().reverse(); // Floor 24 on top down to 4

  return (
    <aside
      aria-label="Elevation floor selector"
      className="fixed left-4 sm:left-6 top-20 bottom-16 z-20 w-[264px] sm:w-[290px] max-w-[calc(100vw-2rem)] glass-panel rounded-2xl flex flex-col overflow-hidden animate-fade-in-up"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={onBackToTower}
          className="inline-flex items-center gap-1 text-xs text-[#F5C77A] hover:text-[#F8FAFC] transition-colors mb-2 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Back to Tower
        </button>
        <h2 className="font-serif text-xl font-medium text-[#F8FAFC] leading-tight">
          Elevation Picker
        </h2>
        <p className="mt-0.5 text-xs text-[#F8FAFC]/60">
          Select a floor to open its 3D dollhouse
        </p>

        {/* Interactive Filter Tabs */}
        <div
          className="mt-3 flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter floors"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = activeFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(opt)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#060913]'
                    : 'bg-white/[0.05] text-[#F8FAFC]/75 hover:bg-white/[0.1] hover:text-[#F8FAFC]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Vertical Floor List (24 down to 4) */}
      <div
        className="flex-1 overflow-y-auto arch-scroll px-2.5 py-2 space-y-1"
        onMouseLeave={() => onHoverFloor(null)}
      >
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-[#F8FAFC]/55">
            No floors match this filter.
          </div>
        ) : (
          filtered.map((item) => {
            const isSelected = item.floor === selectedFloor;
            const statusDotClass =
              item.status === 'available'
                ? 'bg-emerald-400'
                : item.status === 'limited'
                  ? 'bg-amber-400'
                  : 'bg-slate-500';
            const statusLabel =
              item.status === 'available'
                ? 'Available'
                : item.status === 'limited'
                  ? 'Limited'
                  : 'Sold';

            return (
              <button
                key={item.floor}
                type="button"
                onMouseEnter={() => onHoverFloor(item.floor)}
                onFocus={() => onHoverFloor(item.floor)}
                onClick={() => onSelectFloor(item.floor)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#D4AF37]/18 border border-[#D4AF37]/50'
                    : 'border border-transparent hover:bg-white/[0.06]'
                }`}
                aria-label={`Floor ${item.floor}, ${item.tier}, ${statusLabel}, ${formatCurrencyPrice(item.basePriceInrCr, currency)}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                        F{item.floor}
                      </span>
                      <span className="text-xs text-[#F8FAFC]/65 truncate">
                        {item.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#F8FAFC]/48 tabular-nums">
                      {item.areaSqFt.toLocaleString('en-US')} sq.ft · {statusLabel}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#F5C77A] tabular-nums shrink-0">
                  {formatCurrencyPrice(item.basePriceInrCr, currency)}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Static legend footer */}
      <div className="px-4 py-2.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-[#F8FAFC]/55">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          Open
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
          Limited
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" aria-hidden="true" />
          Sold
        </span>
      </div>
    </aside>
  );
}
