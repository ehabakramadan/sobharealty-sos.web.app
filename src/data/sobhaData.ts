export type CurrencyCode = 'AED' | 'USD' | 'EUR' | 'GBP';

export const FX_RATES: Record<CurrencyCode, { symbol: string; perAED: number; label: string }> = {
  AED: { symbol: 'AED', perAED: 1, label: 'UAE Dirham' },
  USD: { symbol: 'USD', perAED: 1 / 3.6725, label: 'US Dollar (Pegged 3.6725)' },
  EUR: { symbol: 'EUR', perAED: 1 / 3.98, label: 'Euro' },
  GBP: { symbol: 'GBP', perAED: 1 / 4.65, label: 'British Pound' },
};

export function formatMoney(amountAED: number, currency: CurrencyCode): string {
  const rate = FX_RATES[currency];
  const converted = Math.round(amountAED * rate.perAED);
  return `${rate.symbol} ${converted.toLocaleString('en-US')}`;
}

export function formatCompactMoney(amountAED: number, currency: CurrencyCode): string {
  const rate = FX_RATES[currency];
  const val = amountAED * rate.perAED;
  if (val >= 1_000_000_000) return `${rate.symbol} ${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `${rate.symbol} ${(val / 1_000_000).toFixed(2)}M`;
  return `${rate.symbol} ${Math.round(val).toLocaleString('en-US')}`;
}

export interface SobhaTower {
  code: 'SRN' | 'HRZ' | 'EDN' | 'MRG' | 'PNC' | 'TRQ';
  name: string;
  block: string;
  floors: string;
  handover: string;
  tagline: string;
  pinX: number; // on 1190x1253 cropped site_plan.jpg
  pinY: number;
}

export const SOBHA_TOWERS: SobhaTower[] = [
  {
    code: 'SRN',
    name: 'The Serene',
    block: 'Block B',
    floors: 'G + 65 Floors',
    handover: 'December 2029',
    tagline: 'Flagship tower with 120° Sea, Marina & Bluewaters panoramas',
    pinX: 760,
    pinY: 660,
  },
  {
    code: 'HRZ',
    name: 'The Horizon',
    block: 'Block A',
    floors: 'G + 68 Floors',
    handover: 'December 2029',
    tagline: 'Sheikh Zayed Road frontage with elevated urban park views',
    pinX: 685,
    pinY: 545,
  },
  {
    code: 'EDN',
    name: 'The Eden',
    block: 'Block C',
    floors: 'G + 62 Floors',
    handover: 'December 2029',
    tagline: 'Overlooking the lush Level 11 podium gardens & infinity pools',
    pinX: 605,
    pinY: 435,
  },
  {
    code: 'MRG',
    name: 'The Mirage',
    block: 'Block D',
    floors: 'G + 60 Floors',
    handover: 'December 2029',
    tagline: 'Corner architectural silhouette beside the SZR fly-out bridge',
    pinX: 478,
    pinY: 350,
  },
  {
    code: 'PNC',
    name: 'The Pinnacle',
    block: 'Block E',
    floors: 'G + 70 Floors',
    handover: 'December 2029',
    tagline: 'Signature high-altitude residences overlooking Emirates Hills',
    pinX: 342,
    pinY: 375,
  },
  {
    code: 'TRQ',
    name: 'The Tranquil',
    block: 'Block F',
    floors: 'G + 58 Floors',
    handover: 'December 2029',
    tagline: 'Direct podium access to Sobha Central Mall & Jebel Ali Metro',
    pinX: 840,
    pinY: 775,
  },
];

export type UnitStatus = 'Available' | 'Hold' | 'Sold';

export interface SobhaUnit {
  unitNo: string;
  towerCode: SobhaTower['code'] | 'MALL';
  towerName: string;
  block: string;
  unitType: string;
  bedrooms: number; // 0 for Retail/F&B
  bathrooms: number;
  floor: string;
  areaSqft: number;
  balconySqft: number;
  view: string;
  priceAED: number;
  status: UnitStatus;
  paymentPlan: string;
  handover: string;
  floorPlanImg: string;
  heldBy?: string;
  heldAt?: string;
  isFromExcel?: boolean;
  vastuCompliant?: boolean;
  vastuOrientation?: string;
}

export interface VastuParameter {
  key: string;
  label: string;
  ideal: string;
  unitPlacement: string;
  status: 'Optimal' | 'Aligned' | 'Advisory';
}

export interface VastuScorecard {
  score: number;
  grade: 'Vastu Compliant' | 'Partially Aligned';
  summary: string;
  parameters: VastuParameter[];
}

export function getVastuScorecard(unit: SobhaUnit): VastuScorecard {
  const compliant = Boolean(unit.vastuCompliant);
  const isCommercial =
    unit.bedrooms === 0 || /retail|f&b|dining|shop|office|commercial/i.test(unit.unitType || '');

  if (isCommercial) {
    return {
      score: compliant ? 92 : 74,
      grade: compliant ? 'Vastu Compliant' : 'Partially Aligned',
      summary: `${unit.vastuOrientation || 'Mall Promenade Frontage'} · Commercial & Hospitality Vastu assessment tailored for retail / F&B spaces.`,
      parameters: [
        {
          key: 'entrance',
          label: '1. Customer Entrance & Footfall',
          ideal: 'North / East / North-East',
          unitPlacement: compliant ? 'North-East Welcoming Entry' : 'West Promenade Entry',
          status: compliant ? 'Optimal' : 'Advisory',
        },
        {
          key: 'kitchen',
          label: '2. Commercial Kitchen / Pantry',
          ideal: 'South-East (Agni Zone)',
          unitPlacement: 'South-East Service Core',
          status: 'Optimal',
        },
        {
          key: 'cashier',
          label: '3. Cashier / POS & Owner Desk',
          ideal: 'South-West Facing North',
          unitPlacement: 'South-West Stability Zone',
          status: 'Optimal',
        },
        {
          key: 'center',
          label: '4. Dining / Display Floor (Center)',
          ideal: 'Open Unobstructed Brahmasthan',
          unitPlacement: 'Clear Guest Circulation',
          status: 'Aligned',
        },
        {
          key: 'frontage',
          label: '5. Shopfront & Natural Light',
          ideal: 'North or East Glazing',
          unitPlacement: compliant ? 'Bright Promenade Glazing' : 'South-West Exposure',
          status: compliant ? 'Optimal' : 'Advisory',
        },
      ],
    };
  }

  if (compliant) {
    return {
      score: 94,
      grade: 'Vastu Compliant',
      summary: `${unit.vastuOrientation || 'North-East / East'} exposure · Aligned across all 5 core Vastu Shastra apartment criteria.`,
      parameters: [
        {
          key: 'entrance',
          label: '1. Main Entrance Direction',
          ideal: 'North / East / North-East',
          unitPlacement: 'North-East Entry Axis',
          status: 'Optimal',
        },
        {
          key: 'kitchen',
          label: '2. Kitchen Quadrant (Agni)',
          ideal: 'South-East or North-West',
          unitPlacement: 'South-East Fire Zone',
          status: 'Optimal',
        },
        {
          key: 'master',
          label: '3. Master Bedroom Suite',
          ideal: 'South-West Quadrant',
          unitPlacement: 'South-West Stability Zone',
          status: 'Optimal',
        },
        {
          key: 'bath',
          label: '4. Bathrooms & Center (Brahmasthan)',
          ideal: 'North-West / West · Clear Center',
          unitPlacement: 'West / NW · Open Brahmasthan',
          status: 'Aligned',
        },
        {
          key: 'balcony',
          label: '5. Balcony & Morning Sunlight',
          ideal: 'North or East Facing',
          unitPlacement: unit.vastuOrientation || 'East / North-East Sunrise',
          status: 'Optimal',
        },
      ],
    };
  }
  return {
    score: 68,
    grade: 'Partially Aligned',
    summary: `${unit.vastuOrientation || 'South-West'} exposure · Meets interior quadrant balance; entrance/balcony faces West/South-West.`,
    parameters: [
      {
        key: 'entrance',
        label: '1. Main Entrance Direction',
        ideal: 'North / East / North-East',
        unitPlacement: 'West / South-West Entry',
        status: 'Advisory',
      },
      {
        key: 'kitchen',
        label: '2. Kitchen Quadrant (Agni)',
        ideal: 'South-East or North-West',
        unitPlacement: 'North-West Secondary Zone',
        status: 'Aligned',
      },
      {
        key: 'master',
        label: '3. Master Bedroom Suite',
        ideal: 'South-West Quadrant',
        unitPlacement: 'South-West Quadrant',
        status: 'Optimal',
      },
      {
        key: 'bath',
        label: '4. Bathrooms & Center (Brahmasthan)',
        ideal: 'North-West / West · Clear Center',
        unitPlacement: 'Clear Brahmasthan',
        status: 'Aligned',
      },
      {
        key: 'balcony',
        label: '5. Balcony & Morning Sunlight',
        ideal: 'North or East Facing',
        unitPlacement: 'South-West Sunset View',
        status: 'Advisory',
      },
    ],
  };
}

export interface FloorPlanCard {
  id: string;
  code: string;
  category: '1BR' | '2BR' | 'Plate';
  title: string;
  subtitle: string;
  areaRange: string;
  startingAED: number;
  imageSrc: string;
  pdfHref: string;
  rooms: Array<{ name: string; dimensions: string }>;
}

export const SOBHA_FLOOR_PLANS: FloorPlanCard[] = [
  {
    id: 'plate',
    code: 'FLOOR PLATE',
    category: 'Plate',
    title: 'The Serene — Typical Tower Floor Plate',
    subtitle: 'Levels 14–65 · 14 Residences per Floor · 360° SZR, Marina & Emirates Hills Orientation',
    areaRange: '568 – 1,554 sq. ft.',
    startingAED: 1400000,
    imageSrc: '/assets/sobha/floor_plate.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'High-Speed Destination Elevators', dimensions: '8 Dedicated Cars' },
      { name: 'Dual-Aspect Corner Suites', dimensions: '120° Panoramic Glazing' },
      { name: 'Acoustic Thermal Facade', dimensions: 'Double-Glazed Low-E' },
    ],
  },
  {
    id: '1br-a',
    code: '1BR · TYPE A',
    category: '1BR',
    title: '1-Bedroom Residence — Type A',
    subtitle: 'Open Living & Dining Salon, Fitted European Kitchen, Master Suite & Panoramic Balcony',
    areaRange: '568 – 649 sq. ft.',
    startingAED: 1420000,
    imageSrc: '/assets/sobha/fp_1br_type_a.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Living & Dining Area', dimensions: '3.40m × 3.20m' },
      { name: 'Fitted Modern Kitchen', dimensions: '3.05m × 3.10m' },
      { name: 'Master Bedroom Suite', dimensions: '3.60m × 3.00m' },
      { name: 'Private Balcony', dimensions: '68 sq. ft.' },
    ],
  },
  {
    id: '1br-b',
    code: '1BR · TYPE B',
    category: '1BR',
    title: '1-Bedroom Residence — Type B',
    subtitle: 'Spacious 1-Bedroom with Powder Room, Utility Room & SZR / Marina Views',
    areaRange: '653 – 681 sq. ft.',
    startingAED: 1640000,
    imageSrc: '/assets/sobha/fp_1br_type_b.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Living & Dining Salon', dimensions: '3.60m × 3.30m' },
      { name: 'Open Designer Kitchen', dimensions: '3.10m × 2.80m' },
      { name: 'Master Suite + En-Suite', dimensions: '3.80m × 3.10m' },
      { name: 'Powder & Utility Room', dimensions: 'Dedicated Laundry' },
    ],
  },
  {
    id: '1br-c',
    code: '1BR · TYPE C',
    category: '1BR',
    title: '1-Bedroom Residence — Type C',
    subtitle: 'High-Yield Investor Layout Overlooking Elevated Urban Park & Emirates Hills',
    areaRange: '689 – 724 sq. ft.',
    startingAED: 1750000,
    imageSrc: '/assets/sobha/fp_1br_type_c.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Panoramic Living Room', dimensions: '3.70m × 3.40m' },
      { name: 'Master Bedroom', dimensions: '3.70m × 3.20m' },
      { name: 'Full-Width Balcony', dimensions: '84 sq. ft.' },
    ],
  },
  {
    id: '1br-e',
    code: '1BR + STUDY · TYPE E',
    category: '1BR',
    title: '1-Bedroom Premium — Type E',
    subtitle: 'Extended Living Salon, Powder Room & Dual-Aspect Skyline Terrace',
    areaRange: '755 – 781 sq. ft.',
    startingAED: 1920000,
    imageSrc: '/assets/sobha/fp_1br_type_e.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Grand Living & Study', dimensions: '4.10m × 3.50m' },
      { name: 'European Fitted Kitchen', dimensions: '3.20m × 3.00m' },
      { name: 'Master Suite + Walk-in', dimensions: '3.90m × 3.20m' },
    ],
  },
  {
    id: '2br-a',
    code: '2BR · TYPE A',
    category: '2BR',
    title: '2-Bedroom Corner Suite — Type A',
    subtitle: '2 En-Suite Bedrooms, Powder Room & 120° Sea, Dubai Marina & Bluewaters Views',
    areaRange: '936 – 1,032 sq. ft.',
    startingAED: 2490000,
    imageSrc: '/assets/sobha/fp_2br_type_a.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Corner Living & Dining', dimensions: '4.40m × 3.60m' },
      { name: 'Master Bedroom Suite', dimensions: '3.90m × 3.25m' },
      { name: 'Second En-Suite Bedroom', dimensions: '3.40m × 3.10m' },
      { name: 'Skyline Corner Terrace', dimensions: '115 sq. ft.' },
    ],
  },
  {
    id: '2br-c',
    code: '2BR SIGNATURE · TYPE C',
    category: '2BR',
    title: '2-Bedroom Signature Residence — Type C',
    subtitle: 'Flagship Layout with Panoramic Glazing Facing Sheikh Zayed Road & JLT Lakes',
    areaRange: '872 – 1,554 sq. ft.',
    startingAED: 2740000,
    imageSrc: '/assets/sobha/fp_2br_type_c.jpg',
    pdfHref: '/assets/sobha/pdfs/The_Serene_Floor_Plans.pdf',
    rooms: [
      { name: 'Living & Dining Salon', dimensions: '4.80m × 3.80m' },
      { name: 'Open Designer Kitchen', dimensions: '3.40m × 3.10m' },
      { name: 'Master Bedroom Suite', dimensions: '4.10m × 3.40m' },
      { name: 'Second Bedroom Suite', dimensions: '3.60m × 3.20m' },
      { name: 'Panoramic Sky Balcony', dimensions: '132 sq. ft.' },
    ],
  },
];

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: 'Towers & Mall' | 'Interiors' | 'Maps & Masterplan';
  src: string;
}

export const SOBHA_GALLERY: GalleryPhoto[] = [
  {
    id: 'g-aerial-master',
    title: 'Sobha Central — Six Iconic Towers Master Aerial',
    caption: 'Full aerial master render showcasing all six interconnected towers, elevated urban park, Sobha Central Mall, Dubai Marina & Arabian Gulf.',
    category: 'Towers & Mall',
    src: '/assets/sobha/sc_aerial_master.jpg',
  },
  {
    id: 'g-golden-hour',
    title: 'Sobha Central — Golden-Hour Sheikh Zayed Road Skyline',
    caption: 'Architectural twilight perspective along Dubai’s Sheikh Zayed Road corridor.',
    category: 'Towers & Mall',
    src: '/assets/sobha/sc_golden_hour.jpg',
  },
  {
    id: 'g-towers-mall',
    title: 'Six Towers & S Mall Central Grand Elevation',
    caption: 'Dramatic upward elevation from Sobha Central Mall podium toward the six high-rise residential towers.',
    category: 'Towers & Mall',
    src: '/assets/sobha/sc_towers_mall.jpg',
  },
  {
    id: 'g-metro',
    title: 'The Pinnacle & Direct Dubai Metro Connectivity',
    caption: 'Seamless pedestrian proximity to Jebel Ali Metro Station with direct Sheikh Zayed Road frontage.',
    category: 'Towers & Mall',
    src: '/assets/sobha/sc_metro_exterior.jpg',
  },
  {
    id: 'g-mall',
    title: 'Sobha Central Mall & Fine Dining Promenade',
    caption: 'Direct podium access to boutique retail, gourmet dining, and landscaped pedestrian boulevards.',
    category: 'Towers & Mall',
    src: '/assets/sobha/mall_promenade.jpg',
  },
  {
    id: 'g-pool-gym',
    title: 'Elevated Podium Wellness Studio & Infinity Pool Deck',
    caption: 'State-of-the-art fitness & boxing studio overlooking the landscaped Level 11 resort pool deck.',
    category: 'Interiors',
    src: '/assets/sobha/sc_pool_gym.jpg',
  },
  {
    id: 'g-lobby',
    title: 'Double-Height Grand Arrival Lobby & Concierge',
    caption: 'Signature Sobha craftsmanship featuring natural stone cladding, bronze accents, and 24/7 resident concierge.',
    category: 'Interiors',
    src: '/assets/sobha/lobby_lounge.jpg',
  },
  {
    id: 'g-living',
    title: 'Panoramic Living & Dining Salon',
    caption: 'Floor-to-ceiling double-glazed acoustic windows framing uninterrupted Sheikh Zayed Road & Dubai Marina skylines.',
    category: 'Interiors',
    src: '/assets/sobha/living_dining.jpg',
  },
  {
    id: 'g-bedroom',
    title: 'Master Bedroom Suite — Sheikh Zayed Road View',
    caption: 'Bespoke Sobha-crafted wardrobes, engineered timber-tone finishes, and elevated twilight city vistas.',
    category: 'Interiors',
    src: '/assets/sobha/bedroom_szr.jpg',
  },
  {
    id: 'g-site',
    title: 'Sobha Central Master Site & Elevated Urban Park Plan',
    caption: 'Six towers integrated around the Level 11 urban park, football pitch, infinity pools, and direct SZR fly-out ramp.',
    category: 'Maps & Masterplan',
    src: '/assets/sobha/site_plan.jpg',
  },
  {
    id: 'g-szr',
    title: 'Sheikh Zayed Road Connectivity Map',
    caption: 'Adjacent to Jebel Ali Metro Station — 10 mins Dubai Marina, 15 mins Palm Jumeirah, 20 mins Downtown Dubai.',
    category: 'Maps & Masterplan',
    src: '/assets/sobha/location_map.jpg',
  },
  {
    id: 'g-dubai',
    title: 'Sobha Realty Dubai Portfolio Location Plan',
    caption: 'Strategic positioning along Sheikh Zayed Road linking Jebel Ali, Dubai Marina, Palm Jumeirah & Downtown.',
    category: 'Maps & Masterplan',
    src: '/assets/sobha/location_plan.jpg',
  },
];

export interface FinishingSpecSection {
  number: number;
  titleEn: string;
  titleAr: string;
  items: Array<{ en: string; ar: string }>;
}

export const SOBHA_FINISHING_SPECS: Record<'residences' | 'skysuites', {
  labelEn: string;
  labelAr: string;
  badge: string;
  sections: FinishingSpecSection[];
}> = {
  residences: {
    labelEn: 'Sobha Central — 1BR & 2BR Residences Finishing Specifications',
    labelAr: 'شوبا سنترال — مواصفات تشطيب الوحدات السكنية (غرفة وغرفتين نوم)',
    badge: 'Sobha Backward-Integrated Craftsmanship',
    sections: [
      {
        number: 1,
        titleEn: 'Living, Dining & Bedrooms',
        titleAr: 'غرف المعيشة والطعام والنوم',
        items: [
          {
            en: 'Large-format matte porcelain marble-look tiles across living, dining, and passageways.',
            ar: 'أرضيات من البورسلين الفاخر بمظهر الرخام كبير المقاس في غرف المعيشة والطعام والممرات.',
          },
          {
            en: 'Floor-to-ceiling double-glazed acoustic thermal curtain walling with UV protection.',
            ar: 'واجهات زجاجية مزدوجة ممتدة من الأرض حتى السقف بعزل حراري وصوتي وحماية من الأشعة فوق البنفسجية.',
          },
          {
            en: 'Bespoke in-house Sobha built-in wardrobes with matte laminate finish and soft-close hardware.',
            ar: 'خزائن ملابس مدمجة مصنّعة داخل مصانع شوبا بتشطيبات مطفية ومفصلات إغلاق هادئ.',
          },
          {
            en: 'Smart home automation readiness for lighting scenes, climate control, and video intercom.',
            ar: 'تجهيز متكامل للمنزل الذكي للتحكم في الإضاءة والتكييف والإنتركم المرئي.',
          },
        ],
      },
      {
        number: 2,
        titleEn: 'Designer Fitted Kitchen',
        titleAr: 'المطبخ المجهز بالكامل',
        items: [
          {
            en: 'Fully integrated European kitchen appliances (Bosch / Siemens or equivalent): induction hob, hood, oven, fridge-freezer, and washer-dryer.',
            ar: 'أجهزة مطبخ أوروبية مدمجة بالكامل (بوش / سيمنز أو ما يعادلها): موقد، شفاط، فرن، ثلاجة وفريزر، وغسالة ومجفف.',
          },
          {
            en: 'Reconstituted quartz stone countertops and matching backsplash with under-cabinet LED strips.',
            ar: 'أسطح عمل وخلفيات من حجر الكوارتز الفاخر مع إضاءة LED مخفية أسفل الخزائن.',
          },
        ],
      },
      {
        number: 3,
        titleEn: 'Bathrooms & Powder Rooms',
        titleAr: 'الحمامات ودورات المياه',
        items: [
          {
            en: 'Premium European sanitaryware and brushed chrome mixers (Duravit / Grohe or equivalent).',
            ar: 'أدوات صحية وخلاطات أوروبية فاخرة (دورافيت / جروهي أو ما يعادلها).',
          },
          {
            en: 'Frameless tempered glass walk-in rain shower enclosures with linear concealed floor drains.',
            ar: 'كابينة دش مطري من الزجاج المقوى بدون إطار مع مصارف أرضية مخفية.',
          },
          {
            en: 'Custom vanity units with backlit architectural mirrors and stone-finished countertops.',
            ar: 'وحدات مغاسل مصممة خصيصاً مع مرايا بإضاءة خلفية وأسطح حجرية فاخرة.',
          },
        ],
      },
      {
        number: 4,
        titleEn: 'MEP, Climate Control & Sustainability',
        titleAr: 'الأنظمة الميكانيكية والتكييف والاستدامة',
        items: [
          {
            en: 'Central chilled-water district cooling with linear slot diffusers and individual digital room thermostats.',
            ar: 'تكييف مركزي بالمياه المبردة مع فتحات هواء خطية ومنظمات حرارة رقمية مستقلة لكل غرفة.',
          },
          {
            en: 'EV charging-ready podium parking bays and high-speed destination-controlled tower elevators.',
            ar: 'مواقف سيارات مجهزة لشحن المركبات الكهربائية ومصاعد عالية السرعة بنظام التحكم الذكي بالوجهة.',
          },
        ],
      },
    ],
  },
  skysuites: {
    labelEn: 'Sobha Central — High-Floor Signature Sky Suites Specifications',
    labelAr: 'شوبا سنترال — مواصفات الأجنحة السماوية الفاخرة (الطوابق العليا)',
    badge: 'Levels 50–70 · Panoramic Collection',
    sections: [
      {
        number: 1,
        titleEn: 'Upgraded Architectural Finishes',
        titleAr: 'التشطيبات المعمارية المرقّاة',
        items: [
          {
            en: 'Book-matched natural marble flooring across grand living salons and foyer galleries.',
            ar: 'أرضيات من الرخام الطبيعي المتناسق في صالات المعيشة الرئيسية وبهو الاستقبال.',
          },
          {
            en: 'Engineered European oak wood flooring in all bedrooms with acoustic underlayment.',
            ar: 'أرضيات خشب البلوط الأوروبي المعالج في جميع غرف النوم مع طبقة عزل صوتي.',
          },
          {
            en: '3.2m clear floor-to-ceiling height with 120° unobstructed Arabian Gulf, Marina & SZR vistas.',
            ar: 'ارتفاع سقف صافٍ 3.2 متر مع إطلالات بانورامية 120 درجة على الخليج العربي ودبي مارينا وشارع الشيخ زايد.',
          },
        ],
      },
      {
        number: 2,
        titleEn: 'Chef Kitchen & Master Spa Suite',
        titleAr: 'مطبخ الطهاة وحمام الجناح الرئيسي',
        items: [
          {
            en: 'Upgraded Miele / Gaggenau-class appliance suite with wine chiller and integrated breakfast island.',
            ar: 'أجهزة مطبخ فائقة الفخامة مع مبرد مشروبات وجزيرة إفطار مدمجة.',
          },
          {
            en: 'Master bathroom featuring dual vanity basins, freestanding sculptural tub, and brushed champagne brass fittings.',
            ar: 'حمام رئيسي بحوضين مزدوجين وحوض استحمام مستقل وخلاطات بلون النحاس الشامبين المصقول.',
          },
        ],
      },
    ],
  },
};

export interface BrokerAgency {
  name: string;
  reraORN: string;
  tier: 'Platinum' | 'Gold' | 'Premier';
  commissionPct: number;
  closedVolumeAED: number;
  contact: string;
}

export const DUBAI_BROKERS: BrokerAgency[] = [
  { name: 'Haus & Haus Real Estate', reraORN: 'ORN-12405', tier: 'Platinum', commissionPct: 5, closedVolumeAED: 48200000, contact: 'partners@hausandhaus.com' },
  { name: 'fäm Properties Dubai', reraORN: 'ORN-1858', tier: 'Platinum', commissionPct: 5, closedVolumeAED: 61500000, contact: 'institutional@famproperties.com' },
  { name: 'Allsopp & Allsopp', reraORN: 'ORN-1815', tier: 'Platinum', commissionPct: 5, closedVolumeAED: 39800000, contact: 'newbuilds@allsoppandallsopp.com' },
  { name: 'Metropolitan Premium Properties', reraORN: 'ORN-17140', tier: 'Platinum', commissionPct: 5, closedVolumeAED: 54100000, contact: 'vip@metropolitan.realestate' },
  { name: 'Provident Real Estate', reraORN: 'ORN-1933', tier: 'Gold', commissionPct: 4.5, closedVolumeAED: 28900000, contact: 'sales@providentestate.com' },
  { name: 'Driven Properties', reraORN: 'ORN-11917', tier: 'Gold', commissionPct: 4.5, closedVolumeAED: 33400000, contact: 'offplan@drivenproperties.com' },
  { name: 'AX Capital Dubai', reraORN: 'ORN-21607', tier: 'Gold', commissionPct: 4.5, closedVolumeAED: 26700000, contact: 'desk@axcapital.ae' },
  { name: 'Sotheby’s International Realty UAE', reraORN: 'ORN-15759', tier: 'Premier', commissionPct: 5, closedVolumeAED: 44000000, contact: 'privateclient@dubaisir.com' },
];

// Generate the 72 Sobha Central residences across all 6 towers + the real SC-R-130 Retail unit from Excel
function buildInitialSobhaCentralUnits(): SobhaUnit[] {
  const templates = [
    { type: '1BR Type A', beds: 1, baths: 1, area: 586, balc: 64, basePrice: 1480000, view: 'Sheikh Zayed Road & Urban Park', fp: '/assets/sobha/fp_1br_type_a.jpg' },
    { type: '1BR Type B', beds: 1, baths: 2, area: 668, balc: 72, basePrice: 1690000, view: 'Dubai Marina & JLT Lakes', fp: '/assets/sobha/fp_1br_type_b.jpg' },
    { type: '1BR Type C', beds: 1, baths: 1, area: 712, balc: 82, basePrice: 1795000, view: 'Elevated Urban Park & Pool', fp: '/assets/sobha/fp_1br_type_c.jpg' },
    { type: '1BR + Study Type E', beds: 1, baths: 2, area: 768, balc: 88, basePrice: 1960000, view: 'Emirates Hills & Golf View', fp: '/assets/sobha/fp_1br_type_e.jpg' },
    { type: '2BR Corner Type A', beds: 2, baths: 3, area: 988, balc: 112, basePrice: 2580000, view: '120° Sea, Marina & Bluewaters', fp: '/assets/sobha/fp_2br_type_a.jpg' },
    { type: '2BR Signature Type C', beds: 2, baths: 3, area: 1142, balc: 128, basePrice: 2740000, view: '120° Sea, SZR & Palm Jumeirah', fp: '/assets/sobha/fp_2br_type_c.jpg' },
  ];

  const floors = [18, 24, 30, 34, 41, 48, 54, 60];
  const list: SobhaUnit[] = [];

  // Put flagship SRN-B3404 first
  list.push({
    unitNo: 'SRN-B3404',
    towerCode: 'SRN',
    towerName: 'The Serene',
    block: 'Block B',
    unitType: '2BR Signature Type C',
    bedrooms: 2,
    bathrooms: 3,
    floor: 'Level 34',
    areaSqft: 1142,
    balconySqft: 128,
    view: '120° Sea, SZR, Marina & Bluewaters',
    priceAED: 2740000,
    status: 'Available',
    paymentPlan: '60/40 (Dec 2029)',
    handover: 'December 2029',
    floorPlanImg: '/assets/sobha/fp_2br_type_c.jpg',
  });

  // Add the real Excel Sobha Central Mall unit SC-R-130 right near the top
  list.push({
    unitNo: 'SC-R-130',
    towerCode: 'MALL',
    towerName: 'Sobha Central Mall',
    block: 'Retail Podium',
    unitType: 'Fine Dining Retail / F&B',
    bedrooms: 0,
    bathrooms: 2,
    floor: 'Level 1',
    areaSqft: 4221.28,
    balconySqft: 420,
    view: 'Mall Promenade & Sheikh Zayed Road · 8 Car Parks',
    priceAED: 25327680,
    status: 'Available',
    paymentPlan: '60/40 (Dec 2029)',
    handover: 'December 2029',
    floorPlanImg: '/assets/sobha/site_plan.jpg',
    isFromExcel: true,
  });

  let idx = 0;
  for (const tower of SOBHA_TOWERS) {
    const blockLetter = tower.block.replace('Block ', '');
    for (let i = 0; i < 12; i++) {
      if (tower.code === 'SRN' && i === 0) continue; // already added SRN-B3404
      const tpl = templates[(i + idx) % templates.length];
      const fl = floors[(i + idx) % floors.length];
      const unitSuffix = String((i % 8) + 1).padStart(2, '0');
      const unitNo = `${tower.code}-${blockLetter}${fl}${unitSuffix}`;
      const floorPremium = (fl - 18) * 14500;
      const priceAED = Math.round((tpl.basePrice + floorPremium) / 5000) * 5000;
      const status: UnitStatus = i % 5 === 0 ? 'Sold' : i % 7 === 0 ? 'Hold' : 'Available';
      list.push({
        unitNo,
        towerCode: tower.code,
        towerName: tower.name,
        block: tower.block,
        unitType: tpl.type,
        bedrooms: tpl.beds,
        bathrooms: tpl.baths,
        floor: `Level ${fl}`,
        areaSqft: tpl.area,
        balconySqft: tpl.balc,
        view: tpl.view,
        priceAED,
        status,
        paymentPlan: '60/40 (Dec 2029)',
        handover: 'December 2029',
        floorPlanImg: tpl.fp,
        heldBy: status === 'Hold' ? 'Tariq Al Mansoori (Senior Advisor)' : undefined,
        heldAt: status === 'Hold' ? '14m ago · 24h Lock' : undefined,
      });
      idx++;
    }
  }
  return list;
}

export const INITIAL_SOBHA_CENTRAL_UNITS: SobhaUnit[] = buildInitialSobhaCentralUnits();

export interface PaymentMilestone {
  step: number;
  label: string;
  dueDate: string;
  percent: number;
  amountAED: number;
  isHandover?: boolean;
}

export function buildSobhaPaymentSchedule(
  unitPriceAED: number,
  options: {
    mode: '60/40' | 'cash';
    downPaymentPct: number;
    discountPct: number;
  }
): {
  finalPriceAED: number;
  discountAED: number;
  dldFeeAED: number;
  milestones: PaymentMilestone[];
} {
  const discountAED = Math.round(unitPriceAED * (options.discountPct / 100));
  const finalPriceAED = Math.max(0, unitPriceAED - discountAED);
  const dldFeeAED = Math.round(finalPriceAED * 0.04);

  if (options.mode === 'cash') {
    return {
      finalPriceAED,
      discountAED,
      dldFeeAED,
      milestones: [
        {
          step: 1,
          label: 'Full Cash Settlement on Booking',
          dueDate: 'Immediate (On Signing)',
          percent: 100,
          amountAED: finalPriceAED,
          isHandover: false,
        },
      ],
    };
  }

  const dp = Math.min(50, Math.max(10, options.downPaymentPct));
  const handoverPct = 40;
  const constructionTotalPct = Math.max(0, 100 - dp - handoverPct);
  const perInstPct = Number((constructionTotalPct / 4).toFixed(2));

  const dpAmt = Math.round(finalPriceAED * (dp / 100));
  const instAmt = Math.round(finalPriceAED * (perInstPct / 100));
  const handoverAmt = Math.max(0, finalPriceAED - dpAmt - instAmt * 4);

  const milestones: PaymentMilestone[] = [
    { step: 1, label: `Booking Down Payment (${dp}%)`, dueDate: 'On Booking', percent: dp, amountAED: dpAmt },
    { step: 2, label: '1st Construction Instalment (6 Months)', dueDate: 'Jun 2027', percent: perInstPct, amountAED: instAmt },
    { step: 3, label: '2nd Construction Instalment (12 Months)', dueDate: 'Dec 2027', percent: perInstPct, amountAED: instAmt },
    { step: 4, label: '3rd Construction Instalment (24 Months)', dueDate: 'Dec 2028', percent: perInstPct, amountAED: instAmt },
    { step: 5, label: '4th Construction Instalment (30 Months)', dueDate: 'Jun 2029', percent: perInstPct, amountAED: instAmt },
    { step: 6, label: 'Final Handover Settlement (40%)', dueDate: 'December 2029', percent: handoverPct, amountAED: handoverAmt, isHandover: true },
  ];

  return { finalPriceAED, discountAED, dldFeeAED, milestones };
}
