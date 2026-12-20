import { CheckCircle2, Download, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import type { BrandConfig, Currency, ResidenceUnit } from '../../types/residence';
import { buildWhatsappUrl, formatCurrencyPrice } from '../../utils/finance';

interface EnquireModalProps {
  brand: BrandConfig;
  unit: ResidenceUnit;
  currency: Currency;
  onClose: () => void;
}

export function EnquireModal({ brand, unit, currency, onClose }: EnquireModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [visitDate, setVisitDate] = useState('2026-12-22');
  const [visitSlot, setVisitSlot] = useState('11:00 AM');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [brochureDownloaded, setBrochureDownloaded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleDownloadBrochure = () => {
    const summary = [
      `${brand.projectName.toUpperCase()} — ${brand.tagline}`,
      `Location: ${brand.city}`,
      `Developer: ${brand.builderName}`,
      `RERA Registration: ${brand.reraNumber}`,
      ``,
      `SELECTED RESIDENCE SUMMARY`,
      `Unit: ${unit.tierLabel} — ${unit.unitNumber} (Floor ${unit.floor}, Wing ${unit.wing})`,
      `Saleable Area: ${unit.areaSqFt.toLocaleString('en-US')} sq. ft.`,
      `Carpet Area: ${unit.carpetSqFt.toLocaleString('en-US')} sq. ft.`,
      `Facing: ${unit.facing}`,
      `Possession: ${unit.possession}`,
      `Indicative Price: ${formatCurrencyPrice(unit.priceInrCr, currency)}`,
      ``,
      `Schedule a private viewing via WhatsApp: ${buildWhatsappUrl(brand, unit, currency)}`,
    ].join('\n');

    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${brand.projectName.toLowerCase().replace(/\s+/g, '-')}-unit-${unit.unitNumber}-brochure.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBrochureDownloaded(true);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060913]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquire-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] glass-panel-modal rounded-2xl overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#F5C77A]">
              Private Experience Gallery
            </p>
            <h2 id="enquire-title" className="font-serif text-3xl font-medium text-[#F8FAFC] mt-0.5">
              Schedule Site Visit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#F8FAFC]/65 hover:text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
            aria-label="Close site visit booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pre-filled Residence Summary */}
        <div className="px-6 py-3.5 bg-[#D4AF37]/10 border-b border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="font-semibold text-[#F8FAFC]">
              Unit {unit.unitNumber} · Floor {unit.floor}
            </span>
            <span className="text-[#F8FAFC]/65 ml-2">{unit.tierLabel}</span>
          </div>
          <span className="font-medium text-[#F5C77A] tabular-nums">
            {formatCurrencyPrice(unit.priceInrCr, currency)}
          </span>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
            <div>
              <h3 className="font-serif text-2xl text-[#F8FAFC]">
                Private Viewing Confirmed
              </h3>
              <p className="mt-1.5 text-xs text-[#F8FAFC]/70 leading-relaxed">
                Thank you, {name}. Our senior residence advisor for {brand.projectName} will reach
                out to confirm your {visitDate} ({visitSlot}) tour of Unit {unit.unitNumber}.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href={buildWhatsappUrl(brand, unit, currency, name)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 rounded-full bg-emerald-600/25 border border-emerald-400/50 text-[#F8FAFC] text-xs font-medium flex items-center justify-center gap-2 hover:bg-emerald-600/35"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="flex-1 py-2.5 px-4 rounded-full bg-white/[0.08] border border-white/15 text-[#F8FAFC] text-xs font-medium flex items-center justify-center gap-2 hover:bg-white/[0.14] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#F5C77A]" />
                {brochureDownloaded ? 'Brochure Saved' : 'Download Brochure'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            <div>
              <label htmlFor="visit-name" className="block text-xs text-[#F8FAFC]/75 mb-1.5">
                Full Name *
              </label>
              <input
                id="visit-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Deshmukh"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/12 text-sm text-[#F8FAFC] placeholder:text-white/30"
              />
            </div>

            <div>
              <label htmlFor="visit-phone" className="block text-xs text-[#F8FAFC]/75 mb-1.5">
                Phone / WhatsApp *
              </label>
              <input
                id="visit-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 00000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/12 text-sm text-[#F8FAFC] tabular-nums placeholder:text-white/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="visit-date" className="block text-xs text-[#F8FAFC]/75 mb-1.5">
                  Preferred Date
                </label>
                <input
                  id="visit-date"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/12 text-sm text-[#F8FAFC] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="visit-slot" className="block text-xs text-[#F8FAFC]/75 mb-1.5">
                  Preferred Time
                </label>
                <select
                  id="visit-slot"
                  value={visitSlot}
                  onChange={(e) => setVisitSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1525] border border-white/12 text-sm text-[#F8FAFC]"
                >
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="02:30 PM">02:30 PM</option>
                  <option value="05:00 PM">05:00 PM (Sunset)</option>
                  <option value="06:30 PM">06:30 PM (Twilight)</option>
                </select>
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-300" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5C77A] text-[#060913] text-xs font-semibold tracking-[0.08em] uppercase hover:brightness-110 transition-all cursor-pointer"
            >
              Confirm Private Visit
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <a
                href={buildWhatsappUrl(brand, unit, currency, name)}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-full bg-white/[0.06] hover:bg-emerald-600/20 border border-white/12 text-xs text-[#F8FAFC] font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="py-2.5 px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs text-[#F8FAFC] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#F5C77A]" />
                {brochureDownloaded ? 'Digital Brochure Ready' : 'Download Digital Brochure'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
