import type {
  AmenityItem,
  AvailabilityStatus,
  FloorData,
  FloorFilter,
  ResidenceTier,
  ResidenceUnit,
  RoomHotspot,
  RoomId,
  UnitStatus,
} from '../types/residence';

export const MIN_FLOOR = 4;
export const MAX_FLOOR = 24;

export const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    id: 'living',
    label: 'Living & Kitchen',
    shortLabel: 'Living & Kitchen',
    description: 'Double-aspect salon with curved sectional seating, Calacatta marble coffee table, and open waterfall kitchen island.',
    dimensions: '26\' × 17\'',
    anchor: [-0.4, 1.45, -0.5],
    cameraPos: [-2.2, 1.55, 0.75],
    cameraTarget: [1.0, 1.2, -5.2],
  },
  {
    id: 'master',
    label: 'Master Suite',
    shortLabel: 'Master Suite',
    description: 'Corner primary sanctuary with upholstered king bed, fluted oak walk-in dressing gallery, and freestanding soaking tub.',
    dimensions: '18\' × 14\'',
    anchor: [4.5, 1.45, -0.9],
    cameraPos: [3.2, 1.55, 0.65],
    cameraTarget: [5.4, 1.1, -3.8],
  },
  {
    id: 'deck',
    label: 'Sky Deck Balcony',
    shortLabel: 'Sky Deck',
    description: 'Wrap-around cantilevered teak terrace framed by frameless low-iron glass looking directly across the bay horizon.',
    dimensions: '32\' × 7\'',
    anchor: [-0.8, 1.2, -4.1],
    cameraPos: [-4.4, 1.55, -4.0],
    cameraTarget: [2.8, 1.35, -14.0],
  },
  {
    id: 'dining',
    label: 'Dining Lounge',
    shortLabel: 'Dining',
    description: 'Six-seat sculpted marble dining pavilion positioned beside full-height bay glazing under a warm brass linear pendant.',
    dimensions: '16\' × 12\'',
    anchor: [-4.6, 1.35, -1.45],
    cameraPos: [-2.6, 1.55, -0.65],
    cameraTarget: [-5.6, 1.05, -2.5],
  },
];

export function getRoomHotspot(roomId: RoomId): RoomHotspot {
  return ROOM_HOTSPOTS.find((r) => r.id === roomId) ?? ROOM_HOTSPOTS[0];
}

export const AMENITIES: AmenityItem[] = [
  {
    id: 'pool',
    title: 'Rooftop Infinity Pool',
    level: 'Crown Level 25',
    highlight: '38-meter heated cantilever edge',
    description: 'Suspended 92 meters above the waterfront with submerged loungers, private cabanas, and uninterrupted twilight horizon views.',
    icon: 'pool',
  },
  {
    id: 'observatory',
    title: 'Sky Observatory Deck',
    level: 'Level 25 North',
    highlight: '360° bay and skyline promenade',
    description: 'Acoustic glass wind-baffled terrace featuring brass viewing binoculars, fire bowls, and curated evening hospitality service.',
    icon: 'observatory',
  },
  {
    id: 'theatre',
    title: 'Private Mini-Theatre',
    level: 'Podium Level 3',
    highlight: '18-seat Dolby Atmos screening room',
    description: 'Acoustic walnut-paneled cinema with motorized leather recliners, calibrated laser projection, and dedicated pre-screening lounge.',
    icon: 'theatre',
  },
  {
    id: 'wellness',
    title: 'Wellness Spa & Gym',
    level: 'Podium Level 2',
    highlight: 'Hydrotherapy circuit & Pilates studio',
    description: 'Double-height movement atelier with Technogym Artis equipment, Finnish cedar sauna, Himalayan salt room, and cold plunge pool.',
    icon: 'wellness',
  },
  {
    id: 'ev',
    title: 'EV Charging Concierge',
    level: 'Levels B1 – B3',
    highlight: 'DC fast chargers at every bay',
    description: 'Dedicated climate-protected parking vaults with automated plate recognition, dual 22 kW chargers per residence, and valet pickup.',
    icon: 'ev',
  },
  {
    id: 'security',
    title: '3-Tier Security',
    level: 'Tower-Wide',
    highlight: 'Private lift lobby & biometric access',
    description: 'Discreet round-the-clock concierge desk, perimeter thermal optics, visitor pre-authorization passes, and keyed residence elevator entry.',
    icon: 'security',
  },
];

function getTierForFloor(floor: number): {
  tier: ResidenceTier;
  tierLabel: string;
  unitsPerFloor: number;
  baseArea: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  parkingSlots: number;
} {
  if (floor >= 22) {
    return {
      tier: 'Penthouse',
      tierLabel: 'Sky Penthouse',
      unitsPerFloor: 2,
      baseArea: 5250,
      bedrooms: 5,
      bathrooms: 6,
      balconies: 3,
      parkingSlots: 4,
    };
  }
  if (floor >= 13) {
    return {
      tier: '4 BHK',
      tierLabel: '4 BHK Sky Villa',
      unitsPerFloor: 3,
      baseArea: 3450,
      bedrooms: 4,
      bathrooms: 5,
      balconies: 2,
      parkingSlots: 3,
    };
  }
  return {
    tier: '3 BHK',
    tierLabel: '3 BHK Bay Residence',
    unitsPerFloor: 4,
    baseArea: 2420,
    bedrooms: 3,
    bathrooms: 4,
    balconies: 2,
    parkingSlots: 2,
  };
}

