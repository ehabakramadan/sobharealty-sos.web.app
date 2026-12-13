import React, { useState } from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import {
  CurrencyCode,
  SobhaUnit,
  buildSobhaPaymentSchedule,
  formatMoney,
} from '../data/sobhaData';
import { SOBHA_PROJECTS, SobhaProjectProfile } from '../data/projectsRegistry';
import { openPaymentPlanPrintWindow } from '../utils/printDocument';

interface PaymentPlanModalProps {
  project?: SobhaProjectProfile;
  unit: SobhaUnit | null;
  currency: CurrencyCode;
  onClose: () => void;
}

export const SobhaLetterheadHeader: React.FC<{ docTitle: string; unitNo?: string }> = ({
  docTitle,
  unitNo,
}) => (
  <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-[#C5A059]">
    <div className="flex items-center gap-4">
      <img
        src="/assets/sobha/sobha-realty-logo.svg"
        alt="Sobha Realty · Sobha Central"
        className="h-11 w-auto"
      />
    </div>
    <div className="flex items-center gap-4">
      <div className="text-right pr-4 border-r border-[#C5A059]/60">
        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
          {docTitle}
        </div>
        {unitNo && (
          <div className="font-mono-num text-sm font-bold text-[#0D1626] whitespace-nowrap mt-0.5">
            Unit {unitNo}
          </div>
        )}
      </div>
      <div className="text-right space-y-0.5">
        <div className="text-[11px] font-semibold text-[#0D1626] tracking-wide whitespace-nowrap">
          Sheikh Zayed Road, Dubai, UAE
        </div>
        <div className="text-[11px] font-medium text-[#8B6F38] tracking-wide whitespace-nowrap">
          sales@sobharealty.com
        </div>
      </div>
    </div>
  </div>
);

export const SobhaLetterheadFooter: React.FC<{ meta: string; pageLabel?: string }> = ({
  meta,
  pageLabel = 'Page 1 of 1',
}) => (
  <div className="mt-6 pt-3 border-t border-[#0D1626]/20">
    <div className="flex items-center gap-3">
      <div className="h-[2px] flex-1 bg-gradient-to-r from-[#0D1626] via-[#C5A059] to-[#C5A059]/40" />
      <span className="font-serif-luxury text-sm font-bold tracking-wider text-[#0D1626]">
        www.sobharealty.com
      </span>
    </div>
    <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-slate-500">
      <span>{meta}</span>
      <span className="font-mono-num font-semibold text-[#0D1626]">{pageLabel}</span>
    </div>
  </div>
);

export const PaymentPlanModal: React.FC<PaymentPlanModalProps> = ({
  project = SOBHA_PROJECTS[0],
  unit,
  currency,
  onClose,
}) => {
  const [mode, setMode] = useState<'60/40' | 'cash'>('60/40');
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [discountPct, setDiscountPct] = useState<number>(0);

  if (!unit) return null;

  const { finalPriceAED, discountAED, dldFeeAED, milestones } = buildSobhaPaymentSchedule(
    unit.priceAED,
    {
      mode,
      downPaymentPct,
      discountPct: mode === 'cash' && discountPct === 0 ? 5 : discountPct,
    }
  );

  const activeDiscount = mode === 'cash' && discountPct === 0 ? 5 : discountPct;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1626]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F6F2] rounded-2xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-[#C5A059]/30"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Action Bar */}
        <div className="no-print px-5 py-3.5 bg-[#0D1626] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif-luxury text-xl font-semibold">
              Payment Plan Customizer
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#C5A059]/20 text-[#E5C98B] font-mono-num text-xs font-bold whitespace-nowrap">
              {unit.unitNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                openPaymentPlanPrintWindow({
                  project,
                  unit,
                  currency,
                  mode,
                  discountPct: activeDiscount,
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

        {/* Interactive Controls */}
        <div className="no-print px-5 py-3 bg-white border-b border-[#E6E2D8] flex flex-wrap items-center gap-4 text-xs">
          <div className="inline-flex p-0.5 rounded-lg bg-[#F7F6F2] border border-[#E6E2D8]">
            <button
              type="button"
              onClick={() => {
                setMode('60/40');
                setDiscountPct(0);
              }}
              className={`px-3 py-1.5 rounded-md font-bold cursor-pointer ${
                mode === '60/40' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
              }`}
            >
              60/40 Construction-Linked
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('cash');
                setDiscountPct(5);
              }}
              className={`px-3 py-1.5 rounded-md font-bold cursor-pointer ${
                mode === 'cash' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
              }`}
            >
              Full Cash Offer
            </button>
          </div>

          {mode === '60/40' && (
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <span>Booking DP %:</span>
              <select
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg border border-[#DED9CD] bg-white font-mono-num font-bold text-[#0D1626]"
              >
                {[10, 20, 25, 30, 40].map((v) => (
                  <option key={v} value={v}>
                    {v}%
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex items-center gap-2 font-semibold text-slate-700">
            <span>Special Discount %:</span>
            <input
              type="number"
              min={0}
              max={15}
              step={0.5}
              value={activeDiscount}
              onChange={(e) => setDiscountPct(Math.max(0, Math.min(15, Number(e.target.value))))}
              className="w-16 px-2 py-1 rounded-lg border border-[#DED9CD] bg-white font-mono-num font-bold text-[#0D1626]"
            />
          </label>
        </div>

        {/* Printable A4 Sheet */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8 shadow-xs">
            <SobhaLetterheadHeader docTitle="Official Payment Schedule" unitNo={unit.unitNo} />

            {/* Unit Summary Strip — Unit Number strictly nowrap */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Unit &amp; Tower
                </div>
                <div className="font-mono-num text-sm font-bold text-[#0D1626] whitespace-nowrap mt-0.5">
                  {unit.unitNo}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{unit.towerName} · {unit.floor}</div>
              </div>

              <div className="rounded-xl bg-[#0D1626] text-white p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#E5C98B]">
                  {activeDiscount > 0 ? `Net Price (-${activeDiscount}%)` : 'Purchase Price'}
                </div>
                <div className="font-mono-num text-sm font-bold whitespace-nowrap mt-0.5">
                  {formatMoney(finalPriceAED, currency)}
                </div>
                <div className="text-[11px] text-slate-300">
                  {unit.areaSqft.toLocaleString()} sq. ft. · {unit.unitType}
                </div>
              </div>

              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Payment Structure
                </div>
                <div className="text-sm font-bold text-[#0D1626] whitespace-nowrap mt-0.5">
                  {mode === 'cash' ? '100% Cash Offer' : '60/40 Construction'}
                </div>
                <div className="text-[11px] text-slate-500">Handover: {unit.handover}</div>
              </div>

              <div className="rounded-xl bg-[#FCFBF8] border border-[#EAE5DA] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  4% DLD Registration
                </div>
                <div className="font-mono-num text-sm font-bold text-[#8B6F38] whitespace-nowrap mt-0.5">
                  {formatMoney(dldFeeAED, currency)}
                </div>
                <div className="text-[11px] text-slate-500">Payable on Booking (Oqood)</div>
              </div>
            </div>

            {discountAED > 0 && (
              <div className="mt-3 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Approved <strong>{activeDiscount}% discount</strong> saves{' '}
                  <strong className="font-mono-num">{formatMoney(discountAED, currency)}</strong> off list price ({formatMoney(unit.priceAED, currency)}).
                </span>
              </div>
            )}

            {/* Schedule Table */}
            <div className="mt-5 overflow-x-auto rounded-xl border border-[#E6E2D8]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0D1626] text-white text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3.5 font-semibold">#</th>
                    <th className="py-2.5 px-3.5 font-semibold">Milestone Description</th>
                    <th className="py-2.5 px-3.5 font-semibold">Due Date</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right">% of Price</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right">Amount ({currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE5] text-xs sm:text-sm">
                  {milestones.map((m) => (
                    <tr
                      key={m.step}
                      className={m.isHandover ? 'bg-[#FDF9EE] font-semibold' : 'bg-white'}
                    >
                      <td className="py-2.5 px-3.5 font-mono-num text-slate-500">{m.step}</td>
                      <td className="py-2.5 px-3.5 text-[#0D1626] font-medium">{m.label}</td>
                      <td className="py-2.5 px-3.5 text-slate-700 whitespace-nowrap">{m.dueDate}</td>
                      <td className="py-2.5 px-3.5 text-right font-mono-num text-[#8B6F38] font-bold whitespace-nowrap">
                        {m.percent.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono-num font-bold text-[#0D1626] whitespace-nowrap">
                        {formatMoney(m.amountAED, currency)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#F7F6F2] font-bold border-t-2 border-[#0D1626]">
                    <td colSpan={3} className="py-3 px-3.5 text-[#0D1626]">
                      Total Net Purchase Price (Excl. 4% DLD Registration)
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono-num text-[#0D1626]">100.0%</td>
                    <td className="py-3 px-3.5 text-right font-mono-num text-[#0D1626] whitespace-nowrap">
                      {formatMoney(finalPriceAED, currency)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <SobhaLetterheadFooter
              meta={`Sobha Central · Sheikh Zayed Road, Dubai · Unit ${unit.unitNo} · ${unit.towerName}`}
              pageLabel="Page 1 of 1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
