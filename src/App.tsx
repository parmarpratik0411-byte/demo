/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, Compass, Move } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BlueprintSVG } from './components/BlueprintSVG';
import { FloorHoverCard } from './components/FloorHoverCard';
import { FloorSelectorRail } from './components/FloorSelectorRail';
import { InteriorHUD } from './components/InteriorHUD';
import { IntroLoader } from './components/IntroLoader';
import { Navbar } from './components/Navbar';
import { QuickRebrandPopover } from './components/QuickRebrandPopover';
import { ResidenceSpecPanel } from './components/ResidenceSpecPanel';
import { AmenitiesModal } from './components/modals/AmenitiesModal';
import { AvailabilityModal } from './components/modals/AvailabilityModal';
import { EmiModal } from './components/modals/EmiModal';
import { EnquireModal } from './components/modals/EnquireModal';
import { getFloorData, getPrimaryUnitForFloor } from './data/towerData';
import { SceneController } from './three/SceneController';
import type {
  ActiveModal,
  BrandConfig,
  Currency,
  FloorFilter,
  HoverFloorInfo,
  LightingMood,
  ProjectedHotspot,
  ResidenceUnit,
  RoomId,
  Stage,
} from './types/residence';
import { loadBrandConfig, saveBrandConfig } from './utils/finance';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);

  const [brand, setBrand] = useState<BrandConfig>(() => loadBrandConfig());
  const [stage, setStage] = useState<Stage>(1);
  const [selectedFloor, setSelectedFloor] = useState<number>(16);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('unit-1602');
  const [activeFilter, setActiveFilter] = useState<FloorFilter>('All');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [specCollapsed, setSpecCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [mood, setMood] = useState<LightingMood>('twilight');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [hoverInfo, setHoverInfo] = useState<HoverFloorInfo | null>(null);
  const [hotspots, setHotspots] = useState<ProjectedHotspot[]>([]);
  const [contextLost, setContextLost] = useState(false);

  // Sleek 1.2s architectural intro loader (bypassed with ?autostart=1)
  const skipLoader =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';
  const [loaderMounted, setLoaderMounted] = useState(!skipLoader);
  const [loaderFading, setLoaderFading] = useState(false);

  // Keep latest callbacks in refs so Three.js scene mounts strictly once
  const stageRef = useRef<Stage>(1);
  stageRef.current = stage;

  const floorData = useMemo(() => getFloorData(selectedFloor), [selectedFloor]);
  const currentUnit: ResidenceUnit = useMemo(() => {
    const match = floorData.units.find((u) => u.id === selectedUnitId);
    return match ?? getPrimaryUnitForFloor(selectedFloor);
  }, [floorData, selectedUnitId, selectedFloor]);

  // Intro reveal timer
  useEffect(() => {
    if (skipLoader) return;
    const t1 = window.setTimeout(() => setLoaderFading(true), 1180);
    const t2 = window.setTimeout(() => setLoaderMounted(false), 1680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [skipLoader]);

  // Mount Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const controller = new SceneController(mount, {
      onHoverFloor: (info) => {
        setHoverInfo(info);
      },
      onSelectFloor: (floor) => {
        const primary = getPrimaryUnitForFloor(floor);
        setSelectedFloor(floor);
        setSelectedUnitId(primary.id);
        setViewMode('3d');
        setStage(3);
        controller.setStage(3, floor);
      },
      onStageClickTower: () => {
        setStage(2);
        controller.setStage(2);
      },
      onHotspotsProjected: (projected) => {
        setHotspots(projected);
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Update document title when live-rebranded
  useEffect(() => {
    document.title = `${brand.projectName} — ${brand.tagline}`;
  }, [brand.projectName, brand.tagline]);

  // Escape closes modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal !== 'none') {
        setActiveModal('none');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal]);

  const navigateToStage = useCallback(
    (nextStage: Stage) => {
      setStage(nextStage);
      if (nextStage !== 3) {
        setViewMode('3d');
      }
      controllerRef.current?.setStage(nextStage, selectedFloor, activeRoom);
    },
    [selectedFloor, activeRoom],
  );

  const handleSelectFloorFromUI = useCallback((floor: number) => {
    const primary = getPrimaryUnitForFloor(floor);
    setSelectedFloor(floor);
    setSelectedUnitId(primary.id);
    setViewMode('3d');
    setActiveModal('none');
    setStage(3);
    controllerRef.current?.setStage(3, floor);
  }, []);

  const handleSelectUnitFromStacking = useCallback((unit: ResidenceUnit) => {
    setSelectedFloor(unit.floor);
    setSelectedUnitId(unit.id);
    setViewMode('3d');
    setActiveModal('none');
    setStage(3);
    controllerRef.current?.setStage(3, unit.floor);
  }, []);

  const handleHoverFloorFromUI = useCallback((floor: number | null) => {
    controllerRef.current?.setHoveredFloorFromUI(floor);
  }, []);

  const handleEnterRoom = useCallback((roomId: RoomId) => {
    setActiveRoom(roomId);
    setViewMode('3d');
    setStage(4);
    controllerRef.current?.setStage(4, undefined, roomId);
  }, []);

  const handleSwitchRoom = useCallback((roomId: RoomId) => {
    setActiveRoom(roomId);
    controllerRef.current?.setActiveRoom(roomId);
  }, []);

  const handleChangeMood = useCallback((nextMood: LightingMood) => {
    setMood(nextMood);
    controllerRef.current?.setLightingMood(nextMood);
  }, []);

  const handleSaveBrand = useCallback((next: BrandConfig) => {
    setBrand(next);
    saveBrandConfig(next);
  }, []);

  const handleViewModeChange = useCallback((mode: '3d' | '2d') => {
    setViewMode(mode);
  }, []);

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#060913] text-[#F8FAFC]"
      data-stage={stage}
      data-floor={selectedFloor}
      data-mood={mood}
      data-room={activeRoom}
    >
      {/* Dedicated Isolated Full-Viewport 3D WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        data-testid="webgl-canvas-mount"
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/95 p-6 text-center">
          <div className="max-w-sm space-y-3">
            <h2 className="font-serif text-2xl text-[#F8FAFC]">Display context paused</h2>
            <p className="text-xs text-[#F8FAFC]/65">
              Graphics acceleration was temporarily interrupted. Reloading resumes the interactive tower view.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full bg-[#D4AF37] text-[#060913] text-xs font-semibold cursor-pointer"
            >
              Reload View
            </button>
          </div>
        </div>
      )}

      {/* Subtle Bottom Scrim for Contrast */}
      {(stage === 1 || stage === 4) && (
        <div
          className={`fixed inset-x-0 bottom-0 pointer-events-none z-10 bg-gradient-to-t from-[#060913]/92 via-[#060913]/52 to-transparent ${
            stage === 1 ? 'h-80 sm:h-60' : 'h-28'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Top Minimalist Navigation Bar */}
      <Navbar
        brand={brand}
        stage={stage}
        selectedFloor={selectedFloor}
        onNavigateStage={navigateToStage}
        onOpenModal={(m) => setActiveModal(m)}
      />

      {/* Stage 1 & 2 Floor Hover Floating Cursor Card */}
      {(stage === 1 || stage === 2) && activeModal === 'none' && (
        <FloorHoverCard hoverInfo={hoverInfo} />
      )}

      {/* STAGE 1: HERO PROMPT + PRIMARY EXPLORE BUILDING CTA */}
      {stage === 1 && (
        <section
          aria-label="Tower overview introduction"
          className="fixed left-5 sm:left-8 lg:left-10 bottom-12 sm:bottom-14 z-20 max-w-md space-y-3 animate-fade-in-up"
        >
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#F5C77A]">
            {brand.city} · 24 Stories
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#F8FAFC] leading-[1.06] text-balance">
            {brand.tagline}
          </h1>
          <p className="text-xs sm:text-[13px] text-[#F8FAFC]/70">
            Hover floors to preview · Click any floor to inspect
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigateToStage(2)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.08em] uppercase hover:brightness-110 transition-all shadow-xl shadow-[#D4AF37]/25 cursor-pointer"
            >
              Explore Building
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('availability')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full glass-panel text-[#F8FAFC] text-xs font-medium hover:border-[#F5C77A]/50 transition-colors cursor-pointer"
            >
              Stacking Plan
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: LEFT FLOOR SELECTOR RAIL */}
      {stage === 2 && (
        <FloorSelectorRail
          selectedFloor={selectedFloor}
          activeFilter={activeFilter}
          currency={currency}
          onFilterChange={setActiveFilter}
          onHoverFloor={handleHoverFloorFromUI}
          onSelectFloor={handleSelectFloorFromUI}
          onBackToTower={() => navigateToStage(1)}
        />
      )}

      {/* STAGE 3: 2D SVG BLUEPRINT OVERLAY (when toggled) */}
      {stage === 3 && viewMode === '2d' && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-[#060913]/92 pt-16 pb-10 lg:pr-[360px] overflow-auto">
          <BlueprintSVG unit={currentUnit} />
        </div>
      )}

      {/* STAGE 3: PROJECTED 3D ROOM HOTSPOT PINS */}
      {stage === 3 && viewMode === '3d' && activeModal === 'none' && (
        <div className="fixed inset-0 z-10 pointer-events-none" aria-label="Room hotspots">
          {hotspots.map((hs) => {
            if (!hs.visible) return null;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => handleEnterRoom(hs.id)}
                style={{
                  transform: `translate(${Math.round(hs.x)}px, ${Math.round(hs.y)}px) translate(-50%, -50%)`,
                }}
                className="pointer-events-auto absolute top-0 left-0 px-3 py-1.5 rounded-full glass-panel border border-[#F5C77A]/55 text-[#F8FAFC] text-xs font-medium flex items-center gap-2 hover:bg-[#D4AF37] hover:text-[#060913] transition-colors cursor-pointer whitespace-nowrap shadow-xl"
                aria-label={`Enter ${hs.label}`}
              >
                <span className="w-2 h-2 rounded-full bg-[#F5C77A] shrink-0" aria-hidden="true" />
                {hs.label}
              </button>
            );
          })}
        </div>
      )}

      {/* STAGE 3: SUBTLE ORBIT HINT */}
      {stage === 3 && viewMode === '3d' && (
        <div className="hidden md:flex fixed left-6 bottom-12 z-10 pointer-events-none items-center gap-2 text-[11px] text-[#F8FAFC]/55">
          <Move className="w-3.5 h-3.5 text-[#F5C77A]/75" />
          Drag to orbit 360° · Scroll to zoom · Click a pin to step inside
        </div>
      )}

      {/* STAGE 3: COLLAPSIBLE RIGHT RESIDENCE SPEC PANEL */}
      {stage === 3 && (
        <ResidenceSpecPanel
          brand={brand}
          unit={currentUnit}
          floorUnits={floorData.units}
          currency={currency}
          viewMode={viewMode}
          collapsed={specCollapsed}
          onToggleCollapse={() => setSpecCollapsed((v) => !v)}
          onCurrencyChange={setCurrency}
          onViewModeChange={handleViewModeChange}
          onSelectUnit={(u) => setSelectedUnitId(u.id)}
          onEnterRoom={handleEnterRoom}
          onBookVisit={() => setActiveModal('enquire')}
          onBackToElevation={() => navigateToStage(2)}
        />
      )}

      {/* STAGE 4: FIRST-PERSON INTERIOR HUD CONTROL BAR */}
      {stage === 4 && (
        <>
          <div className="hidden sm:flex fixed top-20 left-1/2 -translate-x-1/2 z-10 pointer-events-none items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-[11px] text-[#F8FAFC]/70">
            <Compass className="w-3.5 h-3.5 text-[#F5C77A]" />
            Drag anywhere to look around 360° · {brand.projectName} Floor {selectedFloor}
          </div>
          <InteriorHUD
            activeRoom={activeRoom}
            mood={mood}
            onSelectRoom={handleSwitchRoom}
            onChangeMood={handleChangeMood}
            onBackToFloorplan={() => navigateToStage(3)}
          />
        </>
      )}

      {/* MINIMAL FOOTER WITH RERA & SUBTLE QUICK REBRAND */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 h-9 px-4 sm:px-6 flex items-center justify-between text-[11px] text-[#F8FAFC]/45 pointer-events-none">
        <p className="truncate pr-4">
          {brand.builderName} · RERA: {brand.reraNumber}
        </p>
        <div className="pointer-events-auto shrink-0">
          <QuickRebrandPopover brand={brand} onSaveBrand={handleSaveBrand} />
        </div>
      </footer>

      {/* SALES PORTAL MODALS */}
      {activeModal === 'availability' && (
        <AvailabilityModal
          projectName={brand.projectName}
          currency={currency}
          onSelectUnit={handleSelectUnitFromStacking}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'amenities' && (
        <AmenitiesModal
          projectName={brand.projectName}
          onClose={() => setActiveModal('none')}
          onBookTour={() => setActiveModal('enquire')}
        />
      )}

      {activeModal === 'emi' && (
        <EmiModal
          currentUnit={currentUnit}
          currency={currency}
          onCurrencyChange={setCurrency}
          onClose={() => setActiveModal('none')}
          onBookConsultation={() => setActiveModal('enquire')}
        />
      )}

      {activeModal === 'enquire' && (
        <EnquireModal
          brand={brand}
          unit={currentUnit}
          currency={currency}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* 1.2s ARCHITECTURAL INTRO LOADER */}
      {loaderMounted && (
        <IntroLoader
          projectName={brand.projectName}
          tagline={brand.tagline}
          fadingOut={loaderFading}
        />
      )}
    </div>
  );
}
