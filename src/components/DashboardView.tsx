import React from 'react';
import {
  Building2,
  Calculator,
  FileText,
  Images,
  Layers,
  Map,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  ClipboardCheck,
  Briefcase,
  ArrowUpRight,
} from 'lucide-react';
import {
  CurrencyCode,
  SobhaUnit,
  formatCompactMoney,
  formatMoney,
} from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';

export type NavSection =
  | 'dashboard'
  | 'inventory'
  | 'masterplan'
  | 'floorplans'
  | 'gallery'
  | 'specs'
  | 'roi'
  | 'brokers';

interface DashboardViewProps {
  project: SobhaProjectProfile;
  units: SobhaUnit[];
  excelCount: number;
  selectedUnit: SobhaUnit;
  currency: CurrencyCode;
  onNavigate: (section: NavSection) => void;
  onSelectTowerFilter: (towerName: string) => void;
  onOpenProposal: (unit: SobhaUnit) => void;
  onOpenPaymentPlan: (unit: SobhaUnit) => void;
  onOpenReservation: (unit: SobhaUnit) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  project,
  units,
  excelCount,
  selectedUnit,
  currency,
  onNavigate,
  onSelectTowerFilter,
  onOpenProposal,
  onOpenPaymentPlan,
  onOpenReservation,
}) => {
  const available = units.filter((u) => u.status === 'Available');
  const onHold = units.filter((u) => u.status === 'Hold');
  const vastuCount = units.filter((u) => u.vastuCompliant).length;
  const totalPortfolioAED = units.reduce((acc, u) => acc + u.priceAED, 0);

  // Build top 6 towers/clusters dynamically from live Excel units for the active project
  const towerStats = React.useMemo(() => {
    const bucket: Record<string, { name: string; count: number; minAED: number; vastu: number }> = {};
    for (const u of units) {
      const cur = bucket[u.towerName] || { name: u.towerName, count: 0, minAED: u.priceAED, vastu: 0 };
      cur.count += 1;
      cur.minAED = Math.min(cur.minAED, u.priceAED);
      if (u.vastuCompliant) cur.vastu += 1;
      bucket[u.towerName] = cur;
    }
    return Object.values(bucket).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [units]);

  const quickActions = [
    {
      title: 'Live Inventory & Locks',
      desc: `${units.length} Sobha Central + ${excelCount.toLocaleString()} Excel units`,
      icon: Building2,
      accent: 'bg-[#0D1626] text-[#C5A059]',
      onClick: () => onNavigate('inventory'),
    },
    {
      title: '4-Page Unit Proposal',
      desc: `Branded PDF for ${selectedUnit.unitNo}`,
      icon: FileText,
      accent: 'bg-[#C5A059]/15 text-[#8B6F38]',
      onClick: () => onOpenProposal(selectedUnit),
    },
    {
      title: '60/40 Payment Plan',
      desc: 'Customize DP, Cash & Print Schedule',
      icon: Calculator,
      accent: 'bg-emerald-50 text-emerald-800',
      onClick: () => onOpenPaymentPlan(selectedUnit),
    },
    {
      title: 'Master Plan & 6-Tower Pin',
      desc: 'Site Plan, SZR Map & Tower Locator',
      icon: Map,
      accent: 'bg-sky-50 text-sky-900',
      onClick: () => onNavigate('masterplan'),
    },
    {
      title: 'Floor & Unit Plans',
      desc: 'Tower Plate + 6 Official 1BR/2BR Plans',
      icon: Layers,
      accent: 'bg-amber-50 text-amber-900',
      onClick: () => onNavigate('floorplans'),
    },
    {
      title: 'Dubai ROI & Yield Study',
      desc: 'Holiday Home vs. Annual EJARI Yield',
      icon: TrendingUp,
      accent: 'bg-indigo-50 text-indigo-900',
      onClick: () => onNavigate('roi'),
    },
    {
      title: 'Visual Gallery',
      desc: 'High-Res Renders, Mall & Interiors',
      icon: Images,
      accent: 'bg-rose-50 text-rose-900',
      onClick: () => onNavigate('gallery'),
    },
    {
      title: 'Finishing Specs (EN/AR)',
      desc: 'Sobha Backward-Integrated Standards',
      icon: ShieldCheck,
      accent: 'bg-stone-100 text-stone-800',
      onClick: () => onNavigate('specs'),
    },
    {
      title: 'EOI & Reservation Form',
      desc: 'Lock Unit, 4% DLD & Client Receipt',
      icon: ClipboardCheck,
      accent: 'bg-teal-50 text-teal-900',
      onClick: () => onOpenReservation(selectedUnit),
    },
    {
      title: 'RERA Brokers & Commission',
      desc: 'Dubai Agencies + 5% VAT Calculator',
      icon: Briefcase,
      accent: 'bg-slate-100 text-slate-900',
      onClick: () => onNavigate('brokers'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0D1626] text-white shadow-xl border border-[#C5A059]/25">
        <img
          src={project.heroImage}
          alt={project.name}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D1626] via-[#0D1626]/85 to-[#0D1626]/30" />

        <div className="relative p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#E5C98B] text-[11px] font-semibold tracking-[0.18em] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{project.badge}</span>
            </div>
            <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-white">
              {project.name} <span className="text-[#C5A059]">Sales Operating System</span>
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-xl">
              {project.description}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-md"
              >
                <span>Explore Live Inventory</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenProposal(selectedUnit)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/20 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Generate Proposal ({selectedUnit.unitNo})
              </button>
              <button
                type="button"
                onClick={() => onOpenPaymentPlan(selectedUnit)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/20 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                60/40 Payment Plan
              </button>
            </div>
          </div>

          {/* Active Unit Glass Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 min-w-[270px] max-w-sm">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-[#E5C98B] font-semibold">
              <span>Active Featured Unit</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px]">
                {selectedUnit.status}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <span className="font-mono-num text-xl font-bold text-white whitespace-nowrap">
                {selectedUnit.unitNo}
              </span>
              <span className="font-mono-num text-base font-bold text-[#E5C98B] whitespace-nowrap">
                {formatMoney(selectedUnit.priceAED, currency)}
              </span>
            </div>
            <div className="mt-1 text-xs text-slate-300">
              {selectedUnit.towerName} · {selectedUnit.unitType} · {selectedUnit.areaSqft.toLocaleString()} sq. ft.
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
              <span>Plan: <strong className="text-white">60/40 (Dec 2029)</strong></span>
              <span>DLD: <strong className="text-white">4%</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 sm:p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Available Now</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0E7C66]">{available.length}</span>
            <span className="text-xs text-slate-500">of {units.length} units</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Includes SC-R-130 Mall Retail</div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 sm:p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Locks (Hold)</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-amber-600">{onHold.length}</span>
            <span className="text-xs text-slate-500">24h atomic hold</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Zero double-booking protection</div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 sm:p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Vastu Compliant</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0D1626]">{vastuCount.toLocaleString()}</span>
            <span className="text-xs text-slate-500">{Math.round((vastuCount / Math.max(1, units.length)) * 100)}% N / E / NE</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Orientation-screened · 1-click filter</div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 sm:p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Portfolio Value</div>
          <div className="mt-1.5 font-mono-num text-2xl sm:text-3xl font-bold text-[#8B6F38]">
            {formatCompactMoney(totalPortfolioAED, currency)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">+{excelCount.toLocaleString()} live Sobha UAE units</div>
        </div>
      </div>

      {/* Quick Launch Command Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif-luxury text-2xl font-semibold text-[#0D1626]">
            Sales Command Suite
          </h2>
          <span className="text-xs text-slate-500 font-medium">All SOS modules · 100% Sobha Realty native</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.title}
                type="button"
                onClick={act.onClick}
                className="group text-left rounded-2xl bg-white hover:bg-[#FDFCF9] border border-[#E6E2D8] hover:border-[#C5A059] p-4 transition-all shadow-2xs hover:shadow-md cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${act.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0D1626] group-hover:text-[#8B6F38] transition-colors">
                    {act.title}
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-0.5 leading-snug">{act.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Project Towers / Clusters Strip */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif-luxury text-2xl font-semibold text-[#0D1626]">
            Towers &amp; Clusters — {project.name}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="text-xs font-bold text-[#8B6F38] hover:underline cursor-pointer"
          >
            Browse All {units.length.toLocaleString()} Live Units →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {towerStats.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                onSelectTowerFilter(t.name);
                onNavigate('inventory');
              }}
              className="text-left rounded-2xl bg-white border border-[#E6E2D8] hover:border-[#C5A059] p-4 transition-all shadow-2xs hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-mono-num font-bold uppercase tracking-widest text-[#8B6F38]">
                    {project.shortName} · Live Excel
                  </span>
                  <h3 className="font-serif-luxury text-xl font-bold text-[#0D1626] leading-tight">
                    {t.name}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#0E7C66] border border-emerald-200 text-[11px] font-bold whitespace-nowrap">
                  {t.count} Units
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>From <strong className="font-mono-num text-[#0D1626]">{formatMoney(t.minAED, currency)}</strong></span>
                <span className="font-semibold text-[#0E7C66]">{t.vastu} Vastu Compliant</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
