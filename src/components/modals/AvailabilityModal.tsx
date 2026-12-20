import { X } from 'lucide-react';
import { getTowerInventorySummary, TOWER_FLOORS } from '../../data/towerData';
import type { Currency, ResidenceUnit } from '../../types/residence';
import { formatCurrencyPrice } from '../../utils/finance';

interface AvailabilityModalProps {
  projectName: string;
  currency: Currency;
  onSelectUnit: (unit: ResidenceUnit) => void;
  onClose: () => void;
}

export function AvailabilityModal({
  projectName,
  currency,
  onSelectUnit,
  onClose,
}: AvailabilityModalProps) {
  const summary = getTowerInventorySummary(TOWER_FLOORS);
  const floorsTopDown = TOWER_FLOORS.slice().reverse();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060913]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="availability-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] max-h-[86vh] glass-panel-modal rounded-2xl flex flex-col overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#F5C77A]">
              Live Stacking Plan · {projectName}
            </p>
            <h2 id="availability-title" className="font-serif text-3xl font-medium text-[#F8FAFC] mt-0.5">
              Residence Availability
            </h2>
            <p className="mt-1 text-xs text-[#F8FAFC]/65 tabular-nums">
              {summary.available} Available · {summary.hold} On Hold · {summary.sold} Sold ({summary.totalUnits} Total Residences)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#F8FAFC]/65 hover:text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
            aria-label="Close availability stacking plan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Legend & hint */}
        <div className="px-6 py-3 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#F8FAFC]/70">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-emerald-500/35 border border-emerald-400/70" aria-hidden="true" />
              Available
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-amber-500/30 border border-amber-400/70" aria-hidden="true" />
              Hold
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-slate-700/50 border border-slate-500/50" aria-hidden="true" />
              Sold
            </span>
          </div>
          <span className="text-[11px] text-[#F8FAFC]/50">
            Click any unit to inspect its 3D dollhouse floorplan
          </span>
        </div>

        {/* Scrollable Stacking Matrix */}
        <div className="flex-1 overflow-y-auto arch-scroll px-6 py-4 space-y-2">
          {floorsTopDown.map((floor) => (
            <div
              key={floor.floor}
              className="grid grid-cols-[84px_1fr] sm:grid-cols-[120px_1fr] items-center gap-3"
            >
              <div className="text-left pr-2">
                <p className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                  Floor {floor.floor}
                </p>
                <p className="text-[11px] text-[#F8FAFC]/48">{floor.tier}</p>
              </div>
              <div
                className={`grid gap-2 ${
                  floor.units.length === 2
                    ? 'grid-cols-2'
                    : floor.units.length === 3
                      ? 'grid-cols-3'
                      : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {floor.units.map((unit) => {
                  const statusClass =
                    unit.status === 'available'
                      ? 'bg-emerald-500/18 border-emerald-400/45 hover:bg-emerald-500/32 text-emerald-100'
                      : unit.status === 'hold'
                        ? 'bg-amber-500/15 border-amber-400/40 hover:bg-amber-500/28 text-amber-100'
                        : 'bg-slate-700/30 border-slate-600/40 hover:bg-slate-700/50 text-slate-300';
                  const statusWord =
                    unit.status === 'available' ? 'Open' : unit.status === 'hold' ? 'Hold' : 'Sold';
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onSelectUnit(unit)}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${statusClass}`}
                      aria-label={`Jump to Unit ${unit.unitNumber}, Floor ${unit.floor}, ${unit.tier}, ${statusWord}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tabular-nums">
                          {unit.unitNumber}
                        </span>
                        <span className="text-[10px] opacity-80">{statusWord}</span>
                      </div>
                      <p className="text-[11px] opacity-75 tabular-nums mt-0.5 truncate">
                        {unit.areaSqFt.toLocaleString('en-US')} sq.ft · {formatCurrencyPrice(unit.priceInrCr, currency)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
