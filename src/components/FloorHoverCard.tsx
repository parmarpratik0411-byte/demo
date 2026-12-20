import { getFloorData } from '../data/towerData';
import type { HoverFloorInfo } from '../types/residence';

interface FloorHoverCardProps {
  hoverInfo: HoverFloorInfo | null;
}

export function FloorHoverCard({ hoverInfo }: FloorHoverCardProps) {
  if (!hoverInfo) return null;
  const data = getFloorData(hoverInfo.floor);

  // Keep tooltip comfortably within viewport bounds
  const left = Math.min(Math.max(hoverInfo.x + 18, 16), window.innerWidth - 290);
  const top = Math.min(Math.max(hoverInfo.y - 36, 76), window.innerHeight - 108);

  const statusText =
    data.status === 'available'
      ? 'Available'
      : data.status === 'limited'
        ? 'Limited'
        : 'Sold';

  const statusClass =
    data.status === 'available'
      ? 'text-emerald-300'
      : data.status === 'limited'
        ? 'text-amber-300'
        : 'text-slate-400';

  return (
    <div
      className="fixed z-20 pointer-events-none glass-panel rounded-xl px-4 py-3 min-w-[248px] transition-opacity duration-150"
      style={{ left, top }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-lg font-medium text-[#F8FAFC] leading-none">
          Floor {data.floor}
        </span>
        <span className={`text-xs font-medium ${statusClass}`}>{statusText}</span>
      </div>
      <p className="mt-1.5 text-xs text-[#F5C77A] font-medium">{data.tierLabel}</p>
      <p className="mt-0.5 text-xs text-[#F8FAFC]/70 tabular-nums">
        {data.areaSqFt.toLocaleString('en-US')} sq. ft. · {data.availableCount} of {data.totalUnits} open
      </p>
    </div>
  );
}
