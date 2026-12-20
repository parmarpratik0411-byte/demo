export type Stage = 1 | 2 | 3 | 4;

export type LightingMood = 'morning' | 'sunset' | 'twilight';

export type Currency = 'INR' | 'USD';

export type ResidenceTier = '3 BHK' | '4 BHK' | 'Penthouse';

export type AvailabilityStatus = 'available' | 'limited' | 'sold';

export type UnitStatus = 'available' | 'hold' | 'sold';

export type FloorFilter = 'All' | 'Available' | '3 BHK' | '4 BHK' | 'Penthouse';

export type RoomId = 'living' | 'master' | 'deck' | 'dining';

export type ActiveModal = 'none' | 'availability' | 'amenities' | 'emi' | 'enquire';

export interface ResidenceUnit {
  id: string;
  unitNumber: string; // e.g., "1602"
  floor: number;
  wing: string; // e.g., "A", "B"
  tier: ResidenceTier;
  tierLabel: string;
  areaSqFt: number;
  carpetSqFt: number;
  facing: string;
  possession: string;
  priceInrCr: number; // in Crore INR
  priceUsdM: number; // in Million USD
  status: UnitStatus;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  parkingSlots: number;
}

export interface FloorData {
  floor: number; // 4..24
  label: string;
  tier: ResidenceTier;
  tierLabel: string;
  areaSqFt: number;
  basePriceInrCr: number;
  basePriceUsdM: number;
  facing: string;
  possession: string;
  status: AvailabilityStatus;
  availableCount: number;
  totalUnits: number;
  units: ResidenceUnit[];
}

export interface RoomHotspot {
  id: RoomId;
  label: string;
  shortLabel: string;
  description: string;
  dimensions: string;
  // Coordinates inside local apartment group space (X: width, Y: height, Z: depth)
  anchor: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface ProjectedHotspot {
  id: RoomId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface AmenityItem {
  id: string;
  title: string;
  level: string;
  highlight: string;
  description: string;
  icon: 'pool' | 'observatory' | 'theatre' | 'wellness' | 'ev' | 'security';
}

export interface BrandConfig {
  projectName: string;
  tagline: string;
  city: string;
  builderName: string;
  whatsappNumber: string;
  reraNumber: string;
}

export interface HoverFloorInfo {
  floor: number;
  x: number;
  y: number;
}
