import React, { useEffect, useState } from 'react';
import { TrendingUp, Briefcase, ClipboardCheck, X, Printer, CheckCircle2 } from 'lucide-react';
import {
  CurrencyCode,
  DUBAI_BROKERS,
  SobhaUnit,
  formatCompactMoney,
  formatMoney,
} from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';
import { SobhaLetterheadFooter, SobhaLetterheadHeader } from './PaymentPlanModal';
import { openEoiPrintWindow } from '../utils/printDocument';

/* ===================== DUBAI ROI & RENTAL YIELD VIEW ===================== */
export const RoiCalculatorView: React.FC<{
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
}> = ({ project, unit, currency }) => {
  const [strategy, setStrategy] = useState<'annual' | 'holiday'>('annual');
  const [occupancyPct, setOccupancyPct] = useState(78);
  const [nightlyRateAED, setNightlyRateAED] = useState(unit.bedrooms >= 2 ? 1150 : 720);
  const [annualLeaseAED, setAnnualLeaseAED] = useState(
    Math.round(unit.priceAED * (project.defaultGrossYieldPct / 100))
  );
  const [serviceChargePerSqft, setServiceChargePerSqft] = useState(
    project.defaultServiceChargePerSqft
  );
  const [mgmtFeePct, setMgmtFeePct] = useState(strategy === 'holiday' ? 18 : 5);
  const [appreciationPct, setAppreciationPct] = useState(6);

  // Sync ROI assumptions whenever the user switches project or selects a different unit
  useEffect(() => {
    setAnnualLeaseAED(Math.round(unit.priceAED * (project.defaultGrossYieldPct / 100)));
    setServiceChargePerSqft(project.defaultServiceChargePerSqft);
    setNightlyRateAED(unit.bedrooms >= 3 ? 1850 : unit.bedrooms >= 2 ? 1150 : 720);
  }, [project.id, project.defaultGrossYieldPct, project.defaultServiceChargePerSqft, unit.unitNo, unit.priceAED, unit.bedrooms]);

  const grossAnnualAED =
    strategy === 'holiday'
      ? Math.round(365 * (occupancyPct / 100) * nightlyRateAED)
      : annualLeaseAED;
  const serviceChargeAED = Math.round(unit.areaSqft * serviceChargePerSqft);
  const mgmtFeeAED = Math.round(grossAnnualAED * (mgmtFeePct / 100));
  const netAnnualAED = Math.max(0, grossAnnualAED - serviceChargeAED - mgmtFeeAED);
  const grossYieldPct = (grossAnnualAED / unit.priceAED) * 100;
  const netYieldPct = (netAnnualAED / unit.priceAED) * 100;
  const totalAnnualRoiPct = netYieldPct + appreciationPct;
  const fiveYearGainAED = Math.round(netAnnualAED * 5 + unit.priceAED * ((Math.pow(1 + appreciationPct / 100, 5) - 1)));
  const totalPaybackYears = totalAnnualRoiPct > 0 ? 100 / totalAnnualRoiPct : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
            {project.name} · {project.locationShort}
          </div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
            {project.emirate} ROI &amp; Rental Yield Study
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Active Unit: <strong className="font-mono-num text-[#0D1626]">{unit.unitNo}</strong> · <strong className="text-[#8B6F38]">{unit.unitType}</strong> · {unit.areaSqft.toLocaleString()} sq. ft. · {unit.towerName} · {formatMoney(unit.priceAED, currency)}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs self-start">
          <button
            type="button"
            onClick={() => {
              setStrategy('annual');
              setMgmtFeePct(5);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              strategy === 'annual' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
            }`}
          >
            Annual EJARI Lease
          </button>
          <button
            type="button"
            onClick={() => {
              setStrategy('holiday');
              setMgmtFeePct(18);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              strategy === 'holiday' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
            }`}
          >
            Short-Term Holiday Home
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E6E2D8] p-5 space-y-4 shadow-2xs">
          <h2 className="text-sm font-bold text-[#0D1626] uppercase tracking-wider">
            Assumptions &amp; Drivers
          </h2>

          {strategy === 'annual' ? (
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Annual EJARI Rent (AED)</span>
                <span className="font-mono-num text-[#8B6F38]">{formatMoney(annualLeaseAED, currency)}</span>
              </div>
              <input
                type="range"
                min={Math.round(unit.priceAED * 0.05)}
                max={Math.round(unit.priceAED * 0.12)}
                step={5000}
                value={annualLeaseAED}
                onChange={(e) => setAnnualLeaseAED(Number(e.target.value))}
                className="w-full accent-[#0D1626]"
              />
            </div>
          ) : (
            <>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Average Nightly Rate (AED)</span>
                  <span className="font-mono-num text-[#8B6F38]">{formatMoney(nightlyRateAED, currency)}/night</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={2500}
                  step={25}
                  value={nightlyRateAED}
                  onChange={(e) => setNightlyRateAED(Number(e.target.value))}
                  className="w-full accent-[#0D1626]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Annual Occupancy (%)</span>
                  <span className="font-mono-num text-[#8B6F38]">{occupancyPct}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  value={occupancyPct}
                  onChange={(e) => setOccupancyPct(Number(e.target.value))}
                  className="w-full accent-[#0D1626]"
                />
              </div>
            </>
          )}

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>RERA Service Charge (AED / sq. ft.)</span>
              <span className="font-mono-num text-[#8B6F38]">AED {serviceChargePerSqft}/sq. ft.</span>
            </div>
            <input
              type="range"
              min={12}
              max={28}
              value={serviceChargePerSqft}
              onChange={(e) => setServiceChargePerSqft(Number(e.target.value))}
              className="w-full accent-[#0D1626]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Property Management Fee (%)</span>
              <span className="font-mono-num text-[#8B6F38]">{mgmtFeePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              value={mgmtFeePct}
              onChange={(e) => setMgmtFeePct(Number(e.target.value))}
              className="w-full accent-[#0D1626]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Est. Annual Capital Appreciation (%)</span>
              <span className="font-mono-num text-[#8B6F38]">{appreciationPct}% / yr</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={appreciationPct}
              onChange={(e) => setAppreciationPct(Number(e.target.value))}
              className="w-full accent-[#0D1626]"
            />
          </div>
        </div>

        {/* Live KPI Output */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl bg-[#0D1626] text-white p-5">
              <div className="text-[11px] uppercase tracking-widest text-[#E5C98B] font-bold">Total Annual ROI</div>
              <div className="font-mono-num text-3xl font-bold mt-1.5">{totalAnnualRoiPct.toFixed(1)}%</div>
              <div className="text-xs text-slate-300 mt-1">Net Yield {netYieldPct.toFixed(1)}% + {appreciationPct}% Growth</div>
            </div>
            <div className="rounded-2xl bg-white border border-[#E6E2D8] p-5">
              <div className="text-[11px] uppercase tracking-widest text-slate-500 font-bold">Net Annual Income</div>
              <div className="font-mono-num text-2xl font-bold text-[#0E7C66] mt-1.5">
                {formatMoney(netAnnualAED, currency)}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {formatMoney(Math.round(netAnnualAED / 12), currency)} / month · 0% Tax
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#E6E2D8] p-5">
              <div className="text-[11px] uppercase tracking-widest text-slate-500 font-bold">5-Yr Total Return</div>
              <div className="font-mono-num text-2xl font-bold text-[#8B6F38] mt-1.5">
                {formatCompactMoney(fiveYearGainAED, currency)}
              </div>
              <div className="text-xs text-slate-500 mt-1">~{totalPaybackYears.toFixed(1)} yrs total ROI payback</div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E2D8] p-5 space-y-2.5 text-sm">
            <div className="flex items-center gap-2 font-bold text-[#0D1626] pb-2 border-b border-[#EFECE4]">
              <TrendingUp className="w-4 h-4 text-[#C5A059]" />
              <span>Annual Cash-Flow Breakdown</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Gross Rental Revenue</span>
              <span className="font-mono-num font-bold text-[#0D1626]">{formatMoney(grossAnnualAED, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Estimated RERA Service Charges ({unit.areaSqft.toLocaleString()} sq. ft.)</span>
              <span className="font-mono-num text-rose-700">- {formatMoney(serviceChargeAED, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Management &amp; Leasing Fee ({mgmtFeePct}%)</span>
              <span className="font-mono-num text-rose-700">- {formatMoney(mgmtFeeAED, currency)}</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-[#E6E2D8] font-bold text-base">
              <span className="text-[#0D1626]">Net Annual Cash Flow (Tax-Free UAE)</span>
              <span className="font-mono-num text-[#0E7C66]">{formatMoney(netAnnualAED, currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ===================== DUBAI RERA BROKERS & COMMISSION VIEW ===================== */
export const BrokersView: React.FC<{ unit: SobhaUnit; currency: CurrencyCode }> = ({
  unit,
  currency,
}) => {
  const [commPct, setCommPct] = useState(5);
  const [includeVat, setIncludeVat] = useState(true);

  const baseCommAED = Math.round(unit.priceAED * (commPct / 100));
  const vatAED = includeVat ? Math.round(baseCommAED * 0.05) : 0;
  const totalPayableAED = baseCommAED + vatAED;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626]">
          Dubai RERA Brokers &amp; Commission Desk
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Registered UAE broker network and instant 5% UAE VAT commission calculator for {unit.unitNo}.
        </p>
      </div>

      {/* Commission Calculator */}
      <div className="rounded-2xl bg-[#0D1626] text-white p-5 sm:p-6 border border-[#C5A059]/30 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[11px] uppercase tracking-widest text-[#E5C98B] font-bold flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" /> Commission Calculator · {unit.unitNo}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-slate-300">Rate (%):</span>
              <input
                type="number"
                min={1}
                max={10}
                step={0.5}
                value={commPct}
                onChange={(e) => setCommPct(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded-lg bg-white/10 border border-white/20 text-white font-mono-num font-bold"
              />
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeVat}
                onChange={(e) => setIncludeVat(e.target.checked)}
                className="accent-[#C5A059]"
              />
              <span className="text-slate-200">+ 5% UAE VAT</span>
            </label>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-300">Gross Commission</div>
            <div className="font-mono-num text-lg font-bold mt-1">{formatMoney(baseCommAED, currency)}</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-300">UAE VAT (5%)</div>
            <div className="font-mono-num text-lg font-bold mt-1">{formatMoney(vatAED, currency)}</div>
          </div>
          <div className="rounded-xl bg-[#C5A059] text-[#0D1626] p-3.5">
            <div className="text-[10px] uppercase tracking-wider font-bold">Total Payout</div>
            <div className="font-mono-num text-lg font-bold mt-1">{formatMoney(totalPayableAED, currency)}</div>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F6F2] text-[11px] uppercase tracking-wider text-slate-500 border-b border-[#E6E2D8]">
                <th className="py-3 px-4 font-bold">Agency Name</th>
                <th className="py-3 px-4 font-bold">RERA ORN</th>
                <th className="py-3 px-4 font-bold">Partner Tier</th>
                <th className="py-3 px-4 font-bold text-right">Commission</th>
                <th className="py-3 px-4 font-bold text-right">YTD Closed Volume</th>
                <th className="py-3 px-4 font-bold">Channel Desk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE5] text-sm">
              {DUBAI_BROKERS.map((b) => (
                <tr key={b.reraORN} className="hover:bg-[#FCFBF8]">
                  <td className="py-3 px-4 font-bold text-[#0D1626]">{b.name}</td>
                  <td className="py-3 px-4 font-mono-num text-xs text-slate-600">{b.reraORN}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF9EE] text-[#8B6F38] border border-[#C5A059]/40 text-xs font-bold">
                      {b.tier}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num font-bold text-[#0D1626]">{b.commissionPct}%</td>
                  <td className="py-3 px-4 text-right font-mono-num font-bold text-[#0E7C66]">
                    {formatCompactMoney(b.closedVolumeAED, currency)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">{b.contact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ===================== EOI / UNIT BOOKING MODAL (2-TAB TOGGLE) ===================== */
export const ReservationModal: React.FC<{
  unit: SobhaUnit | null;
  currency: CurrencyCode;
  onClose: () => void;
  onConfirmHold: (unitNo: string) => void;
}> = ({ unit, currency, onClose, onConfirmHold }) => {
  const [formType, setFormType] = useState<'booking' | 'eoi'>('booking');
  const [buyerName, setBuyerName] = useState('Ahmed Al Qasimi');
  const [passportNo, setPassportNo] = useState('UAE-784-1988-4492102-1');
  const [email, setEmail] = useState('ahmed.alqasimi@emirates-group.ae');
  const [bookingDepositAED, setBookingDepositAED] = useState(100000);
  const [eoiTokenAED, setEoiTokenAED] = useState(50000);
  const [preferredTypology, setPreferredTypology] = useState('1BR / 2BR High-Floor SZR View');
  const [confirmed, setConfirmed] = useState(false);

  if (!unit) return null;

  const dldFeeAED = Math.round(unit.priceAED * 0.04);
  const isEoi = formType === 'eoi';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1626]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F6F2] rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#C5A059]/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print px-5 py-3.5 bg-[#0D1626] text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[#C5A059]" />
            <span className="font-serif-luxury text-xl font-semibold">
              {isEoi ? 'Expression of Interest (EOI)' : `Unit Booking Form (${unit.unitNo})`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openEoiPrintWindow({
                  projectName: unit.towerName,
                  location: 'Dubai, UAE',
                  unit,
                  currency,
                  buyerName,
                  passportNo,
                  email,
                  bookingDepositAED: isEoi ? eoiTokenAED : bookingDepositAED,
                  dldFeeAED,
                  docTitle: isEoi ? 'Expression of Interest (EOI)' : 'Official Unit Booking Form',
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#C5A059] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> {isEoi ? 'A4 Print EOI' : 'A4 Print Booking'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean 2-Button Toggle Bar (matching ROI & Yield style) */}
        <div className="no-print px-5 py-3 bg-white border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#F7F6F2] border border-[#E6E2D8]">
            <button
              type="button"
              onClick={() => { setFormType('eoi'); setConfirmed(false); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                isEoi ? 'bg-[#0D1626] text-[#E5C98B] shadow-2xs' : 'text-slate-600 hover:text-[#0D1626]'
              }`}
            >
              EOI Form (Pre-Allocation)
            </button>
            <button
              type="button"
              onClick={() => { setFormType('booking'); setConfirmed(false); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                !isEoi ? 'bg-[#0D1626] text-[#E5C98B] shadow-2xs' : 'text-slate-600 hover:text-[#0D1626]'
              }`}
            >
              Unit Booking Form
            </button>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {isEoi ? 'Priority launch queue · Refundable token' : `Locks exact unit ${unit.unitNo} · 4% DLD + SPA`}
          </span>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 space-y-5">
            <SobhaLetterheadHeader
              docTitle={isEoi ? 'Expression of Interest (EOI)' : 'Official Unit Booking Form'}
              unitNo={isEoi ? 'PRIORITY QUEUE' : unit.unitNo}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Purchaser Full Name</span>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm font-semibold text-[#0D1626]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Emirates ID / Passport No.</span>
                <input
                  value={passportNo}
                  onChange={(e) => setPassportNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm font-mono-num text-[#0D1626]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Client Email</span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm text-[#0D1626]"
                />
              </label>
              {isEoi ? (
                <label className="space-y-1">
                  <span className="font-bold text-slate-600">Refundable EOI Token (AED)</span>
                  <input
                    type="number"
                    value={eoiTokenAED}
                    onChange={(e) => setEoiTokenAED(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm font-mono-num font-bold text-[#0D1626]"
                  />
                </label>
              ) : (
                <label className="space-y-1">
                  <span className="font-bold text-slate-600">Booking Deposit Amount (AED)</span>
                  <input
                    type="number"
                    value={bookingDepositAED}
                    onChange={(e) => setBookingDepositAED(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm font-mono-num font-bold text-[#0D1626]"
                  />
                </label>
              )}
            </div>

            {isEoi ? (
              <div className="space-y-3">
                <label className="block space-y-1 text-xs">
                  <span className="font-bold text-slate-600">Preferred Unit Type &amp; Tower Preference</span>
                  <input
                    value={preferredTypology}
                    onChange={(e) => setPreferredTypology(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED9CD] text-sm text-[#0D1626]"
                  />
                </label>
                <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-slate-500">EOI Priority Token</div>
                    <div className="font-mono-num font-bold text-[#0E7C66] mt-0.5">{formatMoney(eoiTokenAED, currency)}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Target Project</div>
                    <div className="font-bold text-[#0D1626] mt-0.5">{unit.towerName}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Refundability</div>
                    <div className="font-bold text-[#8B6F38] mt-0.5">100% Refundable Pre-SPA</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Unit Price</div>
                  <div className="font-mono-num font-bold text-[#0D1626] mt-0.5">{formatMoney(unit.priceAED, currency)}</div>
                </div>
                <div>
                  <div className="text-slate-500">4% DLD + Oqood</div>
                  <div className="font-mono-num font-bold text-[#8B6F38] mt-0.5">{formatMoney(dldFeeAED, currency)}</div>
                </div>
                <div>
                  <div className="text-slate-500">Booking Deposit</div>
                  <div className="font-mono-num font-bold text-[#0E7C66] mt-0.5">{formatMoney(bookingDepositAED, currency)}</div>
                </div>
                <div>
                  <div className="text-slate-500">Handover</div>
                  <div className="font-bold text-[#0D1626] mt-0.5">{unit.handover}</div>
                </div>
              </div>
            )}

            {confirmed ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>
                  {isEoi
                    ? `Priority EOI logged for ${buyerName} (${formatMoney(eoiTokenAED, currency)} token). Ready to print.`
                    : `Unit ${unit.unitNo} atomically locked (24h hold) for ${buyerName}. Ready to print or issue SPA.`}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!isEoi) onConfirmHold(unit.unitNo);
                  setConfirmed(true);
                }}
                className="no-print w-full py-3 rounded-xl bg-[#0D1626] hover:bg-[#1a2944] text-[#E5C98B] font-bold text-sm cursor-pointer transition-colors"
              >
                {isEoi ? 'Register Priority EOI & Queue Token' : `Confirm Atomic 24h Lock & Book ${unit.unitNo}`}
              </button>
            )}

            <SobhaLetterheadFooter
              meta={`Sobha Realty · ${isEoi ? 'Expression of Interest (EOI)' : `Unit Booking · ${unit.unitNo}`}`}
              pageLabel="Page 1 of 1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
