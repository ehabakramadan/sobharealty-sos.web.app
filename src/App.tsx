import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Map,
  Layers,
  Images,
  ShieldCheck,
  TrendingUp,
  Briefcase,
  FileText,
  Calculator,
  Globe2,
  Presentation,
  FileSignature,
  Sun,
  Moon,
} from 'lucide-react';
import { CurrencyCode, FX_RATES, SobhaUnit } from './data/sobhaData';
import {
  ALL_EXCEL_UNITS,
  INITIAL_PROJECT_UNITS,
  ProjectId,
  SOBHA_PROJECTS,
} from './data/projectsRegistry';
import { DashboardView, NavSection } from './components/DashboardView';
import { PortfolioOverview } from './components/PortfolioOverview';
import { PitchDeckView } from './components/PitchDeckView';
import { InventoryView } from './components/InventoryView';
import { MasterPlanView } from './components/MasterPlanView';
import {
  FinishingSpecsView,
  FloorPlansView,
  GalleryView,
} from './components/ShowcaseViews';
import { PaymentPlanModal } from './components/PaymentPlanModal';
import { ProposalModal } from './components/ProposalModal';
import {
  BrokersView,
  ReservationModal,
  RoiCalculatorView,
} from './components/RoiAndBrokersViews';
import { SobhaContractsView } from './components/SobhaContractsView';

type ExtendedNav = NavSection | 'portfolio' | 'contracts' | 'pitch';

const NAV_ITEMS: Array<{ id: ExtendedNav; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Command', icon: LayoutDashboard },
  { id: 'portfolio', label: 'All Dubai Projects (10)', icon: Globe2 },
  { id: 'inventory', label: 'Live Inventory', icon: Building2 },
  { id: 'masterplan', label: 'Master Plan', icon: Map },
  { id: 'floorplans', label: 'Floor & Unit Plans', icon: Layers },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'specs', label: 'Finishing Specs', icon: ShieldCheck },
  { id: 'roi', label: 'ROI & Yield', icon: TrendingUp },
  { id: 'contracts', label: 'Contracts & EOI', icon: FileSignature },
  { id: 'brokers', label: 'Brokers', icon: Briefcase },
  { id: 'pitch', label: 'Pitch Deck & Offer', icon: Presentation },
];

