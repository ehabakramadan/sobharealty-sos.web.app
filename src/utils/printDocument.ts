import { openHtmlInSameWindow } from './sameWindowModal';
import {
  CurrencyCode,
  PaymentMilestone,
  SobhaUnit,
  formatMoney,
  getVastuScorecard,
} from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';

const esc = (s: string) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function buildBasePrintCss(): string {
  return `
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
      color: #0d1626;
      background: #e9e6de;
    }
    .toolbar {
      position: sticky; top: 0; z-index: 20;
      background: #0d1626; color: #fff; padding: 10px 20px;
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 2px solid #c5a059;
    }
    .toolbar button {
      background: #c5a059; color: #0d1626; border: none; border-radius: 8px;
      padding: 8px 16px; font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .sheet {
      width: 210mm; min-height: 277mm; margin: 14px auto; background: #fff;
      padding: 12mm 13mm; box-shadow: 0 8px 30px rgba(13,22,38,0.14);
      display: flex; flex-direction: column; justify-content: space-between;
      page-break-after: always; break-after: page;
    }
    .sheet:last-child { page-break-after: auto; break-after: auto; }
    .lh-head {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding-bottom: 10px; border-bottom: 2px solid #c5a059; margin-bottom: 14px;
    }
    .lh-head img { height: 38px; width: auto; }
    .lh-right { display: flex; align-items: center; gap: 14px; }
    .lh-doc { text-align: right; padding-right: 14px; border-right: 1.5px solid rgba(197,160,89,0.65); }
    .lh-doc-title { font-size: 9.5px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #8b6f38; }
    .lh-doc-unit { font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 700; color: #0d1626; white-space: nowrap; margin-top: 2px; }
    .lh-contact { text-align: right; font-size: 10.5px; line-height: 1.45; }
    .lh-addr { font-weight: 600; color: #0d1626; white-space: nowrap; }
    .lh-mail { font-weight: 500; color: #8b6f38; white-space: nowrap; }
    .lh-foot { margin-top: 16px; padding-top: 8px; }
    .lh-foot-bar { display: flex; align-items: center; gap: 10px; }
    .lh-foot-rule { flex: 1; height: 2px; background: linear-gradient(90deg, #0d1626, #c5a059); }
    .lh-foot-url { font-family: Georgia, serif; font-size: 12px; font-weight: 700; color: #0d1626; letter-spacing: 0.05em; }
    .lh-foot-meta { display: flex; justify-content: space-between; font-size: 9.5px; color: #64748b; margin-top: 4px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .card { border: 1px solid #e6e2d8; border-radius: 10px; padding: 10px 12px; background: #fcfbf8; }
    .card-dark { border-radius: 10px; padding: 12px 14px; background: #0d1626; color: #fff; }
    .kicker { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #8b6f38; }
    .kicker-gold { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #e5c98b; }
    .val { font-family: 'JetBrains Mono', monospace; font-size: 15px; font-weight: 700; margin-top: 3px; white-space: nowrap; }
    .sub { font-size: 10px; color: #64748b; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11px; }
    th { background: #0d1626; color: #fff; text-align: left; padding: 7px 9px; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.08em; }
    td { padding: 7px 9px; border-bottom: 1px solid #eeeae0; }
    .r { text-align: right; }
    .mono { font-family: 'JetBrains Mono', monospace; white-space: nowrap; }
    .hero-box { position: relative; border-radius: 10px; overflow: hidden; height: 190px; background: #0d1626; }
    .hero-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .hero-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 10px 14px; background: linear-gradient(transparent, rgba(13,22,38,0.92)); color: #fff; }
    .plan-img { width: 100%; height: 320px; object-fit: contain; background: #fff; border: 1px solid #eae5da; border-radius: 8px; display: block; }
    .map-img { width: 100%; max-height: 360px; object-fit: contain; border-radius: 8px; border: 1px solid #eae5da; display: block; }
    @media print {
      body { background: #fff; }
      .toolbar { display: none !important; }
      .sheet { width: auto; min-height: 277mm; margin: 0; box-shadow: none; padding: 0; }
    }
  `;
}

function headerHtml(origin: string, docTitle: string, unitNo: string, location: string): string {
  return `
    <div class="lh-head">
      <img src="${origin}/assets/sobha/sobha-realty-logo.svg" alt="Sobha Realty" />
      <div class="lh-right">
        <div class="lh-doc">
          <div class="lh-doc-title">${esc(docTitle)}</div>
          <div class="lh-doc-unit">Unit ${esc(unitNo)}</div>
        </div>
        <div class="lh-contact">
          <div class="lh-addr">${esc(location)}</div>
          <div class="lh-mail">sales@sobharealty.com</div>
        </div>
      </div>
    </div>`;
}

