import { X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Currency, ResidenceUnit } from '../../types/residence';
import {
  calculateEmi,
  formatEmiAmount,
  formatUnitPriceCompact,
  INR_PER_USD,
} from '../../utils/finance';

interface EmiModalProps {
  currentUnit: ResidenceUnit;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  onClose: () => void;
  onBookConsultation: () => void;
}

export function EmiModal({
  currentUnit,
  currency,
  onCurrencyChange,
  onClose,
  onBookConsultation,
}: EmiModalProps) {
  // Store base unit price slider in INR Cr (default to currently viewed unit)
  const [priceInrCr, setPriceInrCr] = useState(currentUnit.priceInrCr);
  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const unitPriceInActiveCurrency = useMemo(() => {
    const inrRupees = priceInrCr * 1e7;
    return currency === 'USD' ? inrRupees / INR_PER_USD : inrRupees;
  }, [priceInrCr, currency]);

  const emi = useMemo(
    () =>
      calculateEmi({
        unitPrice: unitPriceInActiveCurrency,
        downPaymentPct: downPct,
        annualInterestRatePct: ratePct,
        tenureYears,
      }),
    [unitPriceInActiveCurrency, downPct, ratePct, tenureYears],
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060913]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emi-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] glass-panel-modal rounded-2xl overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#F5C77A]">
              Residence Finance · Unit {currentUnit.unitNumber}
            </p>
            <h2 id="emi-title" className="font-serif text-3xl font-medium text-[#F8FAFC] mt-0.5">
              EMI Calculator
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/10"
              role="group"
              aria-label="Calculator currency"
            >
              <button
                type="button"
                onClick={() => onCurrencyChange('INR')}
                aria-pressed={currency === 'INR'}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  currency === 'INR'
                    ? 'bg-[#D4AF37] text-[#060913]'
                    : 'text-[#F8FAFC]/65 hover:text-[#F8FAFC]'
                }`}
              >
                INR ₹
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                aria-pressed={currency === 'USD'}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-[#D4AF37] text-[#060913]'
                    : 'text-[#F8FAFC]/65 hover:text-[#F8FAFC]'
                }`}
              >
                USD $
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#F8FAFC]/65 hover:text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
              aria-label="Close EMI calculator"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] gap-8">
          {/* Sliders */}
          <div className="space-y-5">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="emi-price" className="text-xs text-[#F8FAFC]/75">
                  Residence Price
                </label>
                <span className="text-sm font-semibold text-[#F5C77A] tabular-nums">
                  {formatUnitPriceCompact(unitPriceInActiveCurrency, currency)}
                </span>
              </div>
              <input
                id="emi-price"
                type="range"
                className="gold-slider"
                min={4.5}
                max={22}
                step={0.1}
                value={priceInrCr}
                onChange={(e) => setPriceInrCr(Number(e.target.value))}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="emi-down" className="text-xs text-[#F8FAFC]/75">
                  Down Payment
                </label>
                <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                  {downPct}% ({formatUnitPriceCompact(emi.downPayment, currency)})
                </span>
              </div>
              <input
                id="emi-down"
                type="range"
                className="gold-slider"
                min={10}
                max={75}
                step={5}
                value={downPct}
                onChange={(e) => setDownPct(Number(e.target.value))}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="emi-rate" className="text-xs text-[#F8FAFC]/75">
                  Interest Rate (p.a.)
                </label>
                <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                  {ratePct.toFixed(1)}%
                </span>
              </div>
              <input
                id="emi-rate"
                type="range"
                className="gold-slider"
                min={5.0}
                max={13.5}
                step={0.1}
                value={ratePct}
                onChange={(e) => setRatePct(Number(e.target.value))}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="emi-tenure" className="text-xs text-[#F8FAFC]/75">
                  Loan Tenure
                </label>
                <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                  {tenureYears} Years
                </span>
              </div>
              <input
                id="emi-tenure"
                type="range"
                className="gold-slider"
                min={5}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Live Readout + Principal vs Interest Bar */}
          <div className="flex flex-col justify-between p-5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            <div>
              <p className="text-[11px] tracking-[0.16em] uppercase text-[#F8FAFC]/55">
                Estimated Monthly EMI
              </p>
              <p
                data-testid="emi-monthly-value"
                className="mt-1.5 font-serif text-4xl font-medium text-[#F5C77A] tabular-nums"
              >
                {formatEmiAmount(emi.monthlyEmi, currency)}
              </p>
              <p className="text-[11px] text-[#F8FAFC]/45 mt-1">
                per month for {tenureYears * 12} months
              </p>

              {/* Visual Split Bar */}
              <div className="mt-6">
                <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/10">
                  <div
                    className="h-full bg-[#F5C77A] transition-all duration-200"
                    style={{ width: `${emi.principalRatioPct}%` }}
                  />
                  <div
                    className="h-full bg-[#415f8a] transition-all duration-200"
                    style={{ width: `${emi.interestRatioPct}%` }}
                  />
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#F8FAFC]/75">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#F5C77A]" aria-hidden="true" />
                      Principal ({emi.principalRatioPct}%)
                    </span>
                    <span className="font-medium text-[#F8FAFC] tabular-nums">
                      {formatUnitPriceCompact(emi.principal, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#F8FAFC]/75">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#415f8a]" aria-hidden="true" />
                      Total Interest ({emi.interestRatioPct}%)
                    </span>
                    <span className="font-medium text-[#F8FAFC] tabular-nums">
                      {formatUnitPriceCompact(emi.totalInterest, currency)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[#F8FAFC]/60">Total Payable</span>
                    <span className="font-semibold text-[#F8FAFC] tabular-nums">
                      {formatUnitPriceCompact(emi.totalPayment, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onBookConsultation}
              className="mt-6 w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.06em] uppercase hover:brightness-110 cursor-pointer"
            >
              Discuss Financing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