export default function App() {
  const [activeProjectId, setActiveProjectId] = useState<ProjectId>('sobha-central');
  const [section, setSection] = useState<ExtendedNav>('dashboard');
  const [currency, setCurrency] = useState<CurrencyCode>('AED');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sobha_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sobha_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const [projectUnitsMap, setProjectUnitsMap] = useState<Record<ProjectId, SobhaUnit[]>>(
    INITIAL_PROJECT_UNITS
  );
  const [selectedUnitByProject, setSelectedUnitByProject] = useState<Record<string, SobhaUnit>>(
    Object.fromEntries(SOBHA_PROJECTS.map((p) => [p.id, INITIAL_PROJECT_UNITS[p.id][0]]))
  );
  const [towerFilter, setTowerFilter] = useState<string>('ALL');

  const [proposalUnit, setProposalUnit] = useState<SobhaUnit | null>(null);
  const [paymentPlanUnit, setPaymentPlanUnit] = useState<SobhaUnit | null>(null);
  const [reservationUnit, setReservationUnit] = useState<SobhaUnit | null>(null);

  const activeProject = SOBHA_PROJECTS.find((p) => p.id === activeProjectId) || SOBHA_PROJECTS[0];
  const activeUnits = projectUnitsMap[activeProjectId];
  const selectedUnit = selectedUnitByProject[activeProjectId] || activeUnits[0];

  const handleSelectUnit = (u: SobhaUnit) => {
    setSelectedUnitByProject((prev) => ({ ...prev, [activeProjectId]: u }));
  };

  const handleToggleHold = (unitNo: string) => {
    setProjectUnitsMap((prev) => ({
      ...prev,
      [activeProjectId]: prev[activeProjectId].map((u) => {
        if (u.unitNo !== unitNo || u.status === 'Sold') return u;
        if (u.status === 'Hold') {
          return { ...u, status: 'Available', heldBy: undefined, heldAt: undefined };
        }
        return {
          ...u,
          status: 'Hold',
          heldBy: 'Sales Director (Executive Lock)',
          heldAt: 'Just now · 24h Atomic Lock',
        };
      }),
    }));
  };

  const handleConfirmHold = (unitNo: string) => {
    setProjectUnitsMap((prev) => ({
      ...prev,
      [activeProjectId]: prev[activeProjectId].map((u) =>
        u.unitNo === unitNo
          ? { ...u, status: 'Hold', heldBy: 'EOI Reserved · Sales Director', heldAt: 'Just now · 24h Lock' }
          : u
      ),
    }));
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDark ? 'bg-[#0A1120] text-slate-100' : 'bg-[#F8F6F1] text-[#1C2430]'
      }`}
    >
      {/* Champagne Marble (Light) / Obsidian & Gold (Dark) Header */}
      <header
        className={`no-print sticky top-0 z-40 border-b shadow-sm transition-colors duration-200 ${
          isDark
            ? 'bg-[#0D1626] text-white border-[#C5A059]/30'
            : 'bg-white/95 backdrop-blur-md text-[#1C2430] border-[#E8DFCE]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
            {/* Brand + Multi-Project Switcher */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setSection('dashboard')}
                className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-serif-luxury text-xl font-bold shadow-xs ${
                    isDark
                      ? 'bg-gradient-to-br from-[#C5A059] to-[#8B6F38] text-[#0D1626]'
                      : 'bg-gradient-to-br from-[#D4B06A] to-[#A8813A] text-white'
                  }`}
                >
                  S
                </div>
                <div>
                  <div
                    className={`font-serif-luxury text-xl font-bold tracking-[0.14em] leading-none ${
                      isDark ? 'text-white' : 'text-[#1C2430]'
                    }`}
                  >
                    SOBHA <span className={isDark ? 'text-[#C5A059]' : 'text-[#B58E47]'}>REALTY</span>
                  </div>
                  <div
                    className={`text-[10px] uppercase tracking-[0.2em] mt-0.5 ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Multi-Project SOS Platform
                  </div>
                </div>
              </button>

              {/* Active Project Switcher Dropdown (All 10 Dubai + 2 UAQ Projects) */}
              <div className="flex items-center gap-2">
                <select
                  aria-label="Select Sobha Project"
                  value={activeProjectId}
                  onChange={(e) => {
                    setActiveProjectId(e.target.value as ProjectId);
                    setTowerFilter('ALL');
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none ${
                    isDark
                      ? 'bg-[#16233B] border-[#C5A059]/45 text-[#E5C98B] focus:border-[#C5A059]'
                      : 'bg-[#F8F6F1] border-[#DFD4C0] text-[#1C2430] focus:border-[#B58E47]'
                  }`}
                >
                  <optgroup label="Dubai Projects (10 Developments · 3,629 Units)">
                    {SOBHA_PROJECTS.filter((p) => p.emirate === 'Dubai').map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className={isDark ? 'bg-[#0D1626] text-white' : 'bg-white text-[#1C2430]'}
                      >
                        {p.name} ({projectUnitsMap[p.id].length.toLocaleString()} units)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Umm Al Quwain Projects (2 Developments · 1,809 Units)">
                    {SOBHA_PROJECTS.filter((p) => p.emirate === 'Umm Al Quwain').map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className={isDark ? 'bg-[#0D1626] text-white' : 'bg-white text-[#1C2430]'}
                      >
                        {p.name} ({projectUnitsMap[p.id].length.toLocaleString()} units)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentPlanUnit(selectedUnit)}
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-white/8 hover:bg-white/15 border-white/15 text-slate-100'
                    : 'bg-[#F8F6F1] hover:bg-[#EFE8DA] border-[#E8DFCE] text-[#1C2430]'
                }`}
              >
                <Calculator className={`w-3.5 h-3.5 ${isDark ? 'text-[#C5A059]' : 'text-[#B58E47]'}`} />
                <span>60/40 Plan</span>
              </button>
              <button
                type="button"
                onClick={() => setProposalUnit(selectedUnit)}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626]'
                    : 'bg-[#B58E47] hover:bg-[#9E7A38] text-white shadow-xs'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Proposal · {selectedUnit.unitNo}</span>
              </button>

              <div
                className={`inline-flex p-0.5 rounded-lg border ${
                  isDark ? 'bg-white/10 border-white/15' : 'bg-[#F1ECE1] border-[#E5D9C3]'
                }`}
              >
                {(Object.keys(FX_RATES) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-bold cursor-pointer transition-colors ${
                      currency === code
                        ? isDark
                          ? 'bg-[#C5A059] text-[#0D1626]'
                          : 'bg-[#B58E47] text-white shadow-2xs'
                        : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-[#1C2430]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                title={isDark ? 'Switch to Champagne Marble (Light Mode)' : 'Switch to Obsidian & Gold (Dark Mode)'}
                className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/18 border-white/15 text-[#E5C98B]'
                    : 'bg-[#F8F6F1] hover:bg-[#EFE8DA] border-[#E8DFCE] text-[#8C6828]'
                }`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <nav
            className={`flex items-center gap-1 overflow-x-auto pb-2.5 pt-1 scrollbar-thin ${
              isDark ? 'border-t border-white/8' : 'border-t border-[#EFE8DA]'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                    active
                      ? isDark
                        ? 'bg-[#C5A059]/20 text-[#E5C98B] border border-[#C5A059]/45'
                        : 'bg-[#F5ECDC] text-[#8C6828] border border-[#E0CFAF]'
                      : isDark
                      ? 'text-slate-300 hover:text-white hover:bg-white/8 border border-transparent'
                      : 'text-slate-600 hover:text-[#1C2430] hover:bg-[#F8F6F1] border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {section === 'dashboard' && (
          <DashboardView
            project={activeProject}
            units={activeUnits}
            excelCount={ALL_EXCEL_UNITS.length}
            selectedUnit={selectedUnit}
            currency={currency}
            isDark={isDark}
            onNavigate={setSection}
            onSelectTowerFilter={setTowerFilter}
            onOpenProposal={setProposalUnit}
            onOpenPaymentPlan={setPaymentPlanUnit}
            onOpenReservation={setReservationUnit}
          />
        )}

        {section === 'portfolio' && (
          <PortfolioOverview
            projectUnitsMap={projectUnitsMap}
            activeProjectId={activeProjectId}
            currency={currency}
            onSelectProject={(id) => {
              setActiveProjectId(id);
              setTowerFilter('ALL');
              setSection('dashboard');
            }}
          />
        )}

        {section === 'inventory' && (
          <InventoryView
            project={activeProject}
            units={activeUnits}
            currency={currency}
            initialTowerFilter={towerFilter}
            onToggleHold={handleToggleHold}
            onSelectUnit={handleSelectUnit}
            onOpenProposal={setProposalUnit}
            onOpenPaymentPlan={setPaymentPlanUnit}
            onOpenReservation={setReservationUnit}
            onOpenRoi={(u) => {
              handleSelectUnit(u);
              setSection('roi');
            }}
          />
        )}

        {section === 'masterplan' && (
          <MasterPlanView
            project={activeProject}
            units={activeUnits}
            currency={currency}
            onFilterTowerInInventory={(code) => {
              setTowerFilter(code);
              setSection('inventory');
            }}
          />
        )}

        {section === 'floorplans' && (
          <FloorPlansView
            project={activeProject}
            units={activeUnits}
            currency={currency}
            onOpenInventory={() => {
              setTowerFilter('ALL');
              setSection('inventory');
            }}
          />
        )}
        {section === 'gallery' && <GalleryView project={activeProject} />}
        {section === 'specs' && <FinishingSpecsView project={activeProject} />}
        {section === 'roi' && (
          <RoiCalculatorView project={activeProject} unit={selectedUnit} currency={currency} />
        )}
        {section === 'brokers' && <BrokersView unit={selectedUnit} currency={currency} />}
        {section === 'contracts' && (
          <SobhaContractsView
            project={activeProject}
            units={activeUnits}
            selectedUnit={selectedUnit}
            currency={currency}
            onSelectUnit={handleSelectUnit}
          />
        )}
        {section === 'pitch' && (
          <PitchDeckView
            currency={currency}
            onJumpToPortfolio={() => setSection('portfolio')}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#E6E2D8] bg-white py-4 px-6 text-center text-xs text-slate-500">
        <span className="font-semibold text-[#0D1626]">Sobha Realty · {activeProject.name}</span> · Multi-Project Sales Operating System · {activeProject.location} · www.sobharealty.com
      </footer>

      <PaymentPlanModal
        project={activeProject}
        unit={paymentPlanUnit}
        currency={currency}
        onClose={() => setPaymentPlanUnit(null)}
      />
      <ProposalModal
        project={activeProject}
        unit={proposalUnit}
        currency={currency}
        onClose={() => setProposalUnit(null)}
      />
      <ReservationModal
        unit={reservationUnit}
        currency={currency}
        onClose={() => setReservationUnit(null)}
        onConfirmHold={handleConfirmHold}
      />
    </div>
  );
}