function footerHtml(meta: string, pageLabel: string): string {
  return `
    <div class="lh-foot">
      <div class="lh-foot-bar">
        <div class="lh-foot-rule"></div>
        <div class="lh-foot-url">www.sobharealty.com</div>
      </div>
      <div class="lh-foot-meta">
        <span>${esc(meta)}</span>
        <strong style="color:#0d1626;font-family:'JetBrains Mono',monospace">${esc(pageLabel)}</strong>
      </div>
    </div>`;
}

function openPrintWindow(title: string, sheetsHtml: string) {
  const fullHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>${buildBasePrintCss()}</style>
</head>
<body>
  <div class="toolbar">
    <div style="font-weight:700;font-size:13px;letter-spacing:0.06em;">SOBHA REALTY · A4 PRINT PREVIEW — ${esc(title)}</div>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  ${sheetsHtml}
</body>
</html>`;
  openHtmlInSameWindow(title, fullHtml, {
    brandLabel: 'Sobha Realty · Official Document Preview',
    accentColor: '#C5A059',
    headerBg: '#0D1626',
  });
}

export function openPaymentPlanPrintWindow(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  mode: '60/40' | 'cash';
  discountPct: number;
  finalPriceAED: number;
  dldFeeAED: number;
  milestones: PaymentMilestone[];
}) {
  const origin = window.location.origin;
  const { project, unit, currency, mode, discountPct, finalPriceAED, dldFeeAED, milestones } = params;

  const rows = milestones
    .map(
      (m) => `
      <tr style="${m.isHandover ? 'background:#fdf9ee;font-weight:700;' : ''}">
        <td class="mono">${m.step}</td>
        <td>${esc(m.label)}</td>
        <td style="white-space:nowrap">${esc(m.dueDate)}</td>
        <td class="r mono" style="color:#8b6f38;font-weight:700">${m.percent.toFixed(1)}%</td>
        <td class="r mono" style="font-weight:700">${esc(formatMoney(m.amountAED, currency))}</td>
      </tr>`
    )
    .join('');

  const html = `
    <section class="sheet">
      <div>
        ${headerHtml(origin, 'Official Payment Schedule', unit.unitNo, project.location)}
        <div class="grid-4">
          <div class="card">
            <div class="kicker">Unit &amp; Tower</div>
            <div class="val" style="font-size:13px">${esc(unit.unitNo)}</div>
            <div class="sub">${esc(unit.towerName)} · ${esc(unit.floor)}</div>
          </div>
          <div class="card-dark">
            <div class="kicker-gold">${discountPct > 0 ? `Net Price (-${discountPct}%)` : 'Purchase Price'}</div>
            <div class="val" style="font-size:13px">${esc(formatMoney(finalPriceAED, currency))}</div>
            <div class="sub" style="color:#cbd5e1">${unit.areaSqft.toLocaleString()} sq. ft. · ${esc(unit.unitType)}</div>
          </div>
          <div class="card">
            <div class="kicker">Payment Structure</div>
            <div class="val" style="font-size:13px">${mode === 'cash' ? '100% Cash' : project.paymentPlanLabel}</div>
            <div class="sub">Handover: ${esc(unit.handover)}</div>
          </div>
          <div class="card">
            <div class="kicker">4% DLD Registration</div>
            <div class="val" style="font-size:13px;color:#8b6f38">${esc(formatMoney(dldFeeAED, currency))}</div>
            <div class="sub">Payable on Booking (Oqood)</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Milestone Description</th>
              <th>Due Date</th>
              <th class="r">% of Price</th>
              <th class="r">Amount (${esc(currency)})</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
            <tr style="background:#f7f6f2;font-weight:700;border-top:2px solid #0d1626;">
              <td colspan="3">Total Net Purchase Price (Excl. 4% DLD Registration)</td>
              <td class="r mono">100.0%</td>
              <td class="r mono">${esc(formatMoney(finalPriceAED, currency))}</td>
            </tr>
          </tbody>
        </table>
        <div class="card" style="margin-top:14px;font-size:10.5px;line-height:1.5;color:#475569;">
          <strong style="color:#0d1626">RERA Escrow Account Settlement:</strong> All instalment payments are payable exclusively into the RERA-regulated Sobha LLC Project Escrow Account in Dubai, UAE. Prices exclude 4% Dubai Land Department (DLD) registration fee and Oqood admin charges.
        </div>
      </div>
      ${footerHtml(`${project.name} · ${project.location} · Unit ${unit.unitNo}`, 'Page 1 of 1')}
    </section>`;

  openPrintWindow(`${project.name} Payment Plan - ${unit.unitNo}`, html);
}

export function openProposalPrintWindow(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  finalPriceAED: number;
  dldFeeAED: number;
  milestones: PaymentMilestone[];
}) {
  const origin = window.location.origin;
  const { project, unit, currency, finalPriceAED, dldFeeAED, milestones } = params;

  const estAnnualRentAED = Math.round(unit.priceAED * (project.defaultGrossYieldPct / 100));
  const estServiceChargeAED = Math.round(unit.areaSqft * project.defaultServiceChargePerSqft);
  const estNetAnnualAED = Math.max(0, estAnnualRentAED - estServiceChargeAED);
  const netYieldPct = ((estNetAnnualAED / unit.priceAED) * 100).toFixed(1);
  const vastu = getVastuScorecard(unit);
  const vastuCells = vastu.parameters
    .map(
      (p) => `
      <div style="border:1px solid #eae5da;border-radius:6px;padding:6px 7px;background:#fff;font-size:9px;line-height:1.35;">
        <div style="font-weight:700;color:#0d1626;">${esc(p.label.replace(/^\d+\.\s*/, ''))}</div>
        <div style="color:#475569;margin-top:2px;">${esc(p.unitPlacement)}</div>
        <div style="font-weight:700;margin-top:2px;color:${p.status === 'Optimal' ? '#0e7c66' : p.status === 'Aligned' ? '#8b6f38' : '#b45309'};">● ${esc(p.status)}</div>
      </div>`
    )
    .join('');

  const scheduleRows = milestones
    .map(
      (m) => `
      <tr style="${m.isHandover ? 'background:#fdf9ee;font-weight:700;' : ''}">
        <td class="mono">${m.step}</td>
        <td>${esc(m.label)}</td>
        <td style="white-space:nowrap">${esc(m.dueDate)}</td>
        <td class="r mono" style="color:#8b6f38;font-weight:700">${m.percent.toFixed(1)}%</td>
        <td class="r mono" style="font-weight:700">${esc(formatMoney(m.amountAED, currency))}</td>
      </tr>`
    )
    .join('');

  const sheets = `
    <!-- PAGE 1: Executive Overview, Specifications & 5-Point Vastu -->
    <section class="sheet">
      <div>
        ${headerHtml(origin, 'Executive Property Proposal', unit.unitNo, project.location)}
        <div class="grid-2" style="grid-template-columns:1.35fr 1fr;gap:12px;">
          <div class="hero-box" style="height:205px;">
            <img src="${origin}${project.heroImage}" alt="${esc(project.name)}" />
            <div class="hero-cap">
              <div class="kicker-gold">${esc(project.locationShort)}</div>
              <div style="font-family:Georgia,serif;font-size:19px;font-weight:700;margin-top:2px;">${esc(project.name)} — ${esc(unit.towerName)}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;justify-content:space-between;">
            <div class="card-dark" style="padding:12px 14px;">
              <div class="kicker-gold">Purchase Price (${esc(currency)})</div>
              <div class="val" style="font-size:19px">${esc(formatMoney(finalPriceAED, currency))}</div>
              <div class="sub" style="color:#cbd5e1">${esc(project.paymentPlanLabel)} · Handover ${esc(unit.handover)}</div>
            </div>
            <div class="card" style="padding:10px 12px;font-size:10.5px;line-height:1.7;">
              <div style="display:flex;justify-content:space-between;"><span>Unit Number</span><strong class="mono">${esc(unit.unitNo)}</strong></div>
              <div style="display:flex;justify-content:space-between;"><span>Tower &amp; Level</span><strong>${esc(unit.towerName)} · ${esc(unit.floor)}</strong></div>
              <div style="display:flex;justify-content:space-between;"><span>Saleable Area</span><strong class="mono">${unit.areaSqft.toLocaleString()} sq. ft. · ${esc(unit.unitType)}</strong></div>
              <div style="display:flex;justify-content:space-between;"><span>Orientation</span><strong>${esc(unit.view)}</strong></div>
            </div>
          </div>
        </div>

        <div class="grid-2" style="margin-top:14px;gap:12px;">
          <div class="card" style="padding:12px 14px;">
            <div class="kicker">The Destination — ${esc(project.locationShort)}</div>
            <p style="font-size:10.5px;line-height:1.58;margin:6px 0 0;color:#334155;">${esc(project.destinationSummary)}</p>
          </div>
          <div class="card" style="padding:12px 14px;">
            <div class="kicker">The Master Development — ${esc(project.name)}</div>
            <p style="font-size:10.5px;line-height:1.58;margin:6px 0 0;color:#334155;">${esc(project.masterDevSummary)}</p>
          </div>
        </div>

        <div class="card" style="margin-top:14px;padding:12px 14px;">
          <div class="kicker" style="margin-bottom:6px;">Sobha Backward-Integrated Architectural Specifications</div>
          <div class="grid-3" style="font-size:10px;line-height:1.55;color:#334155;gap:12px;">
            <div><strong style="color:#0d1626;">Climate Control:</strong> Central chilled-water district cooling with linear slot diffusers and individual smart digital room thermostats.</div>
            <div><strong style="color:#0d1626;">Kitchen &amp; Finishes:</strong> Fitted European appliances (Bosch / Siemens), quartz countertops, matte porcelain marble tiles &amp; custom Sobha wardrobes.</div>
            <div><strong style="color:#0d1626;">Glazing &amp; Smart Home:</strong> Floor-to-ceiling double-glazed acoustic Low-E curtain walling with smart lighting scenes &amp; video intercom readiness.</div>
          </div>
        </div>

        <div class="card" style="margin-top:14px;padding:12px 14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="kicker">5-Point Vastu Shastra Assessment</span>
            <strong style="font-size:10.5px;color:${unit.vastuCompliant ? '#0e7c66' : '#b45309'};">${esc(vastu.grade)} · ${vastu.score}/100</strong>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:7px;">${vastuCells}</div>
        </div>
      </div>
      ${footerHtml(`${project.name} · Unit ${unit.unitNo} Executive Proposal`, 'Page 1 of 3')}
    </section>

    <!-- PAGE 2: Architectural Floor Plans & Connectivity Map -->
    <section class="sheet">
      <div>
        ${headerHtml(origin, 'Floor Plans & Connectivity', unit.unitNo, project.location)}
        <div class="grid-2" style="gap:12px;">
          <div class="card" style="padding:10px 12px;">
            <div class="kicker" style="margin-bottom:8px;">${esc(unit.unitType)} — Residence Layout (${unit.areaSqft.toLocaleString()} sq. ft.)</div>
            <img class="plan-img" style="height:355px;" src="${origin}${unit.floorPlanImg}" alt="${esc(unit.unitType)}" />
          </div>
          <div class="card" style="padding:10px 12px;">
            <div class="kicker" style="margin-bottom:8px;">${project.id === 'sobha-central' ? `${esc(unit.towerName)} — Typical Tower Floor Plate` : `${esc(project.name)} — Official Master Plan`}</div>
            <img class="plan-img" style="height:355px;" src="${origin}${project.id === 'sobha-central' ? '/assets/sobha/floor_plate.jpg' : (project.masterPlanImage || project.heroImage)}" alt="${esc(unit.towerName)}" />
          </div>
        </div>
        <div class="card" style="margin-top:14px;padding:10px 12px;">
          <div class="kicker" style="margin-bottom:8px;">${esc(project.locationShort)} — Official Connectivity Map</div>
          <img class="map-img" style="max-height:365px;margin:0 auto;" src="${origin}${project.connectivityMap}" alt="Connectivity Map" />
        </div>
      </div>
      ${footerHtml(`${project.name} · Unit ${unit.unitNo} Architectural Plans & Map`, 'Page 2 of 3')}
    </section>

    <!-- PAGE 3: Official 60/40 Payment Schedule, Dubai Yield & RERA Escrow -->
    <section class="sheet">
      <div>
        ${headerHtml(origin, 'Payment Plan & Investment Yield', unit.unitNo, project.location)}
        <table style="margin-top:4px;font-size:11.5px;">
          <thead>
            <tr>
              <th>#</th>
              <th>Milestone Description</th>
              <th>Due Date</th>
              <th class="r">% of Price</th>
              <th class="r">Amount (${esc(currency)})</th>
            </tr>
          </thead>
          <tbody>
            ${scheduleRows}
            <tr style="background:#f7f6f2;font-weight:700;border-top:2px solid #0d1626;">
              <td colspan="3">Total Net Purchase Price (+ 4% DLD Registration: ${esc(formatMoney(dldFeeAED, currency))})</td>
              <td class="r mono">100.0%</td>
              <td class="r mono">${esc(formatMoney(finalPriceAED, currency))}</td>
            </tr>
          </tbody>
        </table>

        <div class="grid-3" style="margin-top:18px;gap:12px;">
          <div class="card-dark" style="padding:14px 16px;">
            <div class="kicker-gold">Est. Gross Annual Rent</div>
            <div class="val" style="font-size:16px">${esc(formatMoney(estAnnualRentAED, currency))}</div>
            <div class="sub" style="color:#cbd5e1">${project.defaultGrossYieldPct}% Prime Dubai Market Avg</div>
          </div>
          <div class="card" style="padding:14px 16px;">
            <div class="kicker">Est. Net Annual Income</div>
            <div class="val" style="font-size:16px;color:#0e7c66">${esc(formatMoney(estNetAnnualAED, currency))}</div>
            <div class="sub">After AED ${project.defaultServiceChargePerSqft}/sq. ft. RERA Service Charge</div>
          </div>
          <div class="card" style="padding:14px 16px;">
            <div class="kicker">Net Rental Yield</div>
            <div class="val" style="font-size:16px;color:#8b6f38">${netYieldPct}% p.a.</div>
            <div class="sub">0% UAE Personal Rental Tax</div>
          </div>
        </div>

        <div class="card" style="margin-top:16px;padding:14px 16px;font-size:10.5px;line-height:1.65;color:#334155;">
          <div class="kicker" style="margin-bottom:5px;">RERA Escrow Account &amp; Booking Terms</div>
          All construction-linked instalment payments are payable exclusively into the RERA-regulated <strong>Sobha LLC Project Escrow Account</strong> in Dubai, UAE. Purchase price excludes the mandatory 4% Dubai Land Department (DLD) registration fee and Oqood administrative registration charges payable upon booking. Availability and pricing are subject to final unit lock confirmation.
        </div>

        <div class="grid-2" style="margin-top:38px;font-size:11px;gap:24px;">
          <div style="border-top:1.5px solid #cbd5e1;padding-top:8px;">
            <strong style="color:#0d1626;">Prepared For (Client / Investor)</strong>
            <div style="color:#64748b;font-size:10px;margin-top:2px;">Unit ${esc(unit.unitNo)} · ${esc(project.name)}</div>
          </div>
          <div style="border-top:1.5px solid #cbd5e1;padding-top:8px;">
            <strong style="color:#0d1626;">Sobha Realty Sales Advisory</strong>
            <div style="color:#64748b;font-size:10px;margin-top:2px;">Sheikh Zayed Road, Dubai, UAE · sales@sobharealty.com</div>
          </div>
        </div>
      </div>
      ${footerHtml(`${project.name} · Unit ${unit.unitNo} Financial & Escrow Summary`, 'Page 3 of 3')}
    </section>`;

  openPrintWindow(`${project.name} Executive Proposal - ${unit.unitNo}`, sheets);
}

export function openFinishingSpecsPrintWindow(params: {
  projectName: string;
  location: string;
  labelEn: string;
  labelAr: string;
  badge: string;
  sections: Array<{
    number: number;
    titleEn: string;
    titleAr: string;
    items: Array<{ en: string; ar: string }>;
  }>;
}) {
  const origin = window.location.origin;
  const sectionsHtml = params.sections
    .map(
      (sec) => `
      <div style="border:1px solid #e6e2d8;border-radius:10px;overflow:hidden;margin-bottom:10px;page-break-inside:avoid;">
        <div style="background:#f7f6f2;padding:7px 12px;border-bottom:1px solid #e6e2d8;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:11.5px;color:#0d1626;">
          <span>${sec.number}. ${esc(sec.titleEn)}</span>
          <span dir="rtl">${sec.number}. ${esc(sec.titleAr)}</span>
        </div>
        ${sec.items
          .map(
            (it) => `
          <div style="display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #f0ede5;font-size:10.5px;line-height:1.5;">
            <div style="padding:7px 11px;border-right:1px solid #f0ede5;color:#334155;">
              <span style="color:#c5a059;font-weight:700;margin-right:5px;">◆</span>${esc(it.en)}
            </div>
            <div dir="rtl" style="padding:7px 11px;text-align:right;color:#1e293b;">
              <span style="color:#c5a059;font-weight:700;margin-left:5px;">◆</span>${esc(it.ar)}
            </div>
          </div>`
          )
          .join('')}
      </div>`
    )
    .join('');

  const html = `
    <section class="sheet">
      <div>
        ${headerHtml(origin, 'Finishing Specifications', params.projectName, params.location)}
        <div class="card-dark" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div class="kicker-gold">${esc(params.badge)}</div>
            <div style="font-size:13px;font-weight:700;margin-top:2px;">${esc(params.labelEn)}</div>
          </div>
          <div dir="rtl" style="font-size:12.5px;font-weight:700;color:#e5c98b;">${esc(params.labelAr)}</div>
        </div>
        ${sectionsHtml}
      </div>
      ${footerHtml(`${params.projectName} · Bilingual Finishing Specifications (EN / AR)`, 'Page 1 of 1')}
    </section>`;

  openPrintWindow(`${params.projectName} Finishing Specifications`, html);
}

export function openEoiPrintWindow(params: {
  projectName: string;
  location: string;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyerName: string;
  passportNo: string;
  email: string;
  bookingDepositAED: number;
  dldFeeAED: number;
  docTitle?: string;
}) {
  const origin = window.location.origin;
  const { projectName, location, unit, currency, buyerName, passportNo, email, bookingDepositAED, dldFeeAED, docTitle = 'Unit Reservation & EOI' } = params;

  const html = `
    <section class="sheet">
      <div>
        ${headerHtml(origin, docTitle, unit.unitNo, location)}
        <div class="card" style="margin-bottom:12px;">
          <div class="kicker" style="margin-bottom:6px;">Purchaser Details</div>
          <div class="grid-2" style="font-size:11px;line-height:1.7;">
            <div><strong>Full Name:</strong> ${esc(buyerName)}</div>
            <div><strong>Emirates ID / Passport:</strong> <span class="mono">${esc(passportNo)}</span></div>
            <div><strong>Email Address:</strong> ${esc(email)}</div>
            <div><strong>Reservation Date:</strong> ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:12px;">
          <div class="card"><div class="kicker">Unit Number</div><div class="val" style="font-size:13px">${esc(unit.unitNo)}</div><div class="sub">${esc(unit.towerName)} · ${esc(unit.floor)}</div></div>
          <div class="card-dark"><div class="kicker-gold">Purchase Price</div><div class="val" style="font-size:13px">${esc(formatMoney(unit.priceAED, currency))}</div><div class="sub" style="color:#cbd5e1">${unit.areaSqft.toLocaleString()} sq. ft.</div></div>
          <div class="card"><div class="kicker">Booking Deposit</div><div class="val" style="font-size:13px;color:#0e7c66">${esc(formatMoney(bookingDepositAED, currency))}</div><div class="sub">24h Atomic Lock Token</div></div>
          <div class="card"><div class="kicker">4% DLD Fee</div><div class="val" style="font-size:13px;color:#8b6f38">${esc(formatMoney(dldFeeAED, currency))}</div><div class="sub">Payable on Oqood</div></div>
        </div>
        <div class="card" style="font-size:10.5px;line-height:1.6;color:#334155;">
          <strong style="color:#0d1626;">Escrow &amp; Reservation Terms:</strong> This Expression of Interest (EOI) locks Unit <strong>${esc(unit.unitNo)}</strong> at <strong>${esc(projectName)}</strong> for 24 hours pending receipt of the booking token into the official Sobha LLC RERA Project Escrow Account (Dubai, UAE). Target Handover: <strong>${esc(unit.handover)}</strong>.
        </div>
        <div class="grid-2" style="margin-top:36px;font-size:11px;">
          <div style="border-top:1px solid #94a3b8;padding-top:6px;"><strong>Purchaser Signature</strong><div style="color:#64748b;font-size:10px;">${esc(buyerName)}</div></div>
          <div style="border-top:1px solid #94a3b8;padding-top:6px;"><strong>Sobha Realty Sales Representative</strong><div style="color:#64748b;font-size:10px;">Authorized Signatory · Dubai, UAE</div></div>
        </div>
      </div>
      ${footerHtml(`${projectName} · EOI Reservation · Unit ${unit.unitNo}`, 'Page 1 of 1')}
    </section>`;

  openPrintWindow(`${projectName} EOI Reservation - ${unit.unitNo}`, html);
}
