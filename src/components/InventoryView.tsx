import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  Lock,
  Unlock,
  FileText,
  Calculator,
  ClipboardCheck,
  TrendingUp,
  Building2,
  Database,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { CurrencyCode, SobhaUnit, UnitStatus, formatMoney, getVastuScorecard } from '../data/sobhaData';
import { ALL_EXCEL_UNITS, ExcelRawUnit, SobhaProjectProfile } from '../data/projectsRegistry';

interface InventoryViewProps {
  project: SobhaProjectProfile;
  units: SobhaUnit[];
  currency: CurrencyCode;
  initialTowerFilter: string;
  onToggleHold: (unitNo: string) => void;
  onSelectUnit: (unit: SobhaUnit) => void;
  onOpenProposal: (unit: SobhaUnit) => void;
  onOpenPaymentPlan: (unit: SobhaUnit) => void;
  onOpenReservation: (unit: SobhaUnit) => void;
  onOpenRoi: (unit: SobhaUnit) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  project,
  units,
  currency,
  initialTowerFilter,
  onToggleHold,
  onSelectUnit,
  onOpenProposal,
  onOpenPaymentPlan,
  onOpenReservation,
  onOpenRoi,
}) => {
  const [sourceTab, setSourceTab] = useState<'active' | 'portfolio'>('active');
  const [search, setSearch] = useState('');
  const [towerFilter, setTowerFilter] = useState<string>(initialTowerFilter || 'ALL');
  const [bedFilter, setBedFilter] = useState<'ALL' | '1' | '2' | '3' | '0'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UnitStatus>('ALL');
  const [vastuOnly, setVastuOnly] = useState(false);
  const [vastuModalUnit, setVastuModalUnit] = useState<SobhaUnit | null>(null);
  const [pageSize, setPageSize] = useState(60);

  useEffect(() => {
    setTowerFilter(initialTowerFilter || 'ALL');
    setPageSize(60);
  }, [project.id, initialTowerFilter]);

  const activeTowers = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const u of units) {
      counts[u.towerName] = (counts[u.towerName] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [units]);

  const filteredActive = useMemo(() => {
    const q = search.trim().toLowerCase();
    return units.filter((u) => {
      if (towerFilter !== 'ALL' && u.towerName !== towerFilter && u.towerCode !== towerFilter) return false;
      if (bedFilter !== 'ALL') {
        if (bedFilter === '3' && u.bedrooms < 3) return false;
        if (bedFilter !== '3' && String(u.bedrooms) !== bedFilter) return false;
      }
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (vastuOnly && !u.vastuCompliant) return false;
      if (q) {
        const hay = `${u.unitNo} ${u.towerName} ${u.unitType} ${u.view} ${u.floor}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [units, search, towerFilter, bedFilter, statusFilter, vastuOnly]);

  // All 13 UAE Projects tab
  const excelProjects = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of ALL_EXCEL_UNITS) {
      counts[r.project] = (counts[r.project] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, []);
  const [selectedExcelProject, setSelectedExcelProject] = useState<string>('ALL');
  const [excelSearch, setExcelSearch] = useState('');
  const [excelPageSize, setExcelPageSize] = useState(50);

  const filteredExcel = useMemo(() => {
    const q = excelSearch.trim().toLowerCase();
    return ALL_EXCEL_UNITS.filter((r) => {
      if (selectedExcelProject !== 'ALL' && r.project !== selectedExcelProject) return false;
      if (q) {
        const hay = `${r.unitNo} ${r.project} ${r.tower} ${r.unitType} ${r.view}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedExcelProject, excelSearch]);

  const toSobhaUnit = (r: ExcelRawUnit): SobhaUnit => {
    const beds = /3/i.test(r.unitType) ? 3 : /2/i.test(r.unitType) ? 2 : /retail/i.test(r.unitType) ? 0 : 1;
    return {
      unitNo: r.unitNo,
      towerCode: 'SRN',
      towerName: `${r.project} · ${r.tower}`,
      block: r.tower,
      unitType: r.unitType,
      bedrooms: beds,
      bathrooms: Math.max(1, beds + 1),
      floor: r.floor ? `Level ${r.floor}` : '—',
      areaSqft: r.areaSqft || 850,
      balconySqft: 90,
      view: r.view || 'Community & Skyline',
      priceAED: r.priceAED,
      status: 'Available',
      paymentPlan: '60/40 Construction-Linked',
      handover: 'December 2029',
      floorPlanImg: beds >= 2 ? '/assets/sobha/fp_2br_type_c.jpg' : '/assets/sobha/fp_1br_type_a.jpg',
      isFromExcel: true,
      vastuCompliant: true,
      vastuOrientation: 'North-East / East Orientation',
    };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626]">
            {project.name} — Live Inventory &amp; Atomic Locks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real live units from your Sobha Daily Availability Report with 1-click Vastu orientation screening, 24h locks, and A4 proposals.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs self-start">
          <button
            type="button"
            onClick={() => setSourceTab('active')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              sourceTab === 'active'
                ? 'bg-[#0D1626] text-[#E5C98B] shadow-2xs'
                : 'text-slate-600 hover:text-[#0D1626]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>{project.shortName} ({units.length.toLocaleString()})</span>
          </button>
          <button
            type="button"
            onClick={() => setSourceTab('portfolio')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              sourceTab === 'portfolio'
                ? 'bg-[#0D1626] text-[#E5C98B] shadow-2xs'
                : 'text-slate-600 hover:text-[#0D1626]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>All 13 Sobha UAE Projects ({ALL_EXCEL_UNITS.length.toLocaleString()})</span>
          </button>
        </div>
      </div>

      {sourceTab === 'active' ? (
        <div className="rounded-2xl bg-white border border-[#E6E2D8] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EFECE4] space-y-3 bg-[#FCFBF8]">
            <div className="flex flex-col lg:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${units.length.toLocaleString()} live ${project.shortName} units by code, tower, floor, or view...`}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#DED9CD] text-sm focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              {/* Vastu Shastra Compliance Toggle */}
              <button
                type="button"
                onClick={() => setVastuOnly((v) => !v)}
                title="Filters North / East / North-East sunrise-oriented units (estimated from view & stack; confirm door/kitchen quadrant on final architectural schedule)"
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap border ${
                  vastuOnly
                    ? 'bg-[#0E7C66] text-white border-[#0E7C66] shadow-2xs'
                    : 'bg-white text-[#0E7C66] border-[#0E7C66]/40 hover:bg-emerald-50'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{vastuOnly ? '✓ Vastu Compliant Only' : 'Vastu Compliant Filter'}</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'Available', 'Hold'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#0D1626] text-white'
                        : 'bg-white border border-[#DED9CD] text-slate-600'
                    }`}
                  >
                    {st === 'ALL' ? 'All Status' : st}
                  </button>
                ))}
                {[
                  { id: 'ALL', label: 'All BR' },
                  { id: '1', label: '1 BR' },
                  { id: '2', label: '2 BR' },
                  { id: '3', label: '3+ BR' },
                  { id: '0', label: 'Retail' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBedFilter(b.id as 'ALL' | '1' | '2' | '3' | '0')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      bedFilter === b.id
                        ? 'bg-[#C5A059] text-[#0D1626]'
                        : 'bg-white border border-[#DED9CD] text-slate-600'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Tower Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setTowerFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  towerFilter === 'ALL'
                    ? 'bg-[#0D1626] text-[#E5C98B]'
                    : 'bg-white border border-[#DED9CD] text-slate-600'
                }`}
              >
                All Towers ({filteredActive.length.toLocaleString()})
              </button>
              {activeTowers.map(([tName, cnt]) => (
                <button
                  key={tName}
                  type="button"
                  onClick={() => setTowerFilter(tName)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    towerFilter === tName
                      ? 'bg-[#0D1626] text-[#E5C98B]'
                      : 'bg-white border border-[#DED9CD] text-slate-600 hover:border-[#0D1626]'
                  }`}
                >
                  {tName} ({cnt})
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F6F2] text-[11px] uppercase tracking-wider text-slate-500 border-b border-[#E6E2D8] whitespace-nowrap">
                  <th className="py-3 px-4 font-bold">Unit</th>
                  <th className="py-3 px-3 font-bold">Tower</th>
                  <th className="py-3 px-3 font-bold">Type &amp; View</th>
                  <th className="py-3 px-3 font-bold">Vastu (N/E/NE)</th>
                  <th className="py-3 px-3 font-bold">Floor</th>
                  <th className="py-3 px-3 font-bold text-right">Area (sq. ft.)</th>
                  <th className="py-3 px-3 font-bold text-right">Price ({currency})</th>
                  <th className="py-3 px-3 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5] text-sm">
                {filteredActive.slice(0, pageSize).map((u) => (
                  <tr key={u.unitNo} className="hover:bg-[#FCFBF8] transition-colors">
                    <td className="py-2.5 px-4 font-mono-num font-bold text-[#0D1626] whitespace-nowrap">
                      {u.unitNo}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#0D1626] whitespace-nowrap">
                      {u.towerName}
                    </td>
                    <td className="py-2.5 px-3 max-w-[220px]">
                      <div className="font-medium text-[#0D1626]">{u.unitType}</div>
                      <div className="text-[11px] text-slate-500 truncate" title={u.view}>{u.view}</div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setVastuModalUnit(u)}
                        title="Click to inspect full 5-Point Vastu Shastra Scorecard"
                        className="cursor-pointer"
                      >
                        {u.vastuCompliant ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#0E7C66] border border-emerald-200 text-[10.5px] font-bold">
                            <Compass className="w-3 h-3" /> Vastu 94/100
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-[10.5px] font-semibold">
                            68/100 · Inspect
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{u.floor}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 whitespace-nowrap">
                      {u.areaSqft.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#0D1626] whitespace-nowrap">
                      {formatMoney(u.priceAED, currency)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {u.status === 'Available' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#0E7C66] border border-emerald-200 text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                          <Lock className="w-3 h-3" /> Hold
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleHold(u.unitNo)}
                          title={u.status === 'Hold' ? 'Release Hold' : 'Lock Unit (24h)'}
                          className={`p-1.5 rounded-lg border cursor-pointer ${
                            u.status === 'Hold'
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-white border-[#DED9CD] text-slate-700 hover:border-[#0D1626]'
                          }`}
                        >
                          {u.status === 'Hold' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectUnit(u);
                            onOpenPaymentPlan(u);
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white border border-[#DED9CD] hover:border-[#0D1626] text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Calculator className="w-3 h-3 text-[#8B6F38]" /> Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectUnit(u);
                            onOpenProposal(u);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0D1626] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3 text-[#C5A059]" /> Proposal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectUnit(u);
                            onOpenRoi(u);
                          }}
                          title="ROI Study"
                          className="p-1.5 rounded-lg bg-white border border-[#DED9CD] text-slate-700 cursor-pointer"
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectUnit(u);
                            onOpenReservation(u);
                          }}
                          title="EOI Reservation"
                          className="p-1.5 rounded-lg bg-white border border-[#DED9CD] text-slate-700 cursor-pointer"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredActive.length > pageSize && (
            <div className="p-4 text-center border-t border-[#EFECE4] flex items-center justify-center gap-3">
              <span className="text-xs text-slate-500">
                Showing {pageSize} of {filteredActive.length.toLocaleString()} live units
              </span>
              <button
                type="button"
                onClick={() => setPageSize((s) => s + 100)}
                className="px-4 py-2 rounded-xl bg-[#0D1626] text-[#E5C98B] text-xs font-bold cursor-pointer"
              >
                Load 100 More Units
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E6E2D8] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EFECE4] space-y-3 bg-[#FCFBF8]">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={excelSearch}
                  onChange={(e) => setExcelSearch(e.target.value)}
                  placeholder="Search across all 5,438 live Sobha UAE units..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#DED9CD] text-sm"
                />
              </div>
              <div className="text-xs text-slate-500 flex items-center font-medium">
                {filteredExcel.length.toLocaleString()} matching live units
              </div>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedExcelProject('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  selectedExcelProject === 'ALL' ? 'bg-[#0D1626] text-[#E5C98B]' : 'bg-white border border-[#DED9CD] text-slate-600'
                }`}
              >
                All Projects ({ALL_EXCEL_UNITS.length.toLocaleString()})
              </button>
              {excelProjects.map(([proj, cnt]) => (
                <button
                  key={proj}
                  type="button"
                  onClick={() => setSelectedExcelProject(proj)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    selectedExcelProject === proj ? 'bg-[#0D1626] text-[#E5C98B]' : 'bg-white border border-[#DED9CD] text-slate-600'
                  }`}
                >
                  {proj} ({cnt})
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F6F2] text-[11px] uppercase tracking-wider text-slate-500 border-b border-[#E6E2D8] whitespace-nowrap">
                  <th className="py-3 px-4 font-bold">Unit No</th>
                  <th className="py-3 px-3 font-bold">Project &amp; Tower</th>
                  <th className="py-3 px-3 font-bold">Config &amp; View</th>
                  <th className="py-3 px-3 font-bold text-right">Area (sq. ft.)</th>
                  <th className="py-3 px-3 font-bold text-right">Price ({currency})</th>
                  <th className="py-3 px-4 font-bold text-right">Instant Pitch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5] text-sm">
                {filteredExcel.slice(0, excelPageSize).map((r, i) => (
                  <tr key={`${r.unitNo}-${i}`} className="hover:bg-[#FCFBF8]">
                    <td className="py-2.5 px-4 font-mono-num font-bold text-[#0D1626] whitespace-nowrap">{r.unitNo}</td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#0D1626]">{r.project}</div>
                      <div className="text-[11px] text-slate-500">{r.tower}</div>
                    </td>
                    <td className="py-2.5 px-3 max-w-[240px]">
                      <div className="font-medium text-[#0D1626]">{r.unitType}</div>
                      <div className="text-[11px] text-slate-500 truncate">{r.view}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">{r.areaSqft ? r.areaSqft.toLocaleString() : '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#0D1626] whitespace-nowrap">{formatMoney(r.priceAED, currency)}</td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button type="button" onClick={() => onOpenPaymentPlan(toSobhaUnit(r))} className="px-2.5 py-1 rounded-lg bg-white border border-[#DED9CD] text-xs font-bold cursor-pointer">Plan</button>
                        <button type="button" onClick={() => onOpenProposal(toSobhaUnit(r))} className="px-2.5 py-1 rounded-lg bg-[#0D1626] text-white text-xs font-bold cursor-pointer">Proposal</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredExcel.length > excelPageSize && (
            <div className="p-4 text-center border-t border-[#EFECE4]">
              <button type="button" onClick={() => setExcelPageSize((s) => s + 100)} className="px-4 py-2 rounded-xl bg-[#F7F6F2] text-[#0D1626] text-xs font-bold cursor-pointer">
                Load 100 More Units
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5-Point Vastu Shastra Scorecard Modal */}
      {vastuModalUnit && (() => {
        const sc = getVastuScorecard(vastuModalUnit);
        return (
          <div
            className="fixed inset-0 z-50 bg-[#0D1626]/75 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setVastuModalUnit(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#C5A059]/40"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 bg-[#0D1626] text-white flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] uppercase tracking-widest text-[#E5C98B] font-bold">
                    5-Point Vastu Shastra Assessment · {vastuModalUnit.unitNo}
                  </div>
                  <div className="font-serif-luxury text-2xl font-semibold mt-0.5">
                    {sc.grade} ({sc.score}/100)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVastuModalUnit(null)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-slate-600">{sc.summary}</p>
                <div className="divide-y divide-[#F0EDE5] rounded-xl border border-[#E6E2D8] overflow-hidden">
                  {sc.parameters.map((p) => (
                    <div key={p.key} className="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-[#0D1626]">{p.label}</div>
                        <div className="text-slate-500 text-[11px]">Ideal Vastu: {p.ideal}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-[#0D1626]">{p.unitPlacement}</div>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'Optimal'
                              ? 'bg-emerald-50 text-[#0E7C66]'
                              : p.status === 'Aligned'
                              ? 'bg-[#FDF9EE] text-[#8B6F38]'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-slate-500 bg-[#FCFBF8] p-3 rounded-xl border border-[#EAE5DA]">
                  Note: Screened from tower stack &amp; Excel view orientation. In live production, SOS binds directly to Sobha Realty’s certified architectural Vastu compass schedule per floor plate.
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
