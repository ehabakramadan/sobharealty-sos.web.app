import excelPortfolioRaw from './sobhaPortfolioExcel.json';
import projectAssetsManifestRaw from './projectAssetsManifest.json';
import { SobhaUnit, UnitStatus } from './sobhaData';

export interface ProjectExtractedFloorPlan {
  id: string;
  title: string;
  pageLabel: string;
  src: string;
  pdf: string;
}

export interface ProjectExtractedGalleryItem {
  title: string;
  category: string;
  src: string;
}

interface ProjectAssetsManifestEntry {
  heroImage?: string;
  masterPlanImage?: string;
  locationMapImage?: string;
  brochurePdf?: string;
  floorPlans?: ProjectExtractedFloorPlan[];
  gallery?: ProjectExtractedGalleryItem[];
}

export const PROJECT_ASSETS_MANIFEST = projectAssetsManifestRaw as Record<
  string,
  ProjectAssetsManifestEntry
>;

export interface ExcelRawUnit {
  unitNo: string;
  project: string;
  tower: string;
  unitType: string;
  floor: string;
  areaSqft: number;
  priceAED: number;
  view: string;
  status: string;
}

export const ALL_EXCEL_UNITS = excelPortfolioRaw as ExcelRawUnit[];

export type ProjectId =
  | 'sobha-central'
  | 'sobha-hartland-2'
  | 'sobha-sanctuary'
  | 'sobha-solis'
  | 'sobha-one'
  | 'sobha-city'
  | 'sobha-seahaven'
  | 'sobha-orbis'
  | 'sobha-elwood'
  | 'the-s'
  | 'sobha-siniya-island'
  | 'downtown-uaq';

export interface SobhaProjectProfile {
  id: ProjectId;
  name: string;
  shortName: string;
  emirate: 'Dubai' | 'Umm Al Quwain';
  excelProjectNames: string[];
  location: string;
  locationShort: string;
  badge: string;
  description: string;
  destinationSummary: string;
  masterDevSummary: string;
  paymentPlanLabel: string;
  handover: string;
  heroImage: string;
  masterPlanImage?: string;
  connectivityMap: string;
  brochurePdf?: string;
  realFloorPlans?: ProjectExtractedFloorPlan[];
  realGallery?: ProjectExtractedGalleryItem[];
  hasInteractiveSitePlan: boolean;
  defaultGrossYieldPct: number;
  defaultServiceChargePerSqft: number;
}

