import React, { useMemo, useState } from 'react';
import {
  Download,
  Maximize2,
  Printer,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
  Layers,
  Compass,
} from 'lucide-react';
import {
  CurrencyCode,
  SOBHA_FINISHING_SPECS,
  SOBHA_FLOOR_PLANS,
  SOBHA_GALLERY,
  SobhaUnit,
  formatMoney,
} from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';
import { openFinishingSpecsPrintWindow } from '../utils/printDocument';

/* ===================== ARCHITECTURAL SCHEMATIC FOR NON-CENTRAL TYPOLOGIES ===================== */
const TypologyBlueprintSchematic: React.FC<{
  projectName: string;
  unitType: string;
  bedrooms: number;
  minArea: number;
  maxArea: number;
  towersLabel: string;
}> = ({ projectName, unitType, bedrooms, minArea, maxArea, towersLabel }) => {
  const isCommercial = bedrooms === 0;
  return (
    <div className="w-full h-[290px] rounded-xl bg-[#0D1626] border border-[#C5A059]/30 p-5 flex flex-col justify-between relative overflow-hidden">
      {/* Subtle architectural blueprint grid */}
      <svg className="absolute inset-0 w-full h-full opacity-15 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E5C98B" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bp-grid)" />
      </svg>

      <div className="relative flex items-center justify-between gap-2">
        <span className="px-2.5 py-1 rounded-md bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#E5C98B] text-[10px] font-mono-num font-bold uppercase tracking-widest">
          {projectName} · Typology Plate
        </span>
        <span className="text-[10px] font-mono-num text-slate-300 uppercase tracking-wider">
          {isCommercial ? 'Commercial / Retail' : `${bedrooms} Bedroom Residence`}
        </span>
      </div>

      {/* Clean Architectural Room Zoning Diagram */}
      <div className="relative my-2 grid grid-cols-12 gap-2 flex-1 items-stretch">
        <div className="col-span-7 rounded-lg border border-[#E5C98B]/45 bg-white/5 p-3 flex flex-col justify-between">
          <div className="text-[10px] font-mono-num uppercase tracking-wider text-[#E5C98B]">
            {isCommercial ? 'Main Showroom / Dining Floor' : 'Living, Dining & Open Kitchen'}
          </div>
          <div className="text-xs font-semibold text-white">
            {unitType}
          </div>
          <div className="text-[10px] text-slate-300">
            Floor-to-ceiling Low-E Glazing · Balcony / Terrace
          </div>
        </div>
        <div className="col-span-5 flex flex-col gap-2">
          <div className="flex-1 rounded-lg border border-white/20 bg-white/5 p-2.5 flex flex-col justify-between">
            <div className="text-[9.5px] font-mono-num uppercase tracking-wider text-slate-300">
              {isCommercial ? 'Back-of-House / Prep' : 'Master Suite Zone'}
            </div>
            <div className="text-[11px] font-semibold text-white">
              {isCommercial ? 'MEP & Service Core' : `${bedrooms} En-Suite / Bath`}
            </div>
          </div>
          <div className="flex-1 rounded-lg border border-white/20 bg-white/5 p-2.5 flex flex-col justify-between">
            <div className="text-[9.5px] font-mono-num uppercase tracking-wider text-slate-300">
              Saleable GFA Range
            </div>
            <div className="text-[11px] font-mono-num font-bold text-[#E5C98B]">
              {Math.round(minArea).toLocaleString()}–{Math.round(maxArea).toLocaleString()} sq. ft.
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-between text-[10.5px] text-slate-300 pt-2 border-t border-white/10">
        <span className="truncate max-w-[65%]">Clusters: <strong className="text-white">{towersLabel}</strong></span>
        <span className="text-[#E5C98B] font-mono-num whitespace-nowrap">CAD PDF Sync Ready</span>
      </div>
    </div>
  );
};

