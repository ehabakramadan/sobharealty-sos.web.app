import React, { useState } from 'react';
import { ArrowUpRight, Building2, Compass, Globe2 } from 'lucide-react';
import { CurrencyCode, SobhaUnit, formatCompactMoney, formatMoney } from '../data/sobhaData';
import { ProjectId, SOBHA_PROJECTS } from '../data/projectsRegistry';

interface PortfolioOverviewProps {
  projectUnitsMap: Record<ProjectId, SobhaUnit[]>;
  activeProjectId: ProjectId;
  currency: CurrencyCode;
  onSelectProject: (id: ProjectId) => void;
}

export const PortfolioOverview: React.FC<PortfolioOverviewProps> = ({
  projectUnitsMap,
  activeProjectId,
  currency,
  onSelectProject,
}) => {
  const [emirateFilter, setEmirateFilter] = useState<'ALL' | 'Dubai' | 'Umm Al Quwain'>('Dubai');

  const visibleProjects = SOBHA_PROJECTS.filter(
    (p) => emirateFilter === 'ALL' || p.emirate === emirateFilter
  );

  const totalUnits = visibleProjects.reduce((sum, p) => sum + projectUnitsMap[p.id].length, 0);
  const totalValueAED = visibleProjects.reduce(
    (sum, p) => sum + projectUnitsMap[p.id].reduce((s, u) => s + u.priceAED, 0),
    0
  );
  const totalVastu = visibleProjects.reduce(
    (sum, p) => sum + projectUnitsMap[p.id].filter((u) => u.vastuCompliant).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0D1626]">
            Sobha Realty — Executive Portfolio Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live multi-project availability synced from your Daily Availability Report across Dubai &amp; UAE.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs self-start">
          {[
            { id: 'Dubai', label: 'Dubai Only (10 Projects)' },
            { id: 'ALL', label: 'All UAE (12 Projects)' },
            { id: 'Umm Al Quwain', label: 'Umm Al Quwain (2)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEmirateFilter(t.id as 'ALL' | 'Dubai' | 'Umm Al Quwain')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                emirateFilter === t.id
                  ? 'bg-[#0D1626] text-[#E5C98B]'
                  : 'text-slate-600 hover:text-[#0D1626]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Portfolio KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0D1626] text-white p-5 border border-[#C5A059]/30">
          <div className="text-[11px] uppercase tracking-widest text-[#E5C98B] font-bold flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Live Available Units
          </div>
          <div className="font-mono-num text-3xl font-bold mt-1.5">{totalUnits.toLocaleString()}</div>
          <div className="text-xs text-slate-300 mt-1">Across {visibleProjects.length} active Sobha developments</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-5">
          <div className="text-[11px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-[#8B6F38]" /> Total Live Inventory Value
          </div>
          <div className="font-mono-num text-3xl font-bold text-[#8B6F38] mt-1.5">
            {formatCompactMoney(totalValueAED, currency)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Real-time multi-currency valuation ({currency})</div>
        </div>
        <div className="rounded-2xl bg-white border border-[#E6E2D8] p-5">
          <div className="text-[11px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#0E7C66]" /> Vastu-Screened Units (N/E/NE)
          </div>
          <div className="font-mono-num text-3xl font-bold text-[#0E7C66] mt-1.5">
            {totalVastu.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {Math.round((totalVastu / Math.max(1, totalUnits)) * 100)}% of selected portfolio
          </div>
        </div>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleProjects.map((proj) => {
          const pUnits = projectUnitsMap[proj.id];
          const minPrice = pUnits.length ? Math.min(...pUnits.map((u) => u.priceAED)) : 0;
          const totalProjAED = pUnits.reduce((s, u) => s + u.priceAED, 0);
          const isCurrent = proj.id === activeProjectId;

          return (
            <div
              key={proj.id}
              onClick={() => onSelectProject(proj.id)}
              className={`group rounded-2xl bg-white border overflow-hidden shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between ${
                isCurrent ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30' : 'border-[#E6E2D8] hover:border-[#C5A059]'
              }`}
            >
              <div>
                <div className="relative h-40 bg-[#0D1626] overflow-hidden">
                  <img
                    src={proj.heroImage}
                    alt={proj.name}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1626] via-[#0D1626]/30 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0D1626]/85 text-[#E5C98B] text-[10px] font-bold uppercase tracking-wider">
                      {proj.emirate}
                    </span>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#C5A059] text-[#0D1626] text-[10px] font-bold uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <h3 className="font-serif-luxury text-2xl font-bold leading-none">{proj.name}</h3>
                      <div className="text-[11px] text-slate-300 mt-1">{proj.locationShort}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xs font-mono-num text-xs font-bold">
                      {pUnits.length.toLocaleString()} units
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{proj.description}</p>
                </div>
              </div>

              <div className="px-4 py-3 bg-[#FCFBF8] border-t border-[#F0EDE5] flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">From </span>
                  <strong className="font-mono-num text-[#0D1626]">{formatMoney(minPrice, currency)}</strong>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="font-mono-num text-[#8B6F38] font-bold">{formatCompactMoney(totalProjAED, currency)}</span>
                </div>
                <span className="font-bold text-[#0D1626] group-hover:text-[#8B6F38] inline-flex items-center gap-0.5">
                  Open <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
