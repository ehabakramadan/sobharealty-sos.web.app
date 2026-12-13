import React from 'react';
import { X, Printer, MapPin, Building2, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  CurrencyCode,
  SobhaUnit,
  buildSobhaPaymentSchedule,
  formatMoney,
  getVastuScorecard,
} from '../data/sobhaData';
import { SOBHA_PROJECTS, SobhaProjectProfile } from '../data/projectsRegistry';
import { openProposalPrintWindow } from '../utils/printDocument';
import { SobhaLetterheadFooter, SobhaLetterheadHeader } from './PaymentPlanModal';

interface ProposalModalProps {
  project?: SobhaProjectProfile;
  unit: SobhaUnit | null;
  currency: CurrencyCode;
  onClose: () => void;
}

export const ProposalModal: React.FC<ProposalModalProps> = ({
  project = SOBHA_PROJECTS[0],
  unit,
  currency,
  onClose,
}) => {
  if (!unit) return null;

  const { finalPriceAED, dldFeeAED, milestones } = buildSobhaPaymentSchedule(unit.priceAED, {
    mode: '60/40',
    downPaymentPct: 20,
    discountPct: 0,
  });

  const estAnnualRentAED = Math.round(unit.priceAED * (project.defaultGrossYieldPct / 100));
  const estServiceChargeAED = Math.round(unit.areaSqft * project.defaultServiceChargePerSqft);
  const estNetAnnualAED = Math.max(0, estAnnualRentAED - estServiceChargeAED);
  const netYieldPct = ((estNetAnnualAED / unit.priceAED) * 100).toFixed(1);
  const vastu = getVastuScorecard(unit);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1626]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F6F2] rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-[#C5A059]/30"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Controls */}
        <div className="no-print px-5 py-3.5 bg-[#0D1626] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif-luxury text-xl font-semibold">
              Executive Client Proposal (4-Page Dossier)
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#C5A059]/20 text-[#E5C98B] font-mono-num text-xs font-bold whitespace-nowrap">
              {unit.unitNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openProposalPrintWindow({
                  project,
                  unit,
                  currency,
                  finalPriceAED,
                  dldFeeAED,
                  milestones,
                })
              }
              className="px-3.5 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>A4 Print Preview / PDF</span>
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

        {/* Scrollable 4-Page Executive Proposal */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* PAGE 1 — Destination, Project & Unit Specifications */}
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8 shadow-xs">
            <SobhaLetterheadHeader docTitle="Executive Property Proposal" unitNo={unit.unitNo} />

            <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-7 relative rounded-xl overflow-hidden bg-[#0D1626] min-h-[240px]">
                <img
                  src={project.heroImage}
                  alt={project.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1626]/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5C98B]">
                    {project.locationShort}
                  </div>
                  <div className="font-serif-luxury text-2xl font-semibold">
                    {project.name} — {unit.towerName}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 flex flex-col justify-between gap-3">
                <div className="rounded-xl bg-[#0D1626] text-white p-4">
                  <div className="text-[10px] uppercase tracking-widest text-[#E5C98B] font-bold">
                    Purchase Price ({currency})
                  </div>
                  <div className="font-mono-num text-2xl font-bold mt-1 whitespace-nowrap">
                    {formatMoney(finalPriceAED, currency)}
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    {unit.paymentPlan} · Handover {unit.handover}
                  </div>
                </div>

                <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Unit Number</span>
                    <span className="font-mono-num font-bold text-[#0D1626] whitespace-nowrap">{unit.unitNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tower &amp; Level</span>
                    <span className="font-semibold text-[#0D1626]">{unit.towerName} · {unit.floor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Saleable Area</span>
                    <span className="font-mono-num font-semibold text-[#0D1626]">{unit.areaSqft.toLocaleString()} sq. ft.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Primary Orientation</span>
                    <span className="font-semibold text-[#0D1626] text-right">{unit.view}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Target Delivery</span>
                    <span className="font-bold text-[#8B6F38]">{unit.handover}</span>
                  </div>
                  {unit.vastuOrientation && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Vastu Orientation</span>
                      <span className={`font-bold ${unit.vastuCompliant ? 'text-[#0E7C66]' : 'text-slate-600'}`}>
                        {unit.vastuCompliant ? '✓ Vastu Compliant' : 'Standard'} ({unit.vastuOrientation})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Destination & Project Summary — 100% Sobha Central */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B6F38]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>The Destination — {project.locationShort}</span>
                </div>
                <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                  {project.destinationSummary}
                </p>
              </div>
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B6F38]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>The Master Development — {project.name}</span>
                </div>
                <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                  {project.masterDevSummary}
                </p>
              </div>
            </div>

            {/* Architectural Specs */}
            <div className="mt-4 rounded-xl border border-[#EAE5DA] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D1626] mb-2">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                <span>Architectural Specifications &amp; Climate Control</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                <div>
                  <strong className="text-[#0D1626]">Climate Control:</strong> Central chilled-water district cooling with linear slot diffusers and smart digital room thermostats.
                </div>
                <div>
                  <strong className="text-[#0D1626]">Kitchen &amp; Finishes:</strong> Fully fitted European appliances (Bosch/Siemens), quartz counters, porcelain marble tiles &amp; custom Sobha wardrobes.
                </div>
                <div>
                  <strong className="text-[#0D1626]">Glazing &amp; Smart Home:</strong> Floor-to-ceiling double-glazed acoustic Low-E facade with smart lighting &amp; video intercom readiness.
                </div>
              </div>
            </div>

            {/* 5-Point Vastu Shastra Compliance Scorecard */}
            <div className="mt-4 rounded-xl border border-[#EAE5DA] bg-[#FCFBF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0D1626]">
                  5-Point Vastu Shastra Assessment
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    unit.vastuCompliant
                      ? 'bg-emerald-50 text-[#0E7C66] border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {vastu.grade} · {vastu.score}/100
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px]">
                {vastu.parameters.map((p) => (
                  <div key={p.key} className="rounded-lg bg-white border border-[#EAE5DA] p-2">
                    <div className="font-bold text-[#0D1626] leading-tight">{p.label.replace(/^\d+\.\s*/, '')}</div>
                    <div className="text-slate-600 mt-1">{p.unitPlacement}</div>
                    <div
                      className={`mt-1 font-bold text-[10px] ${
                        p.status === 'Optimal'
                          ? 'text-[#0E7C66]'
                          : p.status === 'Aligned'
                          ? 'text-[#8B6F38]'
                          : 'text-amber-700'
                      }`}
                    >
                      ● {p.status}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[10px] text-slate-500">
                Orientation-screened from stack &amp; view exposure; final door/kitchen quadrant verification syncs with Sobha Realty’s certified architectural compass schedule.
              </div>
            </div>

            <SobhaLetterheadFooter meta={`Sobha Central · Unit ${unit.unitNo} Proposal`} pageLabel="Page 1 of 4" />
          </div>

          {/* PAGE 2 — Architectural Floor Plan & Tower Plate */}
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8 shadow-xs">
            <SobhaLetterheadHeader docTitle="Architectural Floor Plans" unitNo={unit.unitNo} />
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-[#EAE5DA] p-3 bg-[#FCFBF8]">
                <div className="text-xs font-bold text-[#0D1626] mb-2">
                  {unit.unitType} — Residence Layout ({unit.areaSqft.toLocaleString()} sq. ft.)
                </div>
                <img
                  src={unit.floorPlanImg}
                  alt={unit.unitType}
                  className="w-full h-[360px] object-contain rounded-lg bg-white"
                />
              </div>
              <div className="rounded-xl border border-[#EAE5DA] p-3 bg-[#FCFBF8]">
                <div className="text-xs font-bold text-[#0D1626] mb-2">
                  {project.id === 'sobha-central'
                    ? `${unit.towerName} — Typical Tower Floor Plate`
                    : `${project.name} — Official Master Plan`}
                </div>
                <img
                  src={project.id === 'sobha-central' ? '/assets/sobha/floor_plate.jpg' : (project.masterPlanImage || project.heroImage)}
                  alt={project.id === 'sobha-central' ? 'Tower Floor Plate' : `${project.name} Master Plan`}
                  className="w-full h-[360px] object-contain rounded-lg bg-white"
                />
              </div>
            </div>
            <SobhaLetterheadFooter meta={`${project.name} · Unit ${unit.unitNo} Architectural Plans`} pageLabel="Page 2 of 4" />
          </div>

          {/* PAGE 3 — 60/40 Payment Schedule */}
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8 shadow-xs">
            <SobhaLetterheadHeader docTitle="60/40 Payment Schedule" unitNo={unit.unitNo} />
            <div className="mt-5 overflow-x-auto rounded-xl border border-[#E6E2D8]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0D1626] text-white text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3.5">#</th>
                    <th className="py-2.5 px-3.5">Milestone</th>
                    <th className="py-2.5 px-3.5">Due Date</th>
                    <th className="py-2.5 px-3.5 text-right">%</th>
                    <th className="py-2.5 px-3.5 text-right">Amount ({currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE5] text-xs sm:text-sm">
                  {milestones.map((m) => (
                    <tr key={m.step} className={m.isHandover ? 'bg-[#FDF9EE] font-semibold' : ''}>
                      <td className="py-2.5 px-3.5 font-mono-num text-slate-500">{m.step}</td>
                      <td className="py-2.5 px-3.5 text-[#0D1626] font-medium">{m.label}</td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">{m.dueDate}</td>
                      <td className="py-2.5 px-3.5 text-right font-mono-num font-bold text-[#8B6F38]">
                        {m.percent.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono-num font-bold text-[#0D1626] whitespace-nowrap">
                        {formatMoney(m.amountAED, currency)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#F7F6F2] font-bold border-t-2 border-[#0D1626]">
                    <td colSpan={3} className="py-3 px-3.5">Total Unit Price (+ 4% DLD: {formatMoney(dldFeeAED, currency)})</td>
                    <td className="py-3 px-3.5 text-right font-mono-num">100.0%</td>
                    <td className="py-3 px-3.5 text-right font-mono-num whitespace-nowrap">{formatMoney(finalPriceAED, currency)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <SobhaLetterheadFooter meta={`${project.name} · Unit ${unit.unitNo} Payment Plan`} pageLabel="Page 3 of 4" />
          </div>

          {/* PAGE 4 — Investment & Connectivity Overview */}
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8 shadow-xs">
            <SobhaLetterheadHeader docTitle="Investment Yield & Connectivity" unitNo={unit.unitNo} />
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#0D1626] text-white p-4">
                <div className="text-[10px] uppercase tracking-widest text-[#E5C98B] font-bold">Est. Gross Annual Rent</div>
                <div className="font-mono-num text-xl font-bold mt-1">{formatMoney(estAnnualRentAED, currency)}</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{project.defaultGrossYieldPct}% {project.locationShort} Benchmark</div>
              </div>
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Est. Net Annual Income</div>
                <div className="font-mono-num text-xl font-bold text-[#0E7C66] mt-1">{formatMoney(estNetAnnualAED, currency)}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">After ~AED {project.defaultServiceChargePerSqft}/sq. ft. Service Charge</div>
              </div>
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-[#8B6F38]" /> Net Rental Yield
                </div>
                <div className="font-mono-num text-xl font-bold text-[#8B6F38] mt-1">{netYieldPct}% p.a.</div>
                <div className="text-[11px] text-slate-500 mt-0.5">0% UAE Personal Rental Tax</div>
              </div>
            </div>
            <div className="mt-5 rounded-xl overflow-hidden border border-[#EAE5DA]">
              <img
                src={project.connectivityMap}
                alt={`${project.name} Location & Connectivity Map`}
                className="w-full h-auto block"
              />
            </div>
            <SobhaLetterheadFooter meta={`${project.name} · Unit ${unit.unitNo} Investment Summary`} pageLabel="Page 4 of 4" />
          </div>
        </div>
      </div>
    </div>
  );
};