const WING_LABELS = ['A', 'B', 'C', 'D'];
const FACING_BY_WING = [
  'East · Waterfront',
  'North-East · Bay View',
  'West · Skyline',
  'South-East · Marina',
];

function deterministicUnitStatus(floor: number, unitIndex: number): UnitStatus {
  // Hand-curated realistic sales progression: lower floors mostly sold, mid mixed, select penthouses open
  if (floor === 16 && unitIndex === 1) return 'available'; // Hero showcase default unit 1602
  if (floor === 24 && unitIndex === 0) return 'available';
  if (floor === 24 && unitIndex === 1) return 'hold';
  const seed = (floor * 17 + unitIndex * 11) % 10;
  if (floor <= 7) {
    if (seed < 6) return 'sold';
    if (seed < 8) return 'hold';
    return 'available';
  }
  if (floor <= 18) {
    if (seed < 3) return 'sold';
    if (seed < 5) return 'hold';
    return 'available';
  }
  if (seed < 2) return 'sold';
  if (seed < 5) return 'hold';
  return 'available';
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function buildTowerFloors(): FloorData[] {
  const floors: FloorData[] = [];
  for (let floor = MIN_FLOOR; floor <= MAX_FLOOR; floor++) {
    const spec = getTierForFloor(floor);
    const floorPremium = (floor - MIN_FLOOR) * 0.22;
    const baseInrCr =
      spec.tier === 'Penthouse'
        ? 16.5 + (floor - 22) * 1.4
        : spec.tier === '4 BHK'
          ? 7.8 + (floor - 13) * 0.28
          : 4.9 + floorPremium;

    const units: ResidenceUnit[] = [];
    for (let i = 0; i < spec.unitsPerFloor; i++) {
      const areaOffset = i === 0 ? 0 : i === 1 ? 80 : i === 2 ? -40 : 40;
      const areaSqFt = spec.baseArea + areaOffset;
      const carpetSqFt = Math.round(areaSqFt * 0.72);
      const wingPremium = i === 1 ? 0.35 : i === 0 ? 0.15 : 0;
      const priceInrCr = roundTo2(baseInrCr + wingPremium);
      const priceUsdM = roundTo2(priceInrCr / 8.4); // 1 USD ≈ ₹84
      const unitNumber = `${floor}0${i + 1}`;
      units.push({
        id: `unit-${unitNumber}`,
        unitNumber,
        floor,
        wing: WING_LABELS[i],
        tier: spec.tier,
        tierLabel: spec.tierLabel,
        areaSqFt,
        carpetSqFt,
        facing: FACING_BY_WING[i],
        possession: floor >= 20 ? 'Jun 2028' : 'Dec 2027',
        priceInrCr,
        priceUsdM,
        status: deterministicUnitStatus(floor, i),
        bedrooms: spec.bedrooms,
        bathrooms: spec.bathrooms,
        balconies: spec.balconies,
        parkingSlots: spec.parkingSlots,
      });
    }

    const availableCount = units.filter((u) => u.status === 'available').length;
    const holdCount = units.filter((u) => u.status === 'hold').length;
    let status: AvailabilityStatus;
    if (availableCount === 0 && holdCount === 0) {
      status = 'sold';
    } else if (availableCount === 0 || (availableCount === 1 && units.length >= 3)) {
      status = 'limited';
    } else if (availableCount === 1 && units.length === 2) {
      status = 'limited';
    } else {
      status = 'available';
    }

    // Ensure showcase Floor 16 reads as Available matching prompt example
    if (floor === 16) {
      status = 'available';
    }

    const primaryUnit = units[1] ?? units[0];
    floors.push({
      floor,
      label: `Floor ${floor}`,
      tier: spec.tier,
      tierLabel: spec.tierLabel,
      areaSqFt: primaryUnit.areaSqFt,
      basePriceInrCr: primaryUnit.priceInrCr,
      basePriceUsdM: primaryUnit.priceUsdM,
      facing: primaryUnit.facing,
      possession: primaryUnit.possession,
      status,
      availableCount,
      totalUnits: units.length,
      units,
    });
  }
  return floors;
}

export const TOWER_FLOORS: FloorData[] = buildTowerFloors();

export function getFloorData(floor: number): FloorData {
  return (
    TOWER_FLOORS.find((f) => f.floor === floor) ??
    TOWER_FLOORS.find((f) => f.floor === 16) ??
    TOWER_FLOORS[0]
  );
}

export function getPrimaryUnitForFloor(floor: number): ResidenceUnit {
  const data = getFloorData(floor);
  if (floor === 16) {
    return data.units.find((u) => u.unitNumber === '1602') ?? data.units[0];
  }
  return data.units.find((u) => u.status === 'available') ?? data.units[0];
}

export function filterFloors(floors: FloorData[], filter: FloorFilter): FloorData[] {
  switch (filter) {
    case 'Available':
      return floors.filter((f) => f.status === 'available' || f.status === 'limited');
    case '3 BHK':
    case '4 BHK':
    case 'Penthouse':
      return floors.filter((f) => f.tier === filter);
    case 'All':
    default:
      return floors;
  }
}

export function getTowerInventorySummary(floors: FloorData[] = TOWER_FLOORS) {
  let totalUnits = 0;
  let available = 0;
  let hold = 0;
  let sold = 0;
  for (const floor of floors) {
    for (const unit of floor.units) {
      totalUnits += 1;
      if (unit.status === 'available') available += 1;
      else if (unit.status === 'hold') hold += 1;
      else sold += 1;
    }
  }
  return { totalUnits, available, hold, sold };
}