export const SOBHA_PROJECTS: SobhaProjectProfile[] = (
  [
  {
    id: 'sobha-central',
    name: 'Sobha Central',
    shortName: 'Sobha Central',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Central', 'Sobha Central Mall'],
    location: 'Sheikh Zayed Road, Dubai, UAE',
    locationShort: 'Sheikh Zayed Road · Dubai',
    badge: 'Sheikh Zayed Road · 6 Interconnected Towers · Mall Central',
    description:
      'Six interconnected residential towers rising above an elevated urban park and 350,000+ sq. ft. Sobha Central Mall, directly adjacent to Jebel Ali Metro Station with dedicated SZR fly-out bridges.',
    destinationSummary:
      'Positioned directly on Dubai’s flagship Sheikh Zayed Road corridor adjacent to Jebel Ali Metro Station, Sobha Central features dedicated 2nd-floor fly-out ramps for seamless access to Dubai Marina (10 mins), Palm Jumeirah (15 mins), Downtown Dubai & DIFC (20 mins), and Al Maktoum International Airport.',
    masterDevSummary:
      'Six interconnected high-rise residential towers unified by a Level 11 elevated urban park, infinity lap pools, outdoor cinema, jogging track, and the 350,000+ sq. ft. Sobha Central Mall — delivered through Sobha Realty’s backward-integrated engineering standard.',
    paymentPlanLabel: '60/40 (Dec 2029)',
    handover: 'December 2029',
    heroImage: '/assets/sobha/sc_aerial_master.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: true,
    defaultGrossYieldPct: 7.8,
    defaultServiceChargePerSqft: 18,
  },
  {
    id: 'sobha-hartland-2',
    name: 'Sobha Hartland II',
    shortName: 'Hartland II',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Hartland -II'],
    location: 'Mohammed Bin Rashid City, Dubai, UAE',
    locationShort: 'MBR City · Dubai',
    badge: 'MBR City · 8 Million sq. ft. Waterfront & Lagoon Sanctuary',
    description:
      'An 8-million sq. ft. master-planned waterfront sanctuary in MBR City featuring crystal blue lagoons, Riverside Crescent & Skyscape towers, and ultra-luxury mansions 10 minutes from Downtown Dubai.',
    destinationSummary:
      'Set in Mohammed Bin Rashid City overlooking Ras Al Khor Wildlife Sanctuary, 10 minutes from Burj Khalifa & Downtown Dubai, 12 minutes from DXB International Airport, and 15 minutes from DIFC.',
    masterDevSummary:
      'Over 1 million sq. ft. of green parklands, two massive blue crystal lagoons with private beaches, Riverside Crescent, Skyscape Avenue/Altius/Aura towers, and Sobha Estates villas.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2028',
    heroImage: '/assets/sobha/hartland2_hero.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 7.5,
    defaultServiceChargePerSqft: 17,
  },
  {
    id: 'sobha-sanctuary',
    name: 'Sobha Sanctuary',
    shortName: 'Sanctuary',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Sanctuary'],
    location: 'Dubailand Corridor, Dubai, UAE',
    locationShort: 'Dubailand · Dubai',
    badge: 'Low-Density Villa & Townhouse Community · The Brooks, Greens & Grove',
    description:
      'A serene, nature-immersed residential enclave offering spacious 2BR to 5BR residences and family villas across The Brooks, The Greens, and The Grove phases.',
    destinationSummary:
      'Strategically connected along Dubai’s growth corridor with swift access to Downtown Dubai, Academic City, and Al Maktoum International Airport.',
    masterDevSummary:
      'Low-density botanical neighborhoods centered around shaded linear parks, wellness clubhouses, cycling trails, and family-first community amenities.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q2 2029',
    heroImage: '/assets/sobha/lobby_lounge.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 7.4,
    defaultServiceChargePerSqft: 14,
  },
  {
    id: 'sobha-solis',
    name: 'Sobha Solis',
    shortName: 'Sobha Solis',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Solis'],
    location: 'Motor City, Dubai, UAE',
    locationShort: 'Motor City · Dubai',
    badge: 'Motor City · Arsenal-Branded Fitness & Active Living Towers',
    description:
      'Four striking residential towers in Motor City featuring an exclusive Arsenal-branded fitness club, outdoor rock-climbing walls, jogging tracks, and Autodrome views.',
    destinationSummary:
      'Located in vibrant Motor City along Sheikh Mohammed Bin Zayed Road (E311) & Al Qudra Road — minutes from Dubai Autodrome, Mall of the Emirates, and Dubai Marina.',
    masterDevSummary:
      'Elevated podium gardens, lap pools, outdoor cinema, co-working lounges, and sunken leisure courts tailored for Dubai’s active professionals and investors.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2027',
    heroImage: '/assets/sobha/mall_promenade.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 8.1,
    defaultServiceChargePerSqft: 16,
  },
  {
    id: 'sobha-one',
    name: 'Sobha One',
    shortName: 'Sobha One',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha One'],
    location: 'Ras Al Khor / MBR City, Dubai, UAE',
    locationShort: 'MBR City · Golf & Creek',
    badge: '5 Interlinked Towers · 18-Hole Pitch & Putt Golf Course',
    description:
      'Five interlinked architectural towers rising from 30 to 65 storeys overlooking an 18-hole pitch-and-putt golf course, Dubai Creek Harbour, and the Burj Khalifa skyline.',
    destinationSummary:
      'Set on Ras Al Khor Road overlooking serene mangrove waters, 8 minutes from Burj Khalifa, Dubai Mall, and Dubai Creek Harbour.',
    masterDevSummary:
      'Sky gardens, themed courtyards, waterfront promenade, and The Element at Sobha One featuring panoramic 1BR to 4BR residences and duplexes.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2026',
    heroImage: '/assets/sobha/hero_cover.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 7.7,
    defaultServiceChargePerSqft: 18,
  },
  {
    id: 'sobha-city',
    name: 'Sobha City',
    shortName: 'Sobha City',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha City'],
    location: 'Sobha City Master Community, Dubai, UAE',
    locationShort: 'Sobha City · Dubai',
    badge: 'River Cove & The Orchard · Spacious 3BR & 4BR+Majlis Homes',
    description:
      'An expansive family residential destination featuring River Cove Residences and The Orchard — offering generous 3BR and 4BR+Majlis layouts with lush greenery.',
    destinationSummary:
      'Designed as an integrated urban sanctuary with direct highway connectivity to Dubai’s major business and leisure districts.',
    masterDevSummary:
      'Multi-tower and orchard-garden living with resort pools, clubhouses, children’s play arenas, and Sobha’s signature interior finishing quality.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2028',
    heroImage: '/assets/sobha/hartland2_hero.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 7.2,
    defaultServiceChargePerSqft: 16,
  },
  {
    id: 'sobha-seahaven',
    name: 'Sobha SeaHaven',
    shortName: 'SeaHaven',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha SeaHaven'],
    location: 'Dubai Harbour, Dubai, UAE',
    locationShort: 'Dubai Harbour · Marina',
    badge: 'Ultra-Luxury Waterfront · Palm Jumeirah & Ain Dubai Views',
    description:
      'Iconic nautically inspired seafront towers at Dubai Harbour offering unobstructed 270° views of Palm Jumeirah, Dubai Marina, Ain Dubai, and the Arabian Gulf.',
    destinationSummary:
      'Direct waterfront frontage at Dubai Harbour — the Middle East’s largest yacht marina — steps from luxury cruise terminals, Marina Walk, and Palm Jumeirah.',
    masterDevSummary:
      'Three sculptural towers with infinity-edge leisure pools overlooking the marina, private cinema, valet concierge, and yacht-grade marble & leather interiors.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2026',
    heroImage: '/assets/sobha/bedroom_szr.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 7.6,
    defaultServiceChargePerSqft: 22,
  },
  {
    id: 'sobha-orbis',
    name: 'Sobha Orbis',
    shortName: 'Sobha Orbis',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Orbis'],
    location: 'Motor City, Dubai, UAE',
    locationShort: 'Motor City · Dubai',
    badge: '7 Interconnected Towers · Resort Pool & Sky Gardens',
    description:
      'Seven interconnected architectural towers in Motor City crafted around a resort-style pool deck, landscaped sky gardens, and high-yield 1BR, 1.5BR & 2BR apartments.',
    destinationSummary:
      'Prime Motor City location minutes from Mohammed Bin Zayed Road & Al Qudra Road, with planned metro connectivity and strong tenant demand.',
    masterDevSummary:
      'Resort-style swimming pools, Jacuzzi, padel courts, BBQ lounges, and retail podium designed for effortless urban living.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2027',
    heroImage: '/assets/sobha/mall_promenade.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 8.2,
    defaultServiceChargePerSqft: 16,
  },
  {
    id: 'sobha-elwood',
    name: 'Sobha Elwood',
    shortName: 'Elwood Villas',
    emirate: 'Dubai',
    excelProjectNames: ['Sobha Elwood'],
    location: 'Al Ain Road, Dubailand, Dubai, UAE',
    locationShort: 'Al Ain Road · Forest Villas',
    badge: 'Ultra-Luxury 5BR & 6BR Forest Mansions · 10,000+ Trees',
    description:
      'An exclusive forest-inspired luxury villa estate featuring 5BR and 6BR architectural mansions nestled amidst 10,000+ trees and seven themed botanical parks.',
    destinationSummary:
      'Directly on Dubai–Al Ain Road (E66), 20 minutes from Downtown Dubai and 25 minutes from DXB International Airport.',
    masterDevSummary:
      'Private pools, expansive landscaped plots, equestrian & wellness trails, and Sobha’s finest bespoke villa craftsmanship.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2027',
    heroImage: '/assets/sobha/lobby_lounge.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 6.5,
    defaultServiceChargePerSqft: 8,
  },
  {
    id: 'the-s',
    name: 'The S Tower',
    shortName: 'The S Tower',
    emirate: 'Dubai',
    excelProjectNames: ['The S'],
    location: 'Sheikh Zayed Road, Dubai, UAE',
    locationShort: 'Sheikh Zayed Road · Trophy Sky Residence',
    badge: 'Flagship Trophy Tower · Full-Floor 5BR Sky Mansions',
    description:
      'Sobha Realty’s ultra-prime trophy tower on Sheikh Zayed Road overlooking Emirates Golf Club, Palm Jumeirah, and the sea — featuring bespoke 5-bedroom sky residences.',
    destinationSummary:
      'Unrivaled Sheikh Zayed Road frontage facing Emirates Golf Club, 5 minutes from Dubai Media City, Dubai Marina, and Palm Jumeirah.',
    masterDevSummary:
      'Private high-speed elevator lobbies, smart Lutron home automation, Italian marble slabs, and 6-star residents-only sky club.',
    paymentPlanLabel: 'Ready / Handover',
    handover: 'Ready',
    heroImage: '/assets/sobha/living_dining.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 6.8,
    defaultServiceChargePerSqft: 26,
  },
  {
    id: 'sobha-siniya-island',
    name: 'Sobha Siniya Island',
    shortName: 'Siniya Island',
    emirate: 'Umm Al Quwain',
    excelProjectNames: ['Sobha Siniya Island'],
    location: 'Siniya Island, Umm Al Quwain, UAE',
    locationShort: 'Umm Al Quwain · Natural Island',
    badge: 'Natural Island Resort · 6 km Beaches · Yacht Club & Golf Course',
    description:
      'A pristine natural island destination in Umm Al Quwain combining 6 km of untouched white-sand beaches, mangrove lagoons, an 18-hole golf course, luxury marina & yacht club, and waterfront residences.',
    destinationSummary:
      'Connected to the mainland via a dramatic 1.7 km architectural bridge, 10 minutes from Al Marjan Island (Wynn Resort), 30 minutes from Sharjah, and 50 minutes from Dubai.',
    masterDevSummary:
      'Aquamarine Beach Residences, Bayfront Marina Residences, Coral Beach, Florine, and private beachfront villas surrounded by mangroves and eco-parks.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2028',
    heroImage: '/assets/sobha/siniya_hero.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 8.4,
    defaultServiceChargePerSqft: 16,
  },
  {
    id: 'downtown-uaq',
    name: 'Downtown UAQ · Aquamont',
    shortName: 'Downtown UAQ',
    emirate: 'Umm Al Quwain',
    excelProjectNames: ['Downtown UAQ'],
    location: 'Downtown Umm Al Quwain, UAE',
    locationShort: 'Umm Al Quwain · Coastal Boulevard',
    badge: 'Sobha Aquamont · 11 km Coastal Master Waterfront',
    description:
      'A landmark coastal city master development in Umm Al Quwain featuring Sobha Aquamont Towers A, B & C along an 11 km beachfront promenade.',
    destinationSummary:
      'Direct coastal frontage in Umm Al Quwain minutes from E11 highway, Al Marjan Island, and Northern Emirates business hubs.',
    masterDevSummary:
      'Three seafront residential towers with marina boardwalks, boutique hospitality, retail plazas, and high-growth entry pricing from AED 1.11M.',
    paymentPlanLabel: '60/40 Construction-Linked',
    handover: 'Q4 2028',
    heroImage: '/assets/sobha/mall_promenade.jpg',
    connectivityMap: '/assets/sobha/location_map.jpg',
    hasInteractiveSitePlan: false,
    defaultGrossYieldPct: 8.5,
    defaultServiceChargePerSqft: 15,
  },
] as SobhaProjectProfile[]).map((p) => {
  const m = PROJECT_ASSETS_MANIFEST[p.id];
  if (!m) {
    return {
      ...p,
      connectivityMap:
        p.id === 'sobha-central'
          ? '/assets/sobha/location_map.jpg'
          : '/assets/sobha/projects/portfolio/dubai_portfolio_map.png',
    };
  }
  return {
    ...p,
    heroImage: m.heroImage || p.heroImage,
    masterPlanImage: m.masterPlanImage,
    connectivityMap:
      m.locationMapImage ||
      m.masterPlanImage ||
      '/assets/sobha/projects/portfolio/dubai_portfolio_map.png',
    brochurePdf: m.brochurePdf,
    realFloorPlans: m.floorPlans || [],
    realGallery: m.gallery || [],
  };
});

