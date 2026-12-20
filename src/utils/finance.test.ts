import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsappUrl,
  calculateEmi,
  DEFAULT_BRAND_CONFIG,
  formatCurrencyPrice,
  formatEmiAmount,
  sanitizeWhatsappNumber,
} from './finance';
import {
  filterFloors,
  getFloorData,
  getPrimaryUnitForFloor,
  getTowerInventorySummary,
  MAX_FLOOR,
  MIN_FLOOR,
  TOWER_FLOORS,
} from '../data/towerData';

test('calculateEmi computes accurate standard monthly EMI and ratio split', () => {
  const result = calculateEmi({
    unitPrice: 10_000_000, // ₹1 Cr
    downPaymentPct: 20,
    annualInterestRatePct: 8.5,
    tenureYears: 20,
  });

  assert.equal(result.downPayment, 2_000_000);
  assert.equal(result.principal, 8_000_000);
  // Standard formula for 80L at 8.5% for 20 yrs ≈ ₹69,426
  assert.ok(result.monthlyEmi > 69_000 && result.monthlyEmi < 70_000, `Expected ~69426, got ${result.monthlyEmi}`);
  assert.equal(result.principalRatioPct + result.interestRatioPct, 100);
  assert.ok(result.totalInterest > result.principal);
});

test('calculateEmi handles zero-interest and 100% down payment bounds cleanly', () => {
  const zeroInterest = calculateEmi({
    unitPrice: 1_200_000,
    downPaymentPct: 0,
    annualInterestRatePct: 0,
    tenureYears: 10,
  });
  assert.equal(Math.round(zeroInterest.monthlyEmi), 10_000);
  assert.equal(zeroInterest.totalInterest, 0);
  assert.equal(zeroInterest.principalRatioPct, 100);

  const clampedDown = calculateEmi({
    unitPrice: 1_000_000,
    downPaymentPct: 95, // clamped to 90%
    annualInterestRatePct: 8,
    tenureYears: 5,
  });
  assert.equal(clampedDown.downPayment, 900_000);
  assert.equal(clampedDown.principal, 100_000);
});

test('currency formatting returns INR Cr/L and USD M correctly', () => {
  assert.equal(formatCurrencyPrice(8.4, 'INR'), '₹8.40 Cr');
  assert.equal(formatCurrencyPrice(8.4, 'USD'), '$1.00 M');
  assert.equal(formatEmiAmount(450_000, 'INR'), '₹4.50 L');
  assert.equal(formatEmiAmount(12_345.6, 'USD'), '$12,346');
});

test('tower inventory spans floors 4-24 with unique unit ids and consistent counts', () => {
  assert.equal(TOWER_FLOORS.length, MAX_FLOOR - MIN_FLOOR + 1);
  assert.equal(TOWER_FLOORS[0].floor, 4);
  assert.equal(TOWER_FLOORS[TOWER_FLOORS.length - 1].floor, 24);

  const ids = new Set<string>();
  for (const f of TOWER_FLOORS) {
    assert.ok(f.units.length >= 2 && f.units.length <= 4);
    for (const u of f.units) {
      assert.equal(ids.has(u.id), false, `Duplicate unit id: ${u.id}`);
      ids.add(u.id);
    }
  }

  const summary = getTowerInventorySummary(TOWER_FLOORS);
  assert.equal(summary.totalUnits, ids.size);
  assert.equal(summary.available + summary.hold + summary.sold, summary.totalUnits);
});

test('floor filters narrow correctly by tier and availability', () => {
  const penthouses = filterFloors(TOWER_FLOORS, 'Penthouse');
  assert.equal(penthouses.length, 3);
  assert.ok(penthouses.every((f) => f.floor >= 22 && f.tier === 'Penthouse'));

  const fourBhk = filterFloors(TOWER_FLOORS, '4 BHK');
  assert.ok(fourBhk.length > 0 && fourBhk.every((f) => f.tier === '4 BHK'));

  const threeBhk = filterFloors(TOWER_FLOORS, '3 BHK');
  assert.ok(threeBhk.length > 0 && threeBhk.every((f) => f.tier === '3 BHK'));

  const available = filterFloors(TOWER_FLOORS, 'Available');
  assert.ok(available.every((f) => f.status !== 'sold'));
});

test('WhatsApp deep link encodes brand, floor, unit, and sanitized number', () => {
  const floor16 = getFloorData(16);
  const unit1602 = getPrimaryUnitForFloor(16);
  assert.equal(floor16.tier, '4 BHK');
  assert.equal(unit1602.unitNumber, '1602');

  const url = buildWhatsappUrl(
    { ...DEFAULT_BRAND_CONFIG, projectName: 'Solstice Spire', whatsappNumber: '+91 98765-43210' },
    unit1602,
    'INR',
    'Aarav Mehta',
  );
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  assert.ok(decodeURIComponent(url).includes('Solstice Spire'));
  assert.ok(decodeURIComponent(url).includes('Unit 1602'));
  assert.ok(decodeURIComponent(url).includes('Aarav Mehta'));
  assert.equal(sanitizeWhatsappNumber('abc'), DEFAULT_BRAND_CONFIG.whatsappNumber);
});
