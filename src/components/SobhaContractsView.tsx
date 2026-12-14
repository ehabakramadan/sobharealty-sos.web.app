import React, { useState } from 'react';
import {
  FileSignature,
  ClipboardCheck,
  Receipt,
  Building2,
  UserCheck,
  ShieldCheck,
  Printer,
  Landmark,
  Briefcase,
  CreditCard,
} from 'lucide-react';
import { CurrencyCode, SobhaUnit, formatMoney } from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';
import {
  SobhaBuyerKyc,
  SobhaDealMeta,
  openSobhaBookingForm,
  openSobhaBrokerAgreement,
  openSobhaEoiReceipt,
  openSobhaMortgageSummary,
  openSobhaPaymentRequest,
  openSobhaSpaContract,
} from '../utils/sobhaContractsPrint';

interface SobhaContractsViewProps {
  project: SobhaProjectProfile;
  units: SobhaUnit[];
  selectedUnit: SobhaUnit;
  currency: CurrencyCode;
  onSelectUnit: (u: SobhaUnit) => void;
}

export const SobhaContractsView: React.FC<SobhaContractsViewProps> = ({
  project,
  units,
  selectedUnit,
  currency,
  onSelectUnit,
}) => {
  const [buyer, setBuyer] = useState<SobhaBuyerKyc>({
    fullName: 'Sheikh Rashid Al Mansoori',
    nationality: 'United Arab Emirates',
    passportNo: 'N8492014',
    emiratesId: '784-1986-4829103-1',
    mobile: '+971 50 482 9100',
    email: 'r.almansoori@emirates-holdings.ae',
    address: 'Villa 14, District One, Mohammed Bin Rashid City, Dubai, UAE',
    jointName: '',
    jointPassport: '',
    jointNationality: '',
  });

  const [meta, setMeta] = useState<SobhaDealMeta>({
    bookingSource: 'Direct Sales',
    agencyName: 'Sobha Realty Direct Desk',
    reraOrn: 'ORN-29104',
    brokerBrn: 'BRN-54812',
    advisorName: 'Senior Property Advisor · Sobha Experience Center',
    eoiAmountAED: 100000,
    paymentMode: 'Escrow Wire Transfer',
    escrowRef: 'DLD-ESC-2026-0491',
    parkingBays: selectedUnit.bedrooms >= 3 ? 2 : 1,
    completionDate: 'December 2029',
    planMode: '60/40',
  });

  const dldFeeAED = Math.round(selectedUnit.priceAED * 0.04);

  // UAE Central Bank Mortgage Calculator state
  const [mtgStage, setMtgStage] = useState<'offplan' | 'handover'>('handover');
  const [buyerProfile, setBuyerProfile] = useState<
    'uae_national' | 'expat_resident' | 'non_resident' | 'second_home'
  >('expat_resident');
  const [interestRate, setInterestRate] = useState<number>(4.49);
  const [tenureYears, setTenureYears] = useState<number>(25);
  const [monthlyIncomeAED, setMonthlyIncomeAED] = useState<number>(45000);

  const isAbove5M = selectedUnit.priceAED > 5_000_000;
  const maxLtvPct =
    mtgStage === 'offplan'
      ? 50
      : buyerProfile === 'uae_national'
      ? isAbove5M
        ? 75
        : 85
      : buyerProfile === 'expat_resident'
      ? isAbove5M
        ? 70
        : 80
      : buyerProfile === 'non_resident'
      ? 60
      : 65;

  const [requestedLtv, setRequestedLtv] = useState<number>(40);
  const effectiveLtv = Math.min(requestedLtv, maxLtvPct);
  const loanAED = Math.round(selectedUnit.priceAED * (effectiveLtv / 100));
  const downPaymentAED = selectedUnit.priceAED - loanAED;
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = tenureYears * 12;
  const monthlyPaymentAED =
    loanAED > 0 && monthlyRate > 0
      ? Math.round(
          (loanAED * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1)
        )
      : 0;
  const dbrPct = monthlyIncomeAED > 0 ? (monthlyPaymentAED / monthlyIncomeAED) * 100 : 0;
  const dldMortgageFeeAED = Math.round(loanAED * 0.0025);

  const buyerProfileLabels: Record<typeof buyerProfile, string> = {
    uae_national: 'UAE National (1st Home)',
    expat_resident: 'Expat Resident (1st Home)',
    non_resident: 'International Non-Resident',
    second_home: '2nd / Investment Property',
  };

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <div className="rounded-3xl bg-white border border-[#E5D9C3] p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5ECDC] border border-[#E0CFAF] text-[#8C6828] text-[11px] font-bold uppercase tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Dubai DLD / RERA Oqood · Sobha LLC Documentation Desk</span>
          </div>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1C2430] mt-2">
            EOI, Booking Form &amp; Sale and Purchase Agreement (SPA)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Generate print-ready Sobha LLC reservation forms, launch EOI receipts, and Dubai RERA-structured off-plan SPA contracts directly in the same window.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openSobhaEoiReceipt({ project, unit: selectedUnit, currency, buyer, meta })
            }
            className="px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] hover:bg-[#EFE8DA] border border-[#DFD4C0] text-[#1C2430] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-[#B58E47]" />
            <span>EOI Token Receipt</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openSobhaBookingForm({ project, unit: selectedUnit, currency, buyer, meta })
            }
            className="px-3.5 py-2.5 rounded-xl bg-[#0D1626] hover:bg-[#1a2842] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <ClipboardCheck className="w-4 h-4 text-[#C5A059]" />
            <span>Official Booking Form</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openSobhaSpaContract({ project, unit: selectedUnit, currency, buyer, meta })
            }
            className="px-4 py-2.5 rounded-xl bg-[#B58E47] hover:bg-[#9E7A38] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <FileSignature className="w-4 h-4" />
            <span>Generate Dubai RERA SPA</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: KYC + Deal Form */}
        <div className="lg:col-span-8 space-y-5">
          {/* Unit Selector */}
          <div className="rounded-2xl bg-white border border-[#E5D9C3] p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#B58E47]" />
                <h3 className="text-sm font-bold text-[#1C2430] uppercase tracking-wider">
                  Part B · Active Unit &amp; Transaction Parameters
                </h3>
              </div>
              <span className="text-xs font-mono-num font-bold text-[#8C6828]">
                {project.name}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Select Unit
                </span>
                <select
                  value={selectedUnit.unitNo}
                  onChange={(e) => {
                    const found = units.find((u) => u.unitNo === e.target.value);
                    if (found) onSelectUnit(found);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1C2430]"
                >
                  {units.slice(0, 60).map((u) => (
                    <option key={u.unitNo} value={u.unitNo}>
                      {u.unitNo} · {u.unitType} · {u.areaSqft.toLocaleString()} sq.ft ({u.status})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  EOI / Token Deposit (AED)
                </span>
                <input
                  type="number"
                  value={meta.eoiAmountAED}
                  onChange={(e) =>
                    setMeta({ ...meta, eoiAmountAED: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-white px-3 py-2 text-xs font-mono-num font-bold text-[#1C2430]"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Payment Plan Structure
                </span>
                <select
                  value={meta.planMode}
                  onChange={(e) =>
                    setMeta({ ...meta, planMode: e.target.value as '60/40' | 'cash' })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-white px-3 py-2 text-xs font-bold text-[#1C2430]"
                >
                  <option value="60/40">60/40 Construction-Linked</option>
                  <option value="cash">100% Cash (20% + 80% in 30d)</option>
                </select>
              </label>
            </div>
          </div>

          {/* Purchaser KYC */}
          <div className="rounded-2xl bg-white border border-[#E5D9C3] p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#B58E47]" />
              <h3 className="text-sm font-bold text-[#1C2430] uppercase tracking-wider">
                Part A · Purchaser KYC &amp; Optional Joint Applicant
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Primary Applicant Full Name
                </span>
                <input
                  type="text"
                  value={buyer.fullName}
                  onChange={(e) => setBuyer({ ...buyer, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Nationality
                </span>
                <input
                  type="text"
                  value={buyer.nationality}
                  onChange={(e) => setBuyer({ ...buyer, nationality: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Passport Number
                </span>
                <input
                  type="text"
                  value={buyer.passportNo}
                  onChange={(e) => setBuyer({ ...buyer, passportNo: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-mono-num font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Emirates ID (Optional)
                </span>
                <input
                  type="text"
                  value={buyer.emiratesId}
                  onChange={(e) => setBuyer({ ...buyer, emiratesId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-mono-num font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Mobile Number
                </span>
                <input
                  type="text"
                  value={buyer.mobile}
                  onChange={(e) => setBuyer({ ...buyer, mobile: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-mono-num font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Email Address
                </span>
                <input
                  type="email"
                  value={buyer.email}
                  onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Permanent / Correspondence Address
                </span>
                <input
                  type="text"
                  value={buyer.address}
                  onChange={(e) => setBuyer({ ...buyer, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Joint Applicant Name (Optional)
                </span>
                <input
                  type="text"
                  placeholder="Leave blank if sole purchaser"
                  value={buyer.jointName || ''}
                  onChange={(e) => setBuyer({ ...buyer, jointName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-semibold text-[#1C2430]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Booking Source &amp; RERA Agency
                </span>
                <select
                  value={meta.bookingSource}
                  onChange={(e) =>
                    setMeta({
                      ...meta,
                      bookingSource: e.target.value as SobhaDealMeta['bookingSource'],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-white px-3 py-2 text-xs font-semibold text-[#1C2430]"
                >
                  <option value="Direct Sales">Direct Sales (Sobha Experience Center)</option>
                  <option value="Sobha Connect">Sobha Connect</option>
                  <option value="RERA Channel Partner">RERA Channel Partner / Agency</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Live Financial & Document Launcher */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#FAF6EE] border border-[#E5D9C3] p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#8C6828]">
                Live Deal Summary
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#DFD4C0] text-[11px] font-mono-num font-bold text-[#1C2430]">
                {selectedUnit.unitNo}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#E8DFCE]">
                <span className="text-slate-600">Purchase Price</span>
                <strong className="font-mono-num text-[#1C2430]">
                  {formatMoney(selectedUnit.priceAED, currency)}
                </strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E8DFCE]">
                <span className="text-slate-600">DLD 4% Oqood Fee</span>
                <strong className="font-mono-num text-[#1C2430]">
                  {formatMoney(dldFeeAED, currency)}
                </strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E8DFCE]">
                <span className="text-slate-600">Oqood Admin Fee</span>
                <strong className="font-mono-num text-[#1C2430]">
                  {formatMoney(5250, currency)}
                </strong>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-600">EOI / Token Credit</span>
                <strong className="font-mono-num text-[#0E7C66]">
                  {formatMoney(meta.eoiAmountAED, currency)}
                </strong>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  openSobhaSpaContract({ project, unit: selectedUnit, currency, buyer, meta })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-[#B58E47] hover:bg-[#9E7A38] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Open 2-Page Dubai RERA SPA</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSobhaBookingForm({ project, unit: selectedUnit, currency, buyer, meta })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-[#0D1626] hover:bg-[#1a2842] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[#C5A059]" />
                <span>Open Official Booking Form</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSobhaEoiReceipt({ project, unit: selectedUnit, currency, buyer, meta })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5ECDC] border border-[#DFD4C0] text-[#1C2430] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-[#B58E47]" />
                <span>Open EOI Priority Receipt</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSobhaPaymentRequest({
                    project,
                    unit: selectedUnit,
                    currency,
                    buyer,
                    meta,
                    milestoneLabel: '2nd Installment — 10% Construction Milestone',
                    milestonePct: 10,
                    dueDate: 'Within 14 Calendar Days',
                  })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5ECDC] border border-[#DFD4C0] text-[#1C2430] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-[#B58E47]" />
                <span>Escrow Payment Request (10%)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSobhaBrokerAgreement({
                    project,
                    meta,
                    agreementType: 'RERA Channel Partner Agreement',
                  })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5ECDC] border border-[#DFD4C0] text-[#1C2430] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-4 h-4 text-[#B58E47]" />
                <span>RERA Brokerage Agreement</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSobhaBrokerAgreement({
                    project,
                    meta,
                    agreementType: 'Brand Ambassador & Referral Agreement',
                  })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5ECDC] border border-[#DFD4C0] text-[#1C2430] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#B58E47]" />
                <span>Ambassador / Referral Agreement</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UAE CENTRAL BANK MORTGAGE & HANDOVER FINANCING CALCULATOR */}
      <div className="rounded-3xl bg-white border border-[#E5D9C3] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5ECDC] border border-[#E0CFAF] text-[#8C6828] text-[11px] font-bold uppercase tracking-widest">
              <Landmark className="w-3.5 h-3.5" />
              <span>UAE Central Bank LTV &amp; DLD 0.25% Mortgage Desk</span>
            </div>
            <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[#1C2430] mt-1.5">
              UAE Mortgage Eligibility &amp; Handover Financing Calculator
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openSobhaMortgageSummary({
                project,
                unit: selectedUnit,
                currency,
                buyerType: buyerProfileLabels[buyerProfile],
                stage: mtgStage,
                ltvPct: effectiveLtv,
                loanAED,
                downPaymentAED,
                ratePct: interestRate,
                years: tenureYears,
                monthlyAED: monthlyPaymentAED,
                dldMortgageFeeAED,
                dbrPct,
              })
            }
            className="px-4 py-2.5 rounded-xl bg-[#0D1626] hover:bg-[#1a2842] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4 text-[#C5A059]" />
            <span>Print Mortgage Brief</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Financing Stage
              </span>
              <select
                value={mtgStage}
                onChange={(e) => setMtgStage(e.target.value as 'offplan' | 'handover')}
                className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1C2430]"
              >
                <option value="handover">At Handover / Ready (Up to 80%–85% LTV)</option>
                <option value="offplan">During Construction / Off-Plan (50% Cap)</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Buyer Residency Profile
              </span>
              <select
                value={buyerProfile}
                onChange={(e) => setBuyerProfile(e.target.value as typeof buyerProfile)}
                className="mt-1 w-full rounded-xl border border-[#DFD4C0] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1C2430]"
              >
                <option value="expat_resident">Expat Resident — 1st Home (80% / 70%)</option>
                <option value="uae_national">UAE National — 1st Home (85% / 75%)</option>
                <option value="non_resident">Non-Resident International (~60%)</option>
                <option value="second_home">2nd / Investment Home (65%)</option>
              </select>
            </label>

            <label className="block">
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>Requested LTV</span>
                <span className="font-mono-num text-[#8C6828]">
                  {effectiveLtv}% (Max {maxLtvPct}%)
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={maxLtvPct}
                step={5}
                value={effectiveLtv}
                onChange={(e) => setRequestedLtv(Number(e.target.value))}
                className="mt-2 w-full accent-[#B58E47]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>Interest Rate / Tenure</span>
                <span className="font-mono-num text-[#1C2430]">
                  {interestRate.toFixed(2)}% · {tenureYears} yrs
                </span>
              </div>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min={2}
                  max={10}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value) || 4.49)}
                  className="w-1/2 rounded-xl border border-[#DFD4C0] px-2.5 py-1.5 text-xs font-mono-num font-bold text-[#1C2430]"
                />
                <input
                  type="number"
                  min={5}
                  max={25}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Math.min(25, Math.max(5, Number(e.target.value) || 25)))}
                  className="w-1/2 rounded-xl border border-[#DFD4C0] px-2.5 py-1.5 text-xs font-mono-num font-bold text-[#1C2430]"
                />
              </div>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Applicant Monthly Income (AED) — for 50% CBUAE DBR Check
              </span>
              <input
                type="number"
                step={5000}
                value={monthlyIncomeAED}
                onChange={(e) => setMonthlyIncomeAED(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#DFD4C0] px-3 py-2 text-xs font-mono-num font-bold text-[#1C2430]"
              />
            </label>
          </div>

          {/* Live Output Cards */}
          <div className="lg:col-span-5 rounded-2xl bg-[#FAF6EE] border border-[#E5D9C3] p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6828]">
                Est. Monthly Repayment
              </span>
              <span className="font-mono-num text-2xl font-bold text-[#1C2430]">
                {formatMoney(monthlyPaymentAED, currency)}/mo
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white border border-[#E8DFCE] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  Bank Loan ({effectiveLtv}%)
                </div>
                <div className="font-mono-num font-bold text-[#1C2430] mt-0.5">
                  {formatMoney(loanAED, currency)}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#E8DFCE] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  Buyer Down / Equity
                </div>
                <div className="font-mono-num font-bold text-[#1C2430] mt-0.5">
                  {formatMoney(downPaymentAED, currency)}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#E8DFCE] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  DLD 0.25% Mortgage Fee
                </div>
                <div className="font-mono-num font-bold text-[#8C6828] mt-0.5">
                  {formatMoney(dldMortgageFeeAED, currency)}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#E8DFCE] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  CBUAE DBR Check (≤50%)
                </div>
                <div
                  className={`font-mono-num font-bold mt-0.5 ${
                    dbrPct <= 50 ? 'text-[#0E7C66]' : 'text-rose-600'
                  }`}
                >
                  {dbrPct.toFixed(1)}% · {dbrPct <= 50 ? 'Eligible' : 'Over 50%'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
