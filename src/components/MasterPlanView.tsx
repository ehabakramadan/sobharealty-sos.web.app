import React, { useMemo, useState } from 'react';
import { MapPin, ArrowUpRight, Download, Building2, Compass, Layers } from 'lucide-react';
import { CurrencyCode, SOBHA_TOWERS, SobhaTower, SobhaUnit, formatMoney } from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';

interface MasterPlanViewProps {
  project: SobhaProjectProfile;
  units: SobhaUnit[];
  currency: CurrencyCode;
  onFilterTowerInInventory: (towerCodeOrName: string) => void;
}

export const MasterPlanView: React.FC<MasterPlanViewProps> = ({
  project,
  units,
  currency,
  onFilterTowerInInventory,
}) => {
  const [tab, setTab] = useState<'szr' | 'site'>('site');
  const [activeTower, setActiveTower] = useState<SobhaTower>(SOBHA_TOWERS[0]);
  const [selectedDynamicBuilding, setSelectedDynamicBuilding] = useState<string | null>(null);

  const activeTowerAvail = units.filter(
    (u) => u.towerCode === activeTower.code && u.status === 'Available'
  ).length;

  // Dynamically group towers / buildings for any non-Sobha-Central project
  const dynamicBuildings = useMemo(() => {
    const map: Record<
      string,
      {
        name: string;
        total: number;
        available: number;
        minPriceAED: number;
        minArea: number;
        maxArea: number;
        types: Set<string>;
      }
    > = {};

    for (const u of units) {
      const key = u.towerName || project.name;
      if (!map[key]) {
        map[key] = {
          name: key,
          total: 0,
          available: 0,
          minPriceAED: u.priceAED,
          minArea: u.areaSqft,
          maxArea: u.areaSqft,
          types: new Set<string>(),
        };
      }
      map[key].total += 1;
      if (u.status === 'Available') map[key].available += 1;
      if (u.priceAED > 0 && u.priceAED < map[key].minPriceAED) map[key].minPriceAED = u.priceAED;
      if (u.areaSqft > 0 && u.areaSqft < map[key].minArea) map[key].minArea = u.areaSqft;
      if (u.areaSqft > map[key].maxArea) map[key].maxArea = u.areaSqft;
      if (u.unitType) map[key].types.add(u.unitType);
    }

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [units, project.name]);

  const activeDynamicBuilding = useMemo(() => {
    if (!dynamicBuildings.length) return null;
    return (
      dynamicBuildings.find((b) => b.name === selectedDynamicBuilding) || dynamicBuildings[0]
    );
  }, [dynamicBuildings, selectedDynamicBuilding]);

  // NON-SOBHA-CENTRAL PROJECTS: Real Extracted SharePoint Master Plan + Location Map + Live Building Explorer
  if (!project.hasInteractiveSitePlan) {
    const primaryMapSrc = project.masterPlanImage || project.heroImage;
    const secondaryMapSrc = project.connectivityMap;
    const displaySrc = tab === 'szr' && secondaryMapSrc ? secondaryMapSrc : primaryMapSrc;

    return (
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
              {project.emirate} · {project.locationShort}
            </div>
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
              {project.name} — Official Master Plan &amp; Building Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Official Sobha Realty SharePoint masterplan &amp; {dynamicBuildings.length} active towers/clusters mapped directly from live inventory.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start">
            <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs">
              <button
                type="button"
                onClick={() => setTab('site')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  tab === 'site' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
                }`}
              >
                Master Plan
              </button>
              <button
                type="button"
                onClick={() => setTab('szr')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  tab === 'szr' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
                }`}
              >
                Location Map
              </button>
            </div>
            {project.brochurePdf && (
              <a
                href={project.brochurePdf}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Official Factbook PDF
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Official Extracted Master Plan / Location Map Visual & Community Narrative */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
              <div className="relative bg-[#FCFBF8] overflow-hidden">
                <img
                  src={displaySrc}
                  alt={`${project.name} ${tab === 'szr' ? 'Location Map' : 'Official Master Plan'}`}
                  className="w-full h-auto max-h-[540px] object-contain mx-auto block"
                />
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FCFBF8] border-t border-[#EFECE4]">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#8B6F38]">
                    Destination &amp; Connectivity
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {project.destinationSummary}
                  </p>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#8B6F38]">
                    Master Community Highlights
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {project.masterDevSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Building / Cluster Selector from Live Excel */}
          <div className="lg:col-span-5 space-y-4">
            {activeDynamicBuilding && (
              <div className="rounded-2xl bg-[#0D1626] text-white p-5 border border-[#C5A059]/35 shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-num uppercase tracking-widest text-[#E5C98B] font-bold">
                    {project.shortName} · Selected Cluster
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold whitespace-nowrap">
                    {activeDynamicBuilding.available} Available
                  </span>
                </div>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold mt-1">
                  {activeDynamicBuilding.name}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/8 p-2.5 border border-white/10">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Starting Price</div>
                    <div className="font-mono-num font-bold text-[#E5C98B] mt-0.5">
                      {formatMoney(activeDynamicBuilding.minPriceAED, currency)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/8 p-2.5 border border-white/10">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Area Range</div>
                    <div className="font-mono-num font-bold text-white mt-0.5">
                      {Math.round(activeDynamicBuilding.minArea).toLocaleString()}–{Math.round(activeDynamicBuilding.maxArea).toLocaleString()} sq. ft.
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span>Payment Plan: <strong className="text-white">{project.paymentPlanLabel}</strong></span>
                  <span>Handover: <strong className="text-white">{project.handover}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => onFilterTowerInInventory(activeDynamicBuilding.name)}
                  className="mt-4 w-full py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] font-bold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>View {activeDynamicBuilding.name} Live Inventory</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {project.name} Towers &amp; Clusters ({dynamicBuildings.length})
                </span>
                <span className="text-[10.5px] text-slate-400 flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#C5A059]" /> Live Excel Sync
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
                {dynamicBuildings.map((b) => {
                  const isActive = activeDynamicBuilding?.name === b.name;
                  return (
                    <button
                      key={b.name}
                      type="button"
                      onClick={() => setSelectedDynamicBuilding(b.name)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0D1626] text-white border-[#0D1626]'
                          : 'bg-[#FCFBF8] text-[#0D1626] border-[#E6E2D8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Building2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#C5A059]' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold truncate">{b.name}</span>
                      </div>
                      <div className={`text-[10.5px] mt-1 flex items-center justify-between ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                        <span>{b.available} avail / {b.total}</span>
                        <span className="font-mono-num">{formatMoney(b.minPriceAED, currency)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SOBHA CENTRAL: Full Interactive 6-Tower Pin Master Site Plan + SZR Connectivity Map
  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626]">
            Master Plan &amp; Sheikh Zayed Road Connectivity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Clean, full-bleed Sobha Central maps with interactive 6-Tower Pin selector — zero mismatched legends.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs self-start">
          {[
            { id: 'site', label: 'Master Site Plan & 6-Tower Pin' },
            { id: 'szr', label: 'SZR Connectivity Map' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'szr' | 'site')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#0D1626] text-[#E5C98B] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0D1626]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'site' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Site Plan with Accurate 6-Tower SVG Pins */}
          <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
            <div className="relative bg-[#F7F6F2]">
              <img
                src="/assets/sobha/site_plan.jpg"
                alt="Sobha Central Master Site Plan"
                className="w-full h-auto block"
              />
              <svg
                viewBox="0 0 1190 1253"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
              >
                {SOBHA_TOWERS.map((t) => {
                  const isActive = t.code === activeTower.code;
                  return (
                    <g
                      key={t.code}
                      onClick={() => setActiveTower(t)}
                      style={{ cursor: 'pointer' }}
                    >
                      {isActive && (
                        <circle
                          cx={t.pinX}
                          cy={t.pinY}
                          r={56}
                          fill="rgba(197, 160, 89, 0.28)"
                          stroke="#C5A059"
                          strokeWidth={4}
                          strokeDasharray="10 6"
                        />
                      )}
                      <circle
                        cx={t.pinX}
                        cy={t.pinY}
                        r={isActive ? 26 : 19}
                        fill={isActive ? '#0D1626' : 'rgba(13, 22, 38, 0.82)'}
                        stroke={isActive ? '#C5A059' : '#FFFFFF'}
                        strokeWidth={isActive ? 4 : 2.5}
                      />
                      <text
                        x={t.pinX}
                        y={t.pinY + 5}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={isActive ? '14' : '11'}
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {t.code}
                      </text>
                      {isActive && (
                        <g>
                          <rect
                            x={t.pinX - 102}
                            y={t.pinY - 94}
                            width="204"
                            height="34"
                            rx="17"
                            fill="#0D1626"
                            stroke="#C5A059"
                            strokeWidth={2.5}
                          />
                          <text
                            x={t.pinX}
                            y={t.pinY - 72}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="14.5"
                            fontWeight="700"
                            fontFamily="sans-serif"
                          >
                            {t.name} · {t.block}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 6-Tower Interactive Selector Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-[#0D1626] text-white p-5 border border-[#C5A059]/30 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono-num uppercase tracking-widest text-[#E5C98B] font-bold">
                  {activeTower.block} · {activeTower.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                  {activeTowerAvail} Available
                </span>
              </div>
              <h2 className="font-serif-luxury text-3xl font-semibold mt-1">{activeTower.name}</h2>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{activeTower.tagline}</p>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                <span>{activeTower.floors}</span>
                <span>Handover: <strong className="text-white">{activeTower.handover}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => onFilterTowerInInventory(activeTower.code)}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] font-bold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View {activeTower.name} Available Units</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E2D8] p-4 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                Select Tower Pin on Site Plan
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SOBHA_TOWERS.map((t) => (
                  <button
                    key={t.code}
                    type="button"
                    onClick={() => setActiveTower(t)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeTower.code === t.code
                        ? 'bg-[#0D1626] text-white border-[#0D1626]'
                        : 'bg-[#FCFBF8] text-[#0D1626] border-[#E6E2D8] hover:border-[#C5A059]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <MapPin className={`w-3.5 h-3.5 ${activeTower.code === t.code ? 'text-[#C5A059]' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold">{t.name}</span>
                    </div>
                    <div className={`text-[10.5px] mt-0.5 ${activeTower.code === t.code ? 'text-slate-300' : 'text-slate-500'}`}>
                      {t.block} · {t.code}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'szr' && (
        <div className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-2 bg-[#FCFBF8]">
            <div>
              <div className="text-sm font-bold text-[#0D1626]">Sheikh Zayed Road &amp; Jebel Ali Metro Connectivity</div>
              <div className="text-xs text-slate-500">Direct dedicated SZR fly-out bridge · 10 mins Dubai Marina · 15 mins Palm Jumeirah · 20 mins Downtown Dubai</div>
            </div>
            <a
              href="/assets/sobha/location_map.jpg"
              download="Sobha_Central_SZR_Connectivity.jpg"
              className="px-3 py-1.5 rounded-lg bg-[#0D1626] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#C5A059]" /> Download Map
            </a>
          </div>
          <div className="p-4 bg-white">
            <img
              src="/assets/sobha/location_map.jpg"
              alt="Sheikh Zayed Road Connectivity Map"
              className="w-full max-w-4xl mx-auto h-auto rounded-xl border border-[#EFECE4]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
