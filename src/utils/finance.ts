import type { BrandConfig, Currency, ResidenceUnit } from '../types/residence';

export const INR_PER_USD = 84;
export const BRAND_STORAGE_KEY = 'aurelia_bay_rebrand_v1';

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  projectName: 'Aurelia Bay',
  tagline: 'Waterfront Sky Residences',
  city: 'Marine Drive, Mumbai',
  builderName: 'Aurelia Estates Pvt. Ltd.',
  whatsappNumber: '919820112233',
  reraNumber: 'P51900054821',
};

export interface EmiInput {
  unitPrice: number; // in same currency unit as output (INR rupees or USD dollars)
  downPaymentPct: number; // 0..90
  annualInterestRatePct: number; // 0..20
  tenureYears: number; // 1..40
}

export interface EmiResult {
  principal: number;
  downPayment: number;
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principalRatioPct: number;
  interestRatioPct: number;
}

export function calculateEmi(input: EmiInput): EmiResult {
  const safePrice = Math.max(0, input.unitPrice);
  const safeDownPct = Math.min(90, Math.max(0, input.downPaymentPct));
  const safeRate = Math.max(0, input.annualInterestRatePct);
  const safeYears = Math.max(1, Math.round(input.tenureYears));

  const downPayment = safePrice * (safeDownPct / 100);
  const principal = Math.max(0, safePrice - downPayment);
  const months = safeYears * 12;

  if (principal === 0) {
    return {
      principal: 0,
      downPayment,
      monthlyEmi: 0,
      totalPayment: 0,
      totalInterest: 0,
      principalRatioPct: 0,
      interestRatioPct: 0,
    };
  }

  let monthlyEmi: number;
  if (safeRate === 0) {
    monthlyEmi = principal / months;
  } else {
    const monthlyRate = safeRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayment - principal);
  const principalRatioPct = totalPayment > 0 ? Math.round((principal / totalPayment) * 100) : 0;
  const interestRatioPct = totalPayment > 0 ? 100 - principalRatioPct : 0;

  return {
    principal,
    downPayment,
    monthlyEmi,
    totalPayment,
    totalInterest,
    principalRatioPct,
    interestRatioPct,
  };
}

export function formatCurrencyPrice(priceInrCr: number, currency: Currency): string {
  if (currency === 'USD') {
    const usdM = (priceInrCr * 1e7) / INR_PER_USD / 1e6;
    return `$${usdM.toFixed(2)} M`;
  }
  return `₹${priceInrCr.toFixed(2)} Cr`;
}

export function formatEmiAmount(amount: number, currency: Currency): string {
  if (currency === 'USD') {
    return `$${Math.round(amount).toLocaleString('en-US')}`;
  }
  if (amount >= 1e7) {
    return `₹${(amount / 1e7).toFixed(2)} Cr`;
  }
  if (amount >= 1e5) {
    return `₹${(amount / 1e5).toFixed(2)} L`;
  }
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatUnitPriceCompact(amount: number, currency: Currency): string {
  if (currency === 'USD') {
    return `$${(amount / 1e6).toFixed(2)} M`;
  }
  if (amount >= 1e7) {
    return `₹${(amount / 1e7).toFixed(2)} Cr`;
  }
  return `₹${(amount / 1e5).toFixed(1)} L`;
}

export function sanitizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 8 ? digits : DEFAULT_BRAND_CONFIG.whatsappNumber;
}

export function buildWhatsappUrl(
  brand: BrandConfig,
  unit: ResidenceUnit | null,
  currency: Currency,
  visitorName?: string,
): string {
  const phone = sanitizeWhatsappNumber(brand.whatsappNumber);
  const greeting = visitorName?.trim()
    ? `Hello ${brand.builderName}, my name is ${visitorName.trim()}.`
    : `Hello ${brand.builderName},`;
  const unitLine = unit
    ? `I would like to schedule a private viewing for ${unit.tierLabel} — Unit ${unit.unitNumber} (Floor ${unit.floor}, ${unit.areaSqFt.toLocaleString('en-US')} sq. ft., ${formatCurrencyPrice(unit.priceInrCr, currency)}) at ${brand.projectName}, ${brand.city}.`
    : `I would like to schedule a private viewing and request the floorplan brochure for ${brand.projectName}, ${brand.city}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(`${greeting} ${unitLine}`)}`;
}

export function loadBrandConfig(): BrandConfig {
  try {
    const raw = window.localStorage.getItem(BRAND_STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BrandConfig>;
    return {
      projectName: parsed.projectName?.trim() || DEFAULT_BRAND_CONFIG.projectName,
      tagline: parsed.tagline?.trim() || DEFAULT_BRAND_CONFIG.tagline,
      city: parsed.city?.trim() || DEFAULT_BRAND_CONFIG.city,
      builderName: parsed.builderName?.trim() || DEFAULT_BRAND_CONFIG.builderName,
      whatsappNumber: parsed.whatsappNumber?.trim() || DEFAULT_BRAND_CONFIG.whatsappNumber,
      reraNumber: parsed.reraNumber?.trim() || DEFAULT_BRAND_CONFIG.reraNumber,
    };
  } catch {
    return DEFAULT_BRAND_CONFIG;
  }
}

export function saveBrandConfig(config: BrandConfig): void {
  try {
    window.localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors in restricted iframe sessions
  }
}