/* ===================== FLOOR & UNIT PLANS VIEW ===================== */
export const FloorPlansView: React.FC<{
  project: SobhaProjectProfile;
  units: SobhaUnit[];
  currency: CurrencyCode;
  onOpenInventory: () => void;
}> = ({ project, units, currency, onOpenInventory }) => {
  const [filter, setFilter] = useState<'ALL' | 'Plate' | '1BR' | '2BR'>('ALL');
  const [dynamicBedFilter, setDynamicBedFilter] = useState<string>('ALL');
  const [zoomImg, setZoomImg] = useState<{ src: string; title: string; pdf: string } | null>(null);

  // Dynamically build project-specific typologies from live Excel units for non-Sobha-Central projects
  const dynamicTypologies = useMemo(() => {
    const map: Record<
      string,
      {
        unitType: string;
        bedrooms: number;
        total: number;
        available: number;
        vastuCount: number;
        minArea: number;
        maxArea: number;
        minPriceAED: number;
        towers: Set<string>;
      }
    > = {};

    for (const u of units) {
      const key = u.unitType || `${u.bedrooms} BR`;
      if (!map[key]) {
        map[key] = {
          unitType: key,
          bedrooms: u.bedrooms,
          total: 0,
          available: 0,
          vastuCount: 0,
          minArea: u.areaSqft,
          maxArea: u.areaSqft,
          minPriceAED: u.priceAED,
          towers: new Set<string>(),
        };
      }
      map[key].total += 1;
      if (u.status === 'Available') map[key].available += 1;
      if (u.vastuCompliant) map[key].vastuCount += 1;
      if (u.areaSqft > 0 && u.areaSqft < map[key].minArea) map[key].minArea = u.areaSqft;
      if (u.areaSqft > map[key].maxArea) map[key].maxArea = u.areaSqft;
      if (u.priceAED > 0 && u.priceAED < map[key].minPriceAED) map[key].minPriceAED = u.priceAED;
      if (u.towerName) map[key].towers.add(u.towerName);
    }

    return Object.values(map).sort((a, b) => a.bedrooms - b.bedrooms || a.minPriceAED - b.minPriceAED);
  }, [units]);

  const dynamicBedOptions = useMemo(() => {
    const set = new Set<number>(dynamicTypologies.map((t) => t.bedrooms));
    return Array.from(set).sort((a, b) => a - b);
  }, [dynamicTypologies]);

  // NON-SOBHA-CENTRAL PROJECTS: Real Extracted SharePoint Architectural Floor Plan Plates (with fallback typology matrix only if absent from SharePoint)
  if (project.id !== 'sobha-central') {
    const realPlates = project.realFloorPlans || [];

    if (realPlates.length > 0) {
      return (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
                {project.emirate} · {project.locationShort} · Official SharePoint Plates
              </div>
              <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
                {project.name} — Official Floor Plans &amp; Unit Layouts
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {realPlates.length} verified architectural plates extracted directly from {project.name} official Sobha Realty factbooks.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start">
              {project.brochurePdf && (
                <a
                  href={project.brochurePdf}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Full Brochure / Plans PDF</span>
                </a>
              )}
              <button
                type="button"
                onClick={onOpenInventory}
                className="px-3.5 py-2 rounded-xl bg-[#0D1626] text-[#E5C98B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Live Units ({units.length.toLocaleString()})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {realPlates.map((plate) => (
              <div
                key={plate.id}
                className="rounded-2xl bg-white border border-[#E6E2D8] hover:border-[#C5A059] overflow-hidden shadow-2xs flex flex-col justify-between transition-colors"
              >
                <div className="p-4 border-b border-[#F0EDE5] flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10.5px] font-mono-num font-bold uppercase tracking-widest text-[#8B6F38]">
                      {project.shortName} · {plate.pageLabel}
                    </span>
                    <h2 className="font-serif-luxury text-lg font-bold text-[#0D1626] mt-0.5">
                      {plate.title}
                    </h2>
                  </div>
                  <a
                    href={plate.pdf}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] border border-[#E6E2D8] text-xs font-bold text-[#0D1626] shrink-0"
                  >
                    PDF
                  </a>
                </div>
                <div
                  onClick={() => setZoomImg({ src: plate.src, title: `${project.name} — ${plate.title}`, pdf: plate.pdf })}
                  className="relative bg-[#FCFBF8] p-3 cursor-zoom-in group"
                >
                  <img
                    src={plate.src}
                    alt={plate.title}
                    className="w-full h-[380px] object-contain mx-auto rounded-lg"
                  />
                  <div className="absolute top-5 right-5 px-2.5 py-1.5 rounded-lg bg-[#0D1626]/85 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                    <Maximize2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Zoom Plate</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {zoomImg && (
            <div
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setZoomImg(null)}
            >
              <div
                className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-3.5 bg-[#0D1626] text-white flex items-center justify-between">
                  <span className="font-serif-luxury text-xl font-semibold">{zoomImg.title}</span>
                  <div className="flex items-center gap-2">
                    <a
                      href={zoomImg.pdf}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#C5A059] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => setZoomImg(null)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="overflow-auto p-4 bg-[#F7F6F2] flex-1 flex items-center justify-center">
                  <img src={zoomImg.src} alt={zoomImg.title} className="max-h-[78vh] w-auto object-contain" />
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    const visibleDynamic = dynamicTypologies.filter(
      (t) => dynamicBedFilter === 'ALL' || String(t.bedrooms) === dynamicBedFilter
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
              {project.emirate} · {project.locationShort}
            </div>
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
              {project.name} — Unit Typologies &amp; Floor Plans
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Live architectural typology matrix for {project.name} ({dynamicTypologies.length} configurations across {units.length.toLocaleString()} Excel units).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs overflow-x-auto">
              <button
                type="button"
                onClick={() => setDynamicBedFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  dynamicBedFilter === 'ALL' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600 hover:text-[#0D1626]'
                }`}
              >
                All Types ({dynamicTypologies.length})
              </button>
              {dynamicBedOptions.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setDynamicBedFilter(String(b))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    dynamicBedFilter === String(b) ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600 hover:text-[#0D1626]'
                  }`}
                >
                  {b === 0 ? 'Retail / F&B' : `${b} BR`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleDynamic.map((typ) => {
            const towerList = Array.from(typ.towers);
            const towersLabel =
              towerList.length <= 2
                ? towerList.join(', ')
                : `${towerList.slice(0, 2).join(', ')} +${towerList.length - 2} more`;

            return (
              <div
                key={typ.unitType}
                className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs flex flex-col justify-between hover:border-[#C5A059] transition-colors"
              >
                <div className="p-4 sm:p-5 border-b border-[#F0EDE5] flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10.5px] font-mono-num font-bold uppercase tracking-widest text-[#8B6F38]">
                      {project.shortName} · {typ.available} Available / {typ.total} Total
                    </span>
                    <h2 className="font-serif-luxury text-xl font-bold text-[#0D1626] mt-0.5">
                      {typ.unitType}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Handover: {project.handover} · {project.paymentPlanLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] border border-[#E6E2D8] font-mono-num text-xs font-bold text-[#0D1626] whitespace-nowrap">
                      {Math.round(typ.minArea).toLocaleString()}–{Math.round(typ.maxArea).toLocaleString()} sq. ft.
                    </div>
                    <div className="text-[11px] font-mono-num text-[#8B6F38] font-semibold mt-1 whitespace-nowrap">
                      From {formatMoney(typ.minPriceAED, currency)}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#FCFBF8]">
                  <TypologyBlueprintSchematic
                    projectName={project.name}
                    unitType={typ.unitType}
                    bedrooms={typ.bedrooms}
                    minArea={typ.minArea}
                    maxArea={typ.maxArea}
                    towersLabel={towersLabel}
                  />
                </div>

                <div className="p-4 bg-white border-t border-[#F0EDE5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[#C5A059]" />
                      <strong>{towerList.length}</strong> {towerList.length === 1 ? 'Tower' : 'Towers'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Compass className="w-3.5 h-3.5" />
                      {typ.vastuCount} Vastu-Aligned
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenInventory}
                    className="px-3 py-1.5 rounded-lg bg-[#0D1626] hover:bg-[#1a2844] text-[#E5C98B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Explore Units</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // SOBHA CENTRAL: Official 7 CAD Plates & 1BR/2BR Residence Floor Plans
  const visible = SOBHA_FLOOR_PLANS.filter((p) => filter === 'ALL' || p.category === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626]">
            Sobha Central — Floor Plans &amp; Unit Layouts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Official Sobha Central architectural plates and 1-Bedroom / 2-Bedroom residence layouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs">
            {[
              { id: 'ALL', label: `All Plans (${SOBHA_FLOOR_PLANS.length})` },
              { id: 'Plate', label: 'Tower Floor Plate' },
              { id: '1BR', label: '1-Bedroom (A, B, C, E)' },
              { id: '2BR', label: '2-Bedroom Suites (A, C)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id as 'ALL' | 'Plate' | '1BR' | '2BR')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  filter === t.id
                    ? 'bg-[#0D1626] text-[#E5C98B]'
                    : 'text-slate-600 hover:text-[#0D1626]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <a
            href="/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Full Brochure PDF</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visible.map((plan) => (
          <div
            key={plan.id}
            className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs flex flex-col justify-between hover:border-[#C5A059] transition-colors"
          >
            <div className="p-4 sm:p-5 border-b border-[#F0EDE5] flex items-start justify-between gap-3">
              <div>
                <span className="text-[10.5px] font-mono-num font-bold uppercase tracking-widest text-[#8B6F38]">
                  {plan.code}
                </span>
                <h2 className="font-serif-luxury text-xl font-bold text-[#0D1626] mt-0.5">
                  {plan.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">{plan.subtitle}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] border border-[#E6E2D8] font-mono-num text-xs font-bold text-[#0D1626] whitespace-nowrap">
                  {plan.areaRange}
                </div>
                <div className="text-[11px] font-mono-num text-[#8B6F38] font-semibold mt-1 whitespace-nowrap">
                  From {formatMoney(plan.startingAED, currency)}
                </div>
              </div>
            </div>

            <div
              onClick={() => setZoomImg({ src: plan.imageSrc, title: plan.title, pdf: plan.pdfHref })}
              className="relative bg-[#FCFBF8] p-3 cursor-zoom-in group"
            >
              <img
                src={plan.imageSrc}
                alt={plan.title}
                className="w-full h-[380px] object-contain mx-auto rounded-lg"
              />
              <div className="absolute top-5 right-5 px-2.5 py-1.5 rounded-lg bg-[#0D1626]/85 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Zoom Plan</span>
              </div>
            </div>

            <div className="p-4 bg-[#FCFBF8] border-t border-[#F0EDE5] grid grid-cols-2 gap-2">
              {plan.rooms.map((r) => (
                <div key={r.name} className="text-xs bg-white rounded-lg px-3 py-2 border border-[#EFECE4]">
                  <div className="font-semibold text-[#0D1626]">{r.name}</div>
                  <div className="font-mono-num text-[11px] text-slate-500">{r.dimensions}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {zoomImg && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomImg(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#0D1626] text-white flex items-center justify-between">
              <span className="font-serif-luxury text-xl font-semibold">{zoomImg.title}</span>
              <div className="flex items-center gap-2">
                <a
                  href={zoomImg.pdf}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#C5A059] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </a>
                <button
                  type="button"
                  onClick={() => setZoomImg(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="overflow-auto p-4 bg-[#F7F6F2] flex-1 flex items-center justify-center">
              <img src={zoomImg.src} alt={zoomImg.title} className="max-h-[78vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ===================== VISUAL GALLERY VIEW ===================== */
export const GalleryView: React.FC<{ project: SobhaProjectProfile }> = ({ project }) => {
  const [cat, setCat] = useState<'ALL' | 'Towers & Mall' | 'Interiors' | 'Maps & Masterplan'>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const projectGallery = useMemo(() => {
    if (project.id === 'sobha-central') return SOBHA_GALLERY;

    // Strictly project-exclusive, landscape-only renders & maps (ZERO images recycled from Sobha Central!)
    return (project.realGallery || []).map((g, i) => ({
      id: `${project.id}-real-${i}`,
      title: `${project.name} — ${g.title}`,
      caption: `${project.location} · Verified ${project.name} Asset`,
      src: g.src,
      category: (g.category === 'Maps & Masterplan' ? 'Maps & Masterplan' : 'Towers & Mall') as
        | 'Towers & Mall'
        | 'Interiors'
        | 'Maps & Masterplan',
    }));
  }, [project]);

  const visible = projectGallery.filter((g) => cat === 'ALL' || g.category === cat);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
            {project.emirate} · {project.locationShort}
          </div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
            {project.name} — Visual Gallery
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {project.id === 'sobha-central'
              ? 'High-resolution 3D architectural renders, interiors, promenade views, and masterplan visuals.'
              : `Master architectural perspective for ${project.name} paired with Sobha Realty’s verified interior craftsmanship standards.`}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs self-start">
          {(['ALL', 'Towers & Mall', 'Interiors', 'Maps & Masterplan'] as const)
            .filter((c) => c === 'ALL' || projectGallery.some((g) => g.category === c))
            .map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  cat === c
                    ? 'bg-[#0D1626] text-[#E5C98B]'
                    : 'text-slate-600 hover:text-[#0D1626]'
                }`}
              >
                {c === 'ALL' ? `All Visuals (${projectGallery.length})` : c}
              </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => setLightboxIdx(idx)}
            className="group rounded-2xl bg-white border border-[#E6E2D8] hover:border-[#C5A059] overflow-hidden shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col"
          >
            <div className="relative aspect-[16/10] bg-[#0D1626] overflow-hidden">
              <img
                src={item.src}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0D1626]/80 backdrop-blur-xs text-[#E5C98B] text-[10.5px] font-bold uppercase tracking-wider">
                {item.category}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-serif-luxury text-lg font-bold text-[#0D1626] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.caption}</p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#8B6F38]">
                <span>Inspect Fullscreen</span>
                <Maximize2 className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {lightboxIdx !== null && visible[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#0D1626] rounded-2xl overflow-hidden border border-[#C5A059]/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10 text-white">
              <div>
                <div className="font-serif-luxury text-xl font-semibold">{visible[lightboxIdx].title}</div>
                <div className="text-xs text-slate-400">{visible[lightboxIdx].caption}</div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={visible[lightboxIdx].src}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#C5A059] text-[#0D1626] text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative bg-black flex items-center justify-center">
              <img
                src={visible[lightboxIdx].src}
                alt={visible[lightboxIdx].title}
                className="max-h-[75vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)}
                className="absolute left-3 p-2 rounded-full bg-white/15 hover:bg-white/30 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
                className="absolute right-3 p-2 rounded-full bg-white/15 hover:bg-white/30 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ===================== FINISHING SPECIFICATIONS VIEW ===================== */
export const FinishingSpecsView: React.FC<{ project: SobhaProjectProfile }> = ({ project }) => {
  const [tier, setTier] = useState<'residences' | 'skysuites'>('residences');
  const spec = SOBHA_FINISHING_SPECS[tier];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
            {project.name} · {project.locationShort}
          </div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626] mt-0.5">
            {project.name} — Finishing Specifications (Bilingual EN / AR)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Sobha Realty backward-integrated engineering and interior craftsmanship schedule for {project.name} ({project.location}).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E2D8] shadow-2xs">
            <button
              type="button"
              onClick={() => setTier('residences')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tier === 'residences' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
              }`}
            >
              Signature Residences
            </button>
            <button
              type="button"
              onClick={() => setTier('skysuites')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tier === 'skysuites' ? 'bg-[#0D1626] text-[#E5C98B]' : 'text-slate-600'
              }`}
            >
              Sky Suites &amp; Mansions
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              openFinishingSpecsPrintWindow({
                projectName: project.name,
                location: project.location,
                labelEn: `${project.name} — ${spec.labelEn}`,
                labelAr: spec.labelAr,
                badge: `${project.location} · ${spec.badge}`,
                sections: spec.sections,
              })
            }
            className="px-3.5 py-2 rounded-xl bg-[#0D1626] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>A4 Print Preview / PDF</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
        <div className="px-5 py-4 bg-[#0D1626] text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#C5A059]" />
            <div>
              <div className="text-sm font-bold">{project.name} — {spec.labelEn}</div>
              <div className="text-[11px] text-[#E5C98B]">{project.location} · {spec.badge}</div>
            </div>
          </div>
          <div dir="rtl" className="text-sm font-bold text-slate-200">{spec.labelAr}</div>
        </div>

        <div className="p-5 space-y-4">
          {spec.sections.map((sec) => (
            <div key={sec.number} className="rounded-xl border border-[#E6E2D8] overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F7F6F2] border-b border-[#E6E2D8] flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm font-bold text-[#0D1626]">
                  {sec.number}. {sec.titleEn}
                </span>
                <span dir="rtl" className="text-xs sm:text-sm font-bold text-[#0D1626]">
                  {sec.number}. {sec.titleAr}
                </span>
              </div>
              <div className="divide-y divide-[#F0EDE5]">
                {sec.items.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#F0EDE5]">
                    <div className="px-4 py-3 text-xs text-slate-700 leading-relaxed flex gap-2">
                      <span className="text-[#C5A059] font-bold">◆</span>
                      <span>{it.en}</span>
                    </div>
                    <div dir="rtl" className="px-4 py-3 text-xs text-slate-800 leading-relaxed flex gap-2 text-right">
                      <span className="text-[#C5A059] font-bold">◆</span>
                      <span>{it.ar}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