function inferTowerCode(towerName: string): SobhaUnit['towerCode'] {
  const low = towerName.toLowerCase();
  if (low.includes('mall')) return 'MALL';
  if (low.includes('serene')) return 'SRN';
  if (low.includes('horizon')) return 'HRZ';
  if (low.includes('eden')) return 'EDN';
  if (low.includes('mirage')) return 'MRG';
  if (low.includes('pinnacle')) return 'PNC';
  if (low.includes('tranquil')) return 'TRQ';
  return 'SRN';
}

function inferBedrooms(unitType: string): number {
  const low = unitType.toLowerCase();
  if (low.includes('retail') || low.includes('commercial')) return 0;
  const m = low.match(/(\d+)/);
  return m ? Math.min(6, Math.max(1, parseInt(m[1], 10))) : 1;
}

function pickFloorPlanImg(beds: number, unitType: string): string {
  if (beds === 0) return '/assets/sobha/site_plan.jpg';
  if (beds >= 2) {
    return unitType.toLowerCase().includes('a')
      ? '/assets/sobha/fp_2br_type_a.jpg'
      : '/assets/sobha/fp_2br_type_c.jpg';
  }
  return '/assets/sobha/fp_1br_type_a.jpg';
}

function evaluateVastuFromView(unitNo: string, view: string): { compliant: boolean; orientation: string } {
  const low = (view || '').toLowerCase();
  if (/north\s*-?\s*east|\bne\b|sunrise|jlt|emirates hills|golf|lagoon|downtown|creek|park/i.test(low)) {
    return { compliant: true, orientation: 'North-East · Sunrise Exposure' };
  }
  if (/east|\be\b|north|\bn\b|sea|marina|beach|waterfront/i.test(low)) {
    return { compliant: true, orientation: 'North / East Facing' };
  }
  const digits = unitNo.replace(/\D/g, '');
  const stackNum = digits ? parseInt(digits.slice(-2), 10) : 0;
  if (stackNum % 3 !== 0) {
    return { compliant: true, orientation: 'East / North-East Stack' };
  }
  return { compliant: false, orientation: 'South-West Exposure' };
}

