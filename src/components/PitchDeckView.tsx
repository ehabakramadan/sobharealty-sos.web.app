import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Building2,
  Globe2,
  Award,
  Layers,
} from 'lucide-react';
import { CurrencyCode, formatMoney } from '../data/sobhaData';

interface PitchDeckViewProps {
  currency: CurrencyCode;
  onJumpToPortfolio: () => void;
}

export const PitchDeckView: React.FC<PitchDeckViewProps> = ({
  currency,
  onJumpToPortfolio,
}) => {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      id: 'cover',
      kicker: 'EXECUTIVE TECHNOLOGY PROPOSAL · DUBAI, UAE',
      title: 'The Sales Operating System Built for Sobha Realty',
      subtitle:
        'A bespoke, white-label launch-day command platform engineered for 500+ advisors, 12+ UAE developments, and instant client closing.',
      render: () => (
        <div className="relative rounded-2xl overflow-hidden bg-[#0D1626] text-white min-h-[460px] flex flex-col justify-between p-8 sm:p-12 border border-[#C5A059]/40">
          <img
            src="/assets/sobha/hero_cover.jpg"
            alt="Sobha Central"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1626] via-[#0D1626]/90 to-[#0D1626]/40" />
          <div className="relative flex items-center justify-between">
            <img
              src="/assets/sobha/sobha-corporate-logo.svg"
              alt="Sobha Realty · Dubai, UAE"
              className="h-10 bg-white/95 px-3 py-1.5 rounded-lg"
            />
            <span className="px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/45 text-[#E5C98B] text-xs font-bold uppercase tracking-widest">
              Confidential Pitch Deck
            </span>
          </div>
          <div className="relative max-w-2xl space-y-4 my-8">
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C98B]">
              Purpose-Built Real Estate Sales Operating System (SOS)
            </div>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold leading-[1.08]">
              From Static Spreadsheets to <span className="text-[#C5A059]">Instant Launch-Day Closing</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              28 native real-estate sales capabilities unified in one bespoke Sobha Realty interface — atomic unit locking, live multi-currency proposals, 60/40 payment customizers, Vastu screening, and Dubai ROI modeling.
            </p>
          </div>
          <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15 text-xs">
            <div><strong className="text-[#E5C98B] text-lg font-mono-num block">500+</strong>Concurrent Advisors</div>
            <div><strong className="text-[#E5C98B] text-lg font-mono-num block">5,438</strong>Live UAE Units Synced</div>
            <div><strong className="text-[#E5C98B] text-lg font-mono-num block">28 / 28</strong>Native SOS Modules</div>
            <div><strong className="text-[#E5C98B] text-lg font-mono-num block">4–6 Wks</strong>Bespoke Go-Live</div>
          </div>
        </div>
      ),
    },
    {
      id: 'challenge',
      kicker: '01 · THE LAUNCH-DAY REALITY',
      title: 'Why Generic Enterprise CRMs Slow Down Dubai Sales Floors',
      subtitle: 'Legacy CRMs were built for B2B pipelines — not 500 advisors competing for the exact same unit at 10:00 AM on launch day.',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Double-Booking & Stale Excel',
              body: 'Daily availability spreadsheets go stale within minutes during a Sobha launch. Reps waste critical client momentum confirming unit availability over WhatsApp.',
              fix: 'SOS Solution: Sub-second Firestore transactional unit locking (24h atomic holds).',
            },
            {
              title: 'Slow Proposal & Payment Generation',
              body: 'Generating a branded 4-page unit proposal, 60/40 schedule, floor plan, and AED/USD/GBP conversion takes 15–30 minutes across disconnected tools.',
              fix: 'SOS Solution: 1-click Sobha-branded A4 PDF proposals & payment plans in under 3 seconds.',
            },
            {
              title: 'Generic UI & Bloated 9-Month Rollouts',
              body: 'Generic CRMs require 4–6 paid add-ons (property grid, PDF builder, broker portal, ROI tool) and 6–9 months of consultant customization.',
              fix: 'SOS Solution: All 28 real estate features native out-of-the-box, styled 100% to Sobha Realty.',
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl bg-white border border-[#E6E2D8] p-6 flex flex-col justify-between gap-4 shadow-2xs">
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#0D1626]">{c.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{c.body}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0D1626] text-[#E5C98B] text-xs font-semibold leading-relaxed">
                {c.fix}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'native28',
      kicker: '02 · COMPLETE PLATFORM CAPABILITIES',
      title: 'All 28 Native Real Estate Capabilities — Zero Add-On Tax',
      subtitle: 'Everything a Tier-1 UAE developer needs across Sales, Executive Management, Broker Channels, and Client Closing.',
      render: () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {[
            {
              icon: Building2,
              group: 'Live Inventory & Launch Control',
              items: [
                'Multi-project switcher (All 10 Dubai + 2 UAQ)',
                'Atomic 24h unit lock (zero double-booking)',
                '1-click Vastu Shastra orientation filter',
                'Live AED / USD / EUR / GBP conversion',
                'Interactive calibrated masterplan tower pins',
                'Instant Excel / ERP live availability sync',
                'Role-based executive & advisor permissions',
              ],
            },
            {
              icon: Layers,
              group: 'Client Closing & A4 Documents',
              items: [
                '4-page Sobha-branded executive proposal',
                'Custom 60/40 & Cash payment schedule builder',
                '4% DLD & Oqood auto-calculation',
                'Bilingual EN / AR finishing specifications',
                'EOI & unit reservation form with RERA escrow',
                'Dedicated A4 print engine (exact page breaks)',
                'Floor plan & tower plate zoom studio',
              ],
            },
            {
              icon: Zap,
              group: 'Investor & Advisor Intelligence',
              items: [
                'Dubai ROI & EJARI vs. Holiday Home yield',
                'RERA service charge & net cash-flow model',
                'High-res 3D gallery & fullscreen lightbox',
                'Sheikh Zayed Road connectivity visualizers',
                '500-advisor launch-day auto-scaling cloud',
                'UAE / Middle East low-latency edge region',
                'Mobile & iPad showroom-ready interface',
              ],
            },
            {
              icon: Globe2,
              group: 'Broker Channels & Governance',
              items: [
                'Dubai RERA ORN broker directory & tiers',
                'Instant 5% UAE VAT commission calculator',
                'Executive portfolio absorption KPIs',
                'Audit trail of holds, quotes & reservations',
                '100% bespoke Sobha Realty brand identity',
                'Dedicated Cloud Storage PDF archival',
                'Seamless Salesforce / SAP / Odoo API bridge',
              ],
            },
          ].map((col) => {
            const Icon = col.icon;
            return (
              <div key={col.group} className="rounded-2xl bg-white border border-[#E6E2D8] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[#0D1626] font-bold">
                  <Icon className="w-4 h-4 text-[#C5A059]" />
                  <span>{col.group}</span>
                </div>
                <ul className="space-y-1.5 text-slate-600">
                  {col.items.map((it) => (
                    <li key={it} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0E7C66] shrink-0 mt-0.5" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'scale',
      kicker: '03 · ENTERPRISE ARCHITECTURE & SCALE',
      title: 'Engineered for 500+ Concurrent Advisors on Launch Day',
      subtitle: 'Built on Google Cloud / Firebase enterprise infrastructure with dedicated UAE-proximate deployment and transactional integrity.',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-[#0D1626] text-white p-6 space-y-4 border border-[#C5A059]/30">
            <div className="text-xs font-bold uppercase tracking-widest text-[#E5C98B] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Production Launch-Day Guarantees
            </div>
            <div className="space-y-3 text-sm text-slate-200">
              <div className="p-3 rounded-xl bg-white/8">
                <strong className="text-white block">1. Atomic Unit Locking (`runTransaction`)</strong>
                Prevents race conditions when 50+ advisors click "Reserve" on the same sea-view unit in the exact same second.
              </div>
              <div className="p-3 rounded-xl bg-white/8">
                <strong className="text-white block">2. Auto-Scaling Cloud API &amp; Storage</strong>
                Elastic container scaling handles launch-day traffic spikes up to 10,000+ concurrent requests with zero PDF throttling.
              </div>
              <div className="p-3 rounded-xl bg-white/8">
                <strong className="text-white block">3. Enterprise RBAC &amp; Audit Security</strong>
                Custom-claims role hierarchy for Sales Advisors, Team Leads, Sales Directors, Finance, and External RERA Brokers.
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E2D8] p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#8B6F38]">
                Verified Live Demo Already Running Today
              </div>
              <h3 className="font-serif-luxury text-2xl font-bold text-[#0D1626] mt-1">
                100% Production-Ready Codebase — Not a Mockup
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Everything you see in this live Sobha Realty SOS interface is real, compiled React + TypeScript production software already loaded with all <strong>5,438 live units across 12 Sobha developments</strong>. Once approved, this exact platform deploys directly to Sobha’s private cloud domain.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToPortfolio}
              className="w-full py-3 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] font-bold text-sm cursor-pointer transition-colors"
            >
              Jump Into Live 12-Project Sobha Portfolio →
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'comparison',
      kicker: '04 · ENTERPRISE VALUE BENCHMARK',
      title: 'SOS Enterprise vs. Legacy CRM Stack (500 Advisors)',
      subtitle: 'Institutional-grade capability at ~45% of legacy CRM total cost of ownership — without sacrificing prestige or SLA.',
      render: () => (
        <div className="rounded-2xl bg-white border border-[#E6E2D8] overflow-hidden shadow-2xs">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#0D1626] text-white">
                <th className="py-3.5 px-4">Enterprise Benchmark (500 Seats)</th>
                <th className="py-3.5 px-4 text-[#E5C98B]">SOS Enterprise (Bespoke)</th>
                <th className="py-3.5 px-4 text-slate-300">Salesforce + Real Estate Overlay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE5]">
              <tr>
                <td className="py-3 px-4 font-semibold">Native Real Estate Modules (28/28)</td>
                <td className="py-3 px-4 font-bold text-[#0E7C66]">100% Native Included</td>
                <td className="py-3 px-4 text-slate-600">Requires 4–6 Paid Third-Party Add-Ons</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Bespoke Brand &amp; Luxury UI</td>
                <td className="py-3 px-4 font-bold text-[#0E7C66]">Custom-Crafted for Sobha Realty</td>
                <td className="py-3 px-4 text-slate-600">Generic Back-Office Grid UI</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Deployment Timeline</td>
                <td className="py-3 px-4 font-bold text-[#0E7C66]">4 – 6 Weeks to Full Go-Live</td>
                <td className="py-3 px-4 text-slate-600">6 – 9 Months SI Implementation</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Annual Enterprise License (500 Seats)</td>
                <td className="py-3 px-4 font-mono-num font-bold text-[#0D1626]">{formatMoney(480000, currency)} / yr</td>
                <td className="py-3 px-4 font-mono-num text-slate-600">{formatMoney(1100000, currency)}+ / yr</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Year-1 Implementation &amp; Integration</td>
                <td className="py-3 px-4 font-mono-num font-bold text-[#0D1626]">{formatMoney(220000, currency)} one-time</td>
                <td className="py-3 px-4 font-mono-num text-slate-600">{formatMoney(750000, currency)} – {formatMoney(1200000, currency)}</td>
              </tr>
              <tr className="bg-[#FDF9EE] font-bold">
                <td className="py-3.5 px-4 text-[#0D1626]">Total Year-1 Investment (500 Advisors)</td>
                <td className="py-3.5 px-4 font-mono-num text-[#0E7C66] text-base">{formatMoney(700000, currency)}</td>
                <td className="py-3.5 px-4 font-mono-num text-rose-700 text-base">{formatMoney(1850000, currency)}+</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      id: 'pricing',
      kicker: '05 · COMMERCIAL OFFER & ENTERPRISE TIERS',
      title: 'Value-Based Enterprise Licensing for Sobha Realty',
      subtitle: 'Positioned as institutional luxury infrastructure — priced to reflect all 28 native modules, dedicated cloud SLA, and 500+ seat scale.',
      render: () => (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            {
              name: 'Flagship Project Edition',
              tag: 'Single Master Development',
              annualAED: 260000,
              setupAED: 120000,
              highlight: false,
              features: [
                'Up to 200 concurrent sales advisors',
                '1 flagship project (e.g. Sobha Central)',
                'All 28 native SOS modules & A4 PDF engine',
                'Bespoke Sobha Realty white-label UI',
                'Atomic unit locking & Vastu screening',
              ],
            },
            {
              name: 'Sobha UAE Enterprise',
              tag: 'Recommended · Full Portfolio',
              annualAED: 480000,
              setupAED: 220000,
              highlight: true,
              features: [
                '500+ concurrent sales advisors & managers',
                'All 12+ Dubai & UAE developments unlimited',
                'Live ERP / CRM & Daily Availability sync',
                'Dedicated UAE-proximate cloud + 99.95% SLA',
                'RERA Broker Portal + 5% VAT Commission Desk',
                'Launch-day dedicated engineering war-room',
              ],
            },
            {
              name: 'Global White-Label Flagship',
              tag: 'Multi-Region + AI Suite',
              annualAED: 680000,
              setupAED: 290000,
              highlight: false,
              features: [
                'Unlimited advisors, brokers & global offices',
                'AI Passport / Emirates ID OCR & Lead Capture',
                'Dedicated single-tenant private cloud cluster',
                'Bespoke project micro-themes per launch',
                'Full source escrow & custom SAP/Salesforce bridge',
              ],
            },
          ].map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-6 flex flex-col justify-between border ${
                tier.highlight
                  ? 'bg-[#0D1626] text-white border-[#C5A059] shadow-xl ring-2 ring-[#C5A059]/30'
                  : 'bg-white text-[#0D1626] border-[#E6E2D8] shadow-2xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10.5px] font-bold uppercase tracking-widest ${
                      tier.highlight ? 'text-[#E5C98B]' : 'text-[#8B6F38]'
                    }`}
                  >
                    {tier.tag}
                  </span>
                  {tier.highlight && <Award className="w-4 h-4 text-[#C5A059]" />}
                </div>
                <h3 className="font-serif-luxury text-2xl font-bold mt-1">{tier.name}</h3>
                <div className="mt-4 pb-4 border-b border-current/10">
                  <div className="font-mono-num text-2xl font-bold">
                    {formatMoney(tier.annualAED, currency)}
                    <span className="text-xs font-normal opacity-70"> / year</span>
                  </div>
                  <div className="text-xs opacity-75 mt-1">
                    + {formatMoney(tier.setupAED, currency)} bespoke onboarding &amp; integration
                  </div>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          tier.highlight ? 'text-[#C5A059]' : 'text-[#0E7C66]'
                        }`}
                      />
                      <span className={tier.highlight ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 pt-3 border-t border-current/10 text-[11px] opacity-75">
                ROI: Pays for itself with <strong>1–2 additional units closed</strong> on launch day.
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const current = slides[slide];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#0D1626]">
            Executive Pitch Deck &amp; Commercial Offer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Boardroom presentation tailored for Sobha Realty leadership — enterprise value-based pricing &amp; live platform walkthrough.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            disabled={slide === 0}
            className="px-3 py-2 rounded-xl bg-white border border-[#E6E2D8] disabled:opacity-40 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <span className="font-mono-num text-xs font-bold px-2.5 text-[#0D1626]">
            {slide + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
            disabled={slide === slides.length - 1}
            className="px-3 py-2 rounded-xl bg-[#0D1626] text-[#E5C98B] disabled:opacity-40 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b58e47] text-[#0D1626] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Slide
          </button>
        </div>
      </div>

      {/* Slide Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSlide(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              idx === slide
                ? 'bg-[#0D1626] text-[#E5C98B]'
                : 'bg-white border border-[#E6E2D8] text-slate-600 hover:border-[#C5A059]'
            }`}
          >
            {idx + 1}. {s.kicker.replace(/^\d+\s*·\s*/, '')}
          </button>
        ))}
      </div>

      {/* Active Slide Stage */}
      <div className="space-y-4">
        {slide > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B6F38]">
              {current.kicker}
            </div>
            <h2 className="font-serif-luxury text-3xl font-bold text-[#0D1626] mt-0.5">
              {current.title}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{current.subtitle}</p>
          </div>
        )}
        {current.render()}
      </div>
    </div>
  );
};
