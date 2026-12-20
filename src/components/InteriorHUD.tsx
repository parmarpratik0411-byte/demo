import { ArrowLeft, Moon, Sun, Sunrise } from 'lucide-react';
import { getRoomHotspot, ROOM_HOTSPOTS } from '../data/towerData';
import type { LightingMood, RoomId } from '../types/residence';

interface InteriorHUDProps {
  activeRoom: RoomId;
  mood: LightingMood;
  onSelectRoom: (room: RoomId) => void;
  onChangeMood: (mood: LightingMood) => void;
  onBackToFloorplan: () => void;
}

const MOODS: { id: LightingMood; label: string; icon: typeof Sun }[] = [
  { id: 'morning', label: 'Morning', icon: Sun },
  { id: 'sunset', label: 'Sunset', icon: Sunrise },
  { id: 'twilight', label: 'Twilight', icon: Moon },
];

export function InteriorHUD({
  activeRoom,
  mood,
  onSelectRoom,
  onChangeMood,
  onBackToFloorplan,
}: InteriorHUDProps) {
  const room = getRoomHotspot(activeRoom);

  return (
    <div
      className="fixed bottom-11 left-1/2 -translate-x-1/2 z-20 w-[min(1040px,95vw)] glass-panel rounded-2xl px-4 py-3 animate-fade-in-up"
      role="region"
      aria-label="Interior tour controls"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left: Currently Viewing Room */}
        <div className="flex items-center justify-between lg:justify-start gap-4 min-w-0">
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#F5C77A]/80">
              Currently Viewing
            </p>
            <p className="font-serif text-xl font-medium text-[#F8FAFC] leading-tight whitespace-nowrap">
              {room.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToFloorplan}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] text-xs font-medium text-[#F8FAFC] hover:bg-white/[0.15] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Floorplan
          </button>
        </div>

        {/* Center: Quick Room Switcher */}
        <div
          className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0"
          role="group"
          aria-label="Switch interior room"
        >
          {ROOM_HOTSPOTS.map((hs) => {
            const active = hs.id === activeRoom;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => onSelectRoom(hs.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#060913]'
                    : 'bg-white/[0.06] text-[#F8FAFC]/78 hover:bg-white/[0.12] hover:text-[#F8FAFC]'
                }`}
              >
                {hs.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Right: Lighting Mood Switcher + Back Button */}
        <div className="flex items-center justify-between lg:justify-end gap-2.5">
          <div
            className="flex items-center p-0.5 rounded-full bg-white/[0.06] border border-white/[0.08]"
            role="group"
            aria-label="Lighting mood"
          >
            {MOODS.map(({ id, label, icon: Icon }) => {
              const active = mood === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeMood(id)}
                  aria-pressed={active}
                  title={
                    id === 'morning'
                      ? 'Morning Daylight'
                      : id === 'sunset'
                        ? 'Golden Sunset'
                        : 'Blue-Hour Twilight'
                  }
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F5C77A]/20 text-[#F5C77A]'
                      : 'text-[#F8FAFC]/62 hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBackToFloorplan}
            className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.12] text-xs font-medium text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to 3D Floorplan
          </button>
        </div>
      </div>
    </div>
  );
}