export function loadLiveUnitsForProject(project: SobhaProjectProfile): SobhaUnit[] {
  const matched = ALL_EXCEL_UNITS.filter((r) => project.excelProjectNames.includes(r.project));
  const realPlates = project.realFloorPlans || [];
  return matched.map((r, idx) => {
    const beds = inferBedrooms(r.unitType);
    const tCode = inferTowerCode(r.tower || r.project);
    const statusRaw = (r.status || 'Available').toLowerCase();
    const status: UnitStatus = statusRaw.includes('sold')
      ? 'Sold'
      : statusRaw.includes('hold') || statusRaw.includes('block')
      ? 'Hold'
      : 'Available';
    const vastu = evaluateVastuFromView(r.unitNo, r.view);
    const floorPlanImg =
      project.id === 'sobha-central'
        ? pickFloorPlanImg(beds, r.unitType)
        : realPlates.length > 0
        ? realPlates[idx % realPlates.length].src
        : project.masterPlanImage || project.heroImage;
    return {
      unitNo: r.unitNo,
      towerCode: tCode,
      towerName: r.tower || project.name,
      block: r.project === 'Sobha Central Mall' ? 'Retail Podium' : r.tower || project.name,
      unitType: r.unitType || `${beds} BR`,
      bedrooms: beds,
      bathrooms: beds === 0 ? 2 : beds + 1,
      floor: r.floor ? (String(r.floor).toLowerCase().includes('level') ? String(r.floor) : `Level ${r.floor}`) : '—',
      areaSqft: r.areaSqft || 750,
      balconySqft: Math.round((r.areaSqft || 750) * 0.11),
      view: r.view || 'Panoramic Skyline & Community',
      priceAED: r.priceAED,
      status,
      paymentPlan: project.paymentPlanLabel,
      handover: project.handover,
      floorPlanImg,
      isFromExcel: true,
      vastuCompliant: vastu.compliant,
      vastuOrientation: vastu.orientation,
    };
  });
}

export const INITIAL_PROJECT_UNITS: Record<ProjectId, SobhaUnit[]> = Object.fromEntries(
  SOBHA_PROJECTS.map((p) => [p.id, loadLiveUnitsForProject(p)])
) as Record<ProjectId, SobhaUnit[]>;
