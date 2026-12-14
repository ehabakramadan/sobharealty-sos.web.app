import {
  CurrencyCode,
  SobhaUnit,
  buildSobhaPaymentSchedule,
  formatMoney,
} from '../data/sobhaData';
import { SobhaProjectProfile } from '../data/projectsRegistry';
import { openHtmlInSameWindow } from './sameWindowModal';

export interface SobhaBuyerKyc {
  fullName: string;
  nationality: string;
  passportNo: string;
  emiratesId: string;
  mobile: string;
  email: string;
  address: string;
  jointName?: string;
  jointPassport?: string;
  jointNationality?: string;
}

export interface SobhaDealMeta {
  bookingSource: 'Direct Sales' | 'Sobha Connect' | 'RERA Channel Partner';
  agencyName: string;
  reraOrn: string;
  brokerBrn: string;
  advisorName: string;
  eoiAmountAED: number;
  paymentMode: 'Escrow Wire Transfer' | "Manager's Cheque" | 'Credit Card Authorization';
  escrowRef: string;
  parkingBays: number;
  completionDate: string;
  planMode: '60/40' | 'cash';
}

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function baseSobhaDocCss(): string {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #eef1f5;
      color: #1c2430;
      padding: 20px;
      line-height: 1.45;
      font-size: 10.5px;
    }
    .sheet {
      width: 210mm;
      min-height: 296mm;
      margin: 0 auto 18px auto;
      background: #ffffff;
      padding: 14mm 15mm;
      box-shadow: 0 10px 30px rgba(13,22,38,0.12);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }
    .sheet:last-child { page-break-after: auto; }
    .lh-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #B58E47;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .lh-brand { display: flex; align-items: center; gap: 10px; }
    .lh-mark {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, #D4B06A, #8C6828);
      color: #fff; font-family: Georgia, serif; font-size: 20px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .lh-title { font-family: Georgia, serif; font-size: 16px; font-weight: 700; letter-spacing: 0.14em; color: #0D1626; }
    .lh-sub { font-size: 8.5px; color: #5b6778; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 2px; }
    .lh-right { text-align: right; }
    .doc-badge {
      display: inline-block; padding: 3px 9px; border-radius: 999px;
      background: #F5ECDC; color: #8C6828; border: 1px solid #E0CFAF;
      font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
    }
    .doc-ref { font-family: 'JetBrains Mono', monospace; font-size: 9px; color: #475569; margin-top: 4px; }
    .sec-title {
      font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em;
      color: #0D1626; background: #F8F6F1; border-left: 3px solid #B58E47;
      padding: 5px 9px; margin: 10px 0 6px 0;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .field {
      border: 1px solid #E5DFD2; border-radius: 6px; padding: 5px 8px; background: #FCFBFA;
    }
    .field-lbl { font-size: 7.5px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; font-weight: 600; }
    .field-val { font-size: 10px; font-weight: 700; color: #0D1626; margin-top: 1.5px; }
    .mono { font-family: 'JetBrains Mono', monospace; }
    table { width: 100%; border-collapse: collapse; font-size: 9.2px; margin-top: 6px; }
    th {
      background: #0D1626; color: #E5C98B; padding: 5.5px 7px; text-align: left;
      font-size: 8px; text-transform: uppercase; letter-spacing: 0.08em;
    }
    td { padding: 5px 7px; border-bottom: 1px solid #EAE5DA; }
    .r { text-align: right; }
    .clause { margin-bottom: 7px; font-size: 9.3px; color: #273240; }
    .clause strong { color: #0D1626; }
    .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 12px; }
    .sig-box {
      border: 1px dashed #B58E47; border-radius: 8px; padding: 9px 11px;
      min-height: 76px; background: #FAF8F3; font-size: 9px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .lh-foot {
      margin-top: 12px; border-top: 1.5px solid #B58E47; padding-top: 6px;
      display: flex; justify-content: space-between; font-size: 8px; color: #64748b;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { margin: 0; box-shadow: none; width: 100%; min-height: auto; }
    }
  `;
}

function headerHtml(docBadge: string, refNo: string, project: SobhaProjectProfile): string {
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return `
    <div class="lh-head">
      <div class="lh-brand">
        <div class="lh-mark">S</div>
        <div>
          <div class="lh-title">SOBHA REALTY</div>
          <div class="lh-sub">Sobha LLC · Sobha Sapphire, Business Bay, P.O. Box 125250, Dubai, UAE</div>
          <div class="lh-sub">Project: ${esc(project.name)} · ${esc(project.location)}</div>
        </div>
      </div>
      <div class="lh-right">
        <span class="doc-badge">${esc(docBadge)}</span>
        <div class="doc-ref">Ref: ${esc(refNo)}</div>
        <div class="doc-ref">Date: ${esc(today)}</div>
      </div>
    </div>`;
}

function footerHtml(docName: string, pageLabel: string): string {
  return `
    <div class="lh-foot">
      <span>Sobha LLC · Dubai Land Department (DLD) Registered Developer · www.sobharealty.com</span>
      <strong class="mono" style="color:#0D1626">${esc(docName)} · ${esc(pageLabel)}</strong>
    </div>`;
}

function wrapHtml(title: string, sheetsHtml: string): string {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>${baseSobhaDocCss()}</style>
</head>
<body>${sheetsHtml}</body>
</html>`;
}

export function openSobhaBookingForm(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyer: SobhaBuyerKyc;
  meta: SobhaDealMeta;
}) {
  const { project, unit, currency, buyer, meta } = params;
  const refNo = `SR-BF-${unit.unitNo}-${new Date().getFullYear()}`;
  const dldFeeAED = Math.round(unit.priceAED * 0.04);
  const adminFeeAED = 5250;
  const rateSqftAED = Math.round(unit.priceAED / Math.max(unit.areaSqft, 1));
  const { milestones } = buildSobhaPaymentSchedule(unit.priceAED, {
    mode: meta.planMode,
    downPaymentPct: 20,
    discountPct: 0,
  });

  const scheduleRows =
    meta.planMode === 'cash'
      ? `
        <tr>
          <td class="mono">01</td>
          <td>EOI / Initial Booking Deposit</td>
          <td>On Booking</td>
          <td class="r mono">20.0%</td>
          <td class="r mono"><strong>${esc(formatMoney(unit.priceAED * 0.2, currency))}</strong></td>
        </tr>
        <tr>
          <td class="mono">02</td>
          <td>Full Cash Balance (Within 30 Days of Booking)</td>
          <td>+30 Days</td>
          <td class="r mono">80.0%</td>
          <td class="r mono"><strong>${esc(formatMoney(unit.priceAED * 0.8, currency))}</strong></td>
        </tr>`
      : milestones
          .map(
            (m, i) => `
        <tr>
          <td class="mono">${String(i + 1).padStart(2, '0')}</td>
          <td>${esc(m.label)}</td>
          <td>${esc(m.dueDate)}</td>
          <td class="r mono">${m.percent}%</td>
          <td class="r mono"><strong>${esc(formatMoney(m.amountAED, currency))}</strong></td>
        </tr>`
          )
          .join('');

  const sheet1 = `
    <section class="sheet">
      <div>
        ${headerHtml('Official Booking & Reservation Form', refNo, project)}

        <div class="sec-title">Part A · Particulars of Purchaser(s) (KYC)</div>
        <div class="grid-3">
          <div class="field"><div class="field-lbl">Primary Applicant Full Name</div><div class="field-val">${esc(buyer.fullName)}</div></div>
          <div class="field"><div class="field-lbl">Nationality</div><div class="field-val">${esc(buyer.nationality)}</div></div>
          <div class="field"><div class="field-lbl">Passport Number</div><div class="field-val mono">${esc(buyer.passportNo)}</div></div>
          <div class="field"><div class="field-lbl">Emirates ID (If Resident)</div><div class="field-val mono">${esc(buyer.emiratesId || 'Non-Resident')}</div></div>
          <div class="field"><div class="field-lbl">Mobile Number</div><div class="field-val mono">${esc(buyer.mobile)}</div></div>
          <div class="field"><div class="field-lbl">Email Address</div><div class="field-val">${esc(buyer.email)}</div></div>
        </div>
        <div class="field" style="margin-top:6px;">
          <div class="field-lbl">Permanent / Correspondence Address</div>
          <div class="field-val">${esc(buyer.address)}</div>
        </div>
        ${
          buyer.jointName
            ? `<div class="grid-3" style="margin-top:6px;">
                <div class="field"><div class="field-lbl">Joint Applicant Name</div><div class="field-val">${esc(buyer.jointName)}</div></div>
                <div class="field"><div class="field-lbl">Joint Passport No.</div><div class="field-val mono">${esc(buyer.jointPassport || '—')}</div></div>
                <div class="field"><div class="field-lbl">Joint Nationality</div><div class="field-val">${esc(buyer.jointNationality || '—')}</div></div>
              </div>`
            : ''
        }

        <div class="sec-title">Part B · Property Particulars</div>
        <div class="grid-4">
          <div class="field"><div class="field-lbl">Development / Project</div><div class="field-val">${esc(project.name)}</div></div>
          <div class="field"><div class="field-lbl">Tower / Cluster</div><div class="field-val">${esc(unit.towerName)}</div></div>
          <div class="field"><div class="field-lbl">Unit Number</div><div class="field-val mono">${esc(unit.unitNo)}</div></div>
          <div class="field"><div class="field-lbl">Unit Type &amp; Floor</div><div class="field-val">${esc(unit.unitType)} · Fl ${esc(unit.floor)}</div></div>
          <div class="field"><div class="field-lbl">Saleable Area</div><div class="field-val mono">${unit.areaSqft.toLocaleString()} sq. ft.</div></div>
          <div class="field"><div class="field-lbl">Parking Allocation</div><div class="field-val mono">${meta.parkingBays} Covered Bay(s)</div></div>
          <div class="field"><div class="field-lbl">Rate / Sq. Ft.</div><div class="field-val mono">${esc(formatMoney(rateSqftAED, currency))}</div></div>
          <div class="field" style="background:#F5ECDC;border-color:#D4B06A;"><div class="field-lbl">Total Purchase Price</div><div class="field-val mono" style="color:#8C6828;">${esc(formatMoney(unit.priceAED, currency))}</div></div>
        </div>

        <div class="sec-title">Part C · Booking Source &amp; RERA Channel Partner</div>
        <div class="grid-4">
          <div class="field"><div class="field-lbl">Enquiry Source</div><div class="field-val">${esc(meta.bookingSource)}</div></div>
          <div class="field"><div class="field-lbl">Agency / Channel Partner</div><div class="field-val">${esc(meta.agencyName || 'Sobha Direct Desk')}</div></div>
          <div class="field"><div class="field-lbl">RERA ORN / BRN</div><div class="field-val mono">${esc(meta.reraOrn || 'N/A')} / ${esc(meta.brokerBrn || 'N/A')}</div></div>
          <div class="field"><div class="field-lbl">Sobha Sales Advisor</div><div class="field-val">${esc(meta.advisorName)}</div></div>
        </div>

        <div class="sec-title">Part D · Payment Schedule, EOI Deposit &amp; DLD Fees</div>
        <div class="grid-4" style="margin-bottom:6px;">
          <div class="field"><div class="field-lbl">EOI / Token Paid</div><div class="field-val mono">${esc(formatMoney(meta.eoiAmountAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Payment Mode</div><div class="field-val">${esc(meta.paymentMode)}</div></div>
          <div class="field"><div class="field-lbl">DLD 4% Oqood Fee</div><div class="field-val mono">${esc(formatMoney(dldFeeAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Oqood Admin + Esc. Ref</div><div class="field-val mono">${esc(formatMoney(adminFeeAED, currency))} · ${esc(meta.escrowRef)}</div></div>
        </div>
        <table>
          <thead>
            <tr><th>#</th><th>Milestone Description</th><th>Due Timing</th><th class="r">%</th><th class="r">Amount (${esc(currency)})</th></tr>
          </thead>
          <tbody>${scheduleRows}</tbody>
        </table>

        <div class="sec-title">Part E · Binding Terms &amp; Execution</div>
        <div class="clause">
          <strong>1. Formal SPA Execution:</strong> This Booking Form precedes the formal Sale &amp; Purchase Agreement (SPA) issued by <strong>Sobha LLC</strong>. The Purchaser undertakes to execute the SPA within 14 calendar days of issuance and settle the 4% Dubai Land Department (DLD) Oqood registration fee.
        </div>
        <div class="clause">
          <strong>2. Governing Law &amp; Jurisdiction:</strong> This reservation is governed strictly by the laws of the Emirate of Dubai (including Law No. 13 of 2008 Regulating the Interim Property Register) and subject to the exclusive jurisdiction of the Dubai Courts (excluding DIFC Courts).
        </div>

        <div class="sig-grid">
          <div class="sig-box">
            <strong>PURCHASER(S) SIGNATURE</strong>
            <div style="color:#64748b;margin-top:26px;">Name: ${esc(buyer.fullName)} · Date: _______________</div>
          </div>
          <div class="sig-box">
            <strong>FOR &amp; ON BEHALF OF SOBHA LLC</strong>
            <div style="color:#64748b;margin-top:26px;">Authorized Signatory / Sales Operations · Date: _______________</div>
          </div>
        </div>
      </div>
      ${footerHtml('Official Booking Form', 'Page 1 of 1')}
    </section>`;

  openHtmlInSameWindow(
    `Sobha Booking Form — ${unit.unitNo}`,
    wrapHtml(`Sobha Booking Form — ${unit.unitNo}`, sheet1),
    {
      brandLabel: 'Sobha Realty · Official Booking Form (Parts A–E)',
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}

export function openSobhaSpaContract(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyer: SobhaBuyerKyc;
  meta: SobhaDealMeta;
}) {
  const { project, unit, currency, buyer, meta } = params;
  const refNo = `SR-SPA-${unit.unitNo}-${new Date().getFullYear()}`;
  const dldFeeAED = Math.round(unit.priceAED * 0.04);
  const { milestones } = buildSobhaPaymentSchedule(unit.priceAED, {
    mode: meta.planMode,
    downPaymentPct: 20,
    discountPct: 0,
  });

  const scheduleRows = milestones
    .map(
      (m, i) => `
      <tr>
        <td class="mono">${String(i + 1).padStart(2, '0')}</td>
        <td>${esc(m.label)}</td>
        <td>${esc(m.dueDate)}</td>
        <td class="r mono">${m.percent}%</td>
        <td class="r mono"><strong>${esc(formatMoney(m.amountAED, currency))}</strong></td>
      </tr>`
    )
    .join('');

  const page1 = `
    <section class="sheet">
      <div>
        ${headerHtml('Sale & Purchase Agreement (Dubai RERA / Oqood)', refNo, project)}

        <div style="text-align:center;margin:8px 0 12px 0;padding:10px;background:#FAF8F3;border:1px solid #E5D9C3;border-radius:8px;">
          <div style="font-family:Georgia,serif;font-size:15px;font-weight:700;color:#0D1626;letter-spacing:0.06em;">
            SALE AND PURCHASE AGREEMENT (OFF-PLAN UNIT)
          </div>
          <div style="font-size:9px;color:#8C6828;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;margin-top:3px;">
            Between SOBHA LLC (Seller) and ${esc(buyer.fullName)} (Purchaser)
          </div>
        </div>

        <div class="sec-title">Schedule 1 · Particulars of Transaction</div>
        <div class="grid-2">
          <div class="field">
            <div class="field-lbl">Seller / Master Developer</div>
            <div class="field-val">Sobha LLC (Commercial License · Dubai, UAE)</div>
            <div style="font-size:8.5px;color:#5b6778;margin-top:2px;">Sobha Sapphire, Business Bay, P.O. Box 125250, Dubai, UAE</div>
          </div>
          <div class="field">
            <div class="field-lbl">Purchaser(s)</div>
            <div class="field-val">${esc(buyer.fullName)}${buyer.jointName ? ` &amp; ${esc(buyer.jointName)}` : ''}</div>
            <div style="font-size:8.5px;color:#5b6778;margin-top:2px;">Passport: ${esc(buyer.passportNo)} · ${esc(buyer.nationality)} · ${esc(buyer.email)}</div>
          </div>
        </div>

        <div class="grid-4" style="margin-top:6px;">
          <div class="field"><div class="field-lbl">Project</div><div class="field-val">${esc(project.name)}</div></div>
          <div class="field"><div class="field-lbl">Tower &amp; Unit</div><div class="field-val mono">${esc(unit.towerName)} · ${esc(unit.unitNo)}</div></div>
          <div class="field"><div class="field-lbl">Type &amp; Area</div><div class="field-val">${esc(unit.unitType)} · ${unit.areaSqft.toLocaleString()} sq.ft</div></div>
          <div class="field"><div class="field-lbl">Parking Bays</div><div class="field-val mono">${meta.parkingBays} Allocated</div></div>
          <div class="field"><div class="field-lbl">Purchase Price</div><div class="field-val mono" style="color:#8C6828;">${esc(formatMoney(unit.priceAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">DLD 4% Oqood</div><div class="field-val mono">${esc(formatMoney(dldFeeAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Anticipated Completion</div><div class="field-val">${esc(meta.completionDate)}</div></div>
          <div class="field"><div class="field-lbl">Escrow Reference</div><div class="field-val mono">${esc(meta.escrowRef)}</div></div>
        </div>

        <div class="sec-title">Schedule 2 · Construction-Linked Payment Plan (${meta.planMode === 'cash' ? 'Full Cash' : '60/40 Standard'})</div>
        <table>
          <thead>
            <tr><th>#</th><th>Installment / Construction Milestone</th><th>Target Date</th><th class="r">%</th><th class="r">Amount (${esc(currency)})</th></tr>
          </thead>
          <tbody>${scheduleRows}</tbody>
        </table>

        <div class="sec-title">Core Legal Articles (Part 1 of 2)</div>
        <div class="clause"><strong>Article 1 — Interim Property Register (Oqood):</strong> This Agreement is subject to Dubai Law No. 13 of 2008 (as amended by Law No. 19 of 2017) regulating the Interim Property Register in the Emirate of Dubai. Upon receipt of the initial deposit and 4% DLD registration fee, the Seller shall register the Property in the Purchaser's name on the DLD Oqood system.</div>
        <div class="clause"><strong>Article 2 — Escrow Account Compliance:</strong> In accordance with Dubai Law No. 8 of 2007 concerning Escrow Accounts for Real Estate Developments, all installment payments shall be deposited directly into the RERA-approved project Escrow Account designated by the Seller.</div>
        <div class="clause"><strong>Article 3 — Payment Obligations &amp; Default:</strong> Time is of the essence for all payments under Schedule 2. In the event of payment delay exceeding 30 calendar days, the Seller reserves the right to issue a RERA-supervised 30-day statutory default notice and exercise remedies prescribed under Law No. 19 of 2017.</div>
      </div>
      ${footerHtml(`SPA · ${unit.unitNo}`, 'Page 1 of 2')}
    </section>`;

  const page2 = `
    <section class="sheet">
      <div>
        ${headerHtml('Sale & Purchase Agreement (Legal Covenants & Execution)', refNo, project)}

        <div class="sec-title">Core Legal Articles (Part 2 of 2)</div>
        <div class="clause"><strong>Article 4 — DLD Registration &amp; Statutory Charges:</strong> The Purchaser shall bear the 4% Dubai Land Department (DLD) transfer/Oqood registration fee, applicable Oqood administration fees (AED 5,250), and any future statutory VAT or municipal levies introduced by competent UAE authorities.</div>
        <div class="clause"><strong>Article 5 — Construction Standards &amp; Area Tolerance:</strong> The Seller shall construct the Property in accordance with Sobha's Backward-Integrated Luxury Finishing Specifications and approved Dubai Municipality / RERA drawings. In line with RERA Executive Council Resolution No. 6 of 2010, a net area variance of up to ±5% shall not adjust the Purchase Price; any excess shortage above 5% shall be compensated pro-rata.</div>
        <div class="clause"><strong>Article 6 — Anticipated Completion &amp; Handover:</strong> The Anticipated Completion Date is <strong>${esc(meta.completionDate)}</strong>, subject to a standard 12-month grace period and Force Majeure provisions. Upon issuance of the Building Completion Certificate (BCC), the Seller shall serve a formal Handover Notice requiring settlement of the final handover balance and inspection.</div>
        <div class="clause"><strong>Article 7 — Defects Liability Period (DLP):</strong> The Seller provides a <strong>1-Year General Defects Liability Period</strong> from handover for MEP and finishing rectifications, plus a <strong>10-Year Structural Warranty</strong> in accordance with Article 880 of the UAE Civil Transactions Law.</div>
        <div class="clause"><strong>Article 8 — Jointly Owned Property &amp; Service Charges:</strong> Upon completion, the Property shall be governed by Dubai Law No. 6 of 2019 concerning Ownership of Jointly Owned Real Property. The Purchaser shall pay RERA-approved annual Service Charges pro-rata from the Handover Date.</div>
        <div class="clause"><strong>Article 9 — Assignment &amp; Resale NOC:</strong> The Purchaser may assign or resell the Property prior to handover only after settling at least 40% of the Purchase Price, clearing all due installments, and obtaining a written No Objection Certificate (NOC) from Sobha LLC subject to standard DLD transfer fees.</div>
        <div class="clause"><strong>Article 10 — Governing Law &amp; Exclusive Jurisdiction:</strong> This Agreement shall be governed by and construed exclusively in accordance with the laws of the Emirate of Dubai and the federal laws of the UAE as applicable in Dubai. Any dispute shall be referred to the exclusive jurisdiction of the <strong>Dubai Courts</strong> (expressly excluding the DIFC Courts).</div>

        <div class="sec-title">Execution &amp; Witness Attestation</div>
        <div class="clause" style="font-style:italic;color:#5b6778;">
          IN WITNESS WHEREOF, the Parties have executed this Sale and Purchase Agreement on the date stated above, intending to be legally bound under the laws of the Emirate of Dubai.
        </div>
        <div class="sig-grid">
          <div class="sig-box">
            <div>
              <strong>FOR &amp; ON BEHALF OF SOBHA LLC (SELLER)</strong>
              <div style="font-size:8.5px;color:#5b6778;margin-top:3px;">Authorized Signatory &amp; Corporate Seal</div>
            </div>
            <div style="color:#475569;">Signature: _______________________<br/>Name &amp; Title: _____________________</div>
          </div>
          <div class="sig-box">
            <div>
              <strong>THE PURCHASER(S)</strong>
              <div style="font-size:8.5px;color:#5b6778;margin-top:3px;">${esc(buyer.fullName)}${buyer.jointName ? ` / ${esc(buyer.jointName)}` : ''}</div>
            </div>
            <div style="color:#475569;">Signature: _______________________<br/>Passport No: ${esc(buyer.passportNo)}</div>
          </div>
        </div>
      </div>
      ${footerHtml(`SPA · ${unit.unitNo}`, 'Page 2 of 2')}
    </section>`;

  openHtmlInSameWindow(
    `Sobha Dubai RERA SPA — ${unit.unitNo}`,
    wrapHtml(`Sobha Dubai RERA SPA — ${unit.unitNo}`, `${page1}${page2}`),
    {
      brandLabel: 'Sobha Realty · Dubai RERA / Oqood Sale & Purchase Agreement',
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}

export function openSobhaEoiReceipt(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyer: SobhaBuyerKyc;
  meta: SobhaDealMeta;
}) {
  const { project, unit, currency, buyer, meta } = params;
  const refNo = `SR-EOI-${unit.unitNo}-${Math.floor(1000 + Math.random() * 9000)}`;
  const sheet = `
    <section class="sheet">
      <div>
        ${headerHtml('Expression of Interest (EOI) & Priority Queue Receipt', refNo, project)}

        <div style="background:#F8F6F1;border:1.5px solid #D4B06A;border-radius:10px;padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.14em;color:#8C6828;font-weight:700;">EOI Priority Deposit Received</div>
            <div class="mono" style="font-size:20px;font-weight:700;color:#0D1626;margin-top:2px;">${esc(formatMoney(meta.eoiAmountAED, currency))}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.12em;color:#64748b;font-weight:700;">Priority Allocation Status</div>
            <div style="font-size:12px;font-weight:700;color:#0E7C66;margin-top:2px;">CONFIRMED · 24H LAUNCH QUEUE</div>
          </div>
        </div>

        <div class="sec-title">Applicant &amp; Preferred Unit Summary</div>
        <div class="grid-2">
          <div class="field"><div class="field-lbl">Applicant Full Name</div><div class="field-val">${esc(buyer.fullName)}</div></div>
          <div class="field"><div class="field-lbl">Passport / Nationality</div><div class="field-val mono">${esc(buyer.passportNo)} · ${esc(buyer.nationality)}</div></div>
          <div class="field"><div class="field-lbl">Preferred Development &amp; Unit</div><div class="field-val">${esc(project.name)} · ${esc(unit.unitNo)} (${esc(unit.unitType)})</div></div>
          <div class="field"><div class="field-lbl">Indicative Purchase Price</div><div class="field-val mono">${esc(formatMoney(unit.priceAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Payment Method &amp; Escrow Ref</div><div class="field-val">${esc(meta.paymentMode)} · ${esc(meta.escrowRef)}</div></div>
          <div class="field"><div class="field-lbl">Channel Partner / Advisor</div><div class="field-val">${esc(meta.agencyName || 'Sobha Direct')} · ${esc(meta.advisorName)}</div></div>
        </div>

        <div class="sec-title">EOI Conditions</div>
        <div class="clause"><strong>1. Queue Priority:</strong> This Expression of Interest (EOI) grants the Applicant priority unit selection during the official allocation window for <strong>${esc(project.name)}</strong>.</div>
        <div class="clause"><strong>2. Conversion or Refund:</strong> Upon unit confirmation, the EOI deposit is credited 100% toward the initial 10% booking installment. If no preferred unit is allocated, the EOI token is refundable in full in accordance with Sobha LLC launch procedures.</div>

        <div class="sig-grid" style="margin-top:18px;">
          <div class="sig-box">
            <strong>APPLICANT ACKNOWLEDGEMENT</strong>
            <div style="color:#64748b;margin-top:28px;">${esc(buyer.fullName)} · Date: _______________</div>
          </div>
          <div class="sig-box">
            <strong>SOBHA REALTY LAUNCH DESK</strong>
            <div style="color:#64748b;margin-top:28px;">Verified by: ${esc(meta.advisorName)} · Stamp</div>
          </div>
        </div>
      </div>
      ${footerHtml('EOI Priority Receipt', 'Page 1 of 1')}
    </section>`;

  openHtmlInSameWindow(
    `Sobha EOI Receipt — ${unit.unitNo}`,
    wrapHtml(`Sobha EOI Receipt — ${unit.unitNo}`, sheet),
    {
      brandLabel: 'Sobha Realty · Expression of Interest (EOI)',
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}

export function openSobhaPaymentRequest(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyer: SobhaBuyerKyc;
  meta: SobhaDealMeta;
  milestoneLabel: string;
  milestonePct: number;
  dueDate: string;
}) {
  const { project, unit, currency, buyer, meta, milestoneLabel, milestonePct, dueDate } = params;
  const amountAED = Math.round(unit.priceAED * (milestonePct / 100));
  const refNo = `SR-PR-${unit.unitNo}-${Math.floor(1000 + Math.random() * 9000)}`;
  const sheet = `
    <section class="sheet">
      <div>
        ${headerHtml('Official Escrow Payment Demand / Installment Request', refNo, project)}

        <div style="background:#FAF8F3;border:1.5px solid #D4B06A;border-radius:10px;padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.14em;color:#8C6828;font-weight:700;">Installment Amount Due (${milestonePct}%)</div>
            <div class="mono" style="font-size:20px;font-weight:700;color:#0D1626;margin-top:2px;">${esc(formatMoney(amountAED, currency))}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.12em;color:#64748b;font-weight:700;">Payment Due Date</div>
            <div class="mono" style="font-size:13px;font-weight:700;color:#B58E47;margin-top:2px;">${esc(dueDate)}</div>
          </div>
        </div>

        <div class="sec-title">1. Purchaser &amp; Property Reference</div>
        <div class="grid-3">
          <div class="field"><div class="field-lbl">Purchaser Name</div><div class="field-val">${esc(buyer.fullName)}</div></div>
          <div class="field"><div class="field-lbl">Project &amp; Unit</div><div class="field-val">${esc(project.name)} · ${esc(unit.unitNo)}</div></div>
          <div class="field"><div class="field-lbl">Milestone Description</div><div class="field-val">${esc(milestoneLabel)}</div></div>
        </div>

        <div class="sec-title">2. DLD-Approved Project Escrow Account Details (Law No. 8 of 2007)</div>
        <div class="grid-2">
          <div class="field"><div class="field-lbl">Beneficiary Account Name</div><div class="field-val">SOBHA LLC — ${esc(project.name.toUpperCase())} ESCROW</div></div>
          <div class="field"><div class="field-lbl">Escrow Trustee Bank</div><div class="field-val">Emirates NBD / Abu Dhabi Commercial Bank (DLD Approved)</div></div>
          <div class="field"><div class="field-lbl">UAE IBAN (AED)</div><div class="field-val mono">AE48 0260 0010 1584 2910 301</div></div>
          <div class="field"><div class="field-lbl">SWIFT / BIC &amp; DLD Escrow Ref</div><div class="field-val mono">EBILAEAD · ${esc(meta.escrowRef)}</div></div>
        </div>

        <div class="sec-title">3. Remittance Instructions</div>
        <div class="clause"><strong>Mandatory Reference:</strong> Please quote <strong>${esc(unit.unitNo)} / ${esc(buyer.fullName)}</strong> in the bank transfer narrative so our Collections Desk can allocate funds and issue your official Escrow Receipt within 24 business hours.</div>
        <div class="clause"><strong>Regulatory Notice:</strong> Pursuant to Dubai Law No. 8 of 2007, all off-plan installment payments must be remitted strictly to the RERA-registered project Escrow Account listed above. Cash payments to third parties are not accepted.</div>

        <div class="sig-grid" style="margin-top:18px;">
          <div class="sig-box">
            <strong>SOBHA LLC COLLECTIONS &amp; ESCROW DESK</strong>
            <div style="color:#64748b;margin-top:26px;">Authorized Signatory · Sobha Sapphire, Business Bay</div>
          </div>
          <div class="sig-box">
            <strong>PURCHASER REMITTANCE CONFIRMATION</strong>
            <div style="color:#64748b;margin-top:26px;">TT / Cheque Ref: ________________ · Date: __________</div>
          </div>
        </div>
      </div>
      ${footerHtml('Escrow Payment Request', 'Page 1 of 1')}
    </section>`;

  openHtmlInSameWindow(
    `Escrow Payment Request — ${unit.unitNo}`,
    wrapHtml(`Escrow Payment Request — ${unit.unitNo}`, sheet),
    {
      brandLabel: 'Sobha Realty · DLD Escrow Payment Demand',
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}

export function openSobhaBrokerAgreement(params: {
  project: SobhaProjectProfile;
  meta: SobhaDealMeta;
  agreementType: 'RERA Channel Partner Agreement' | 'Brand Ambassador & Referral Agreement';
}) {
  const { project, meta, agreementType } = params;
  const refNo = `SR-BRK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const isAgency = agreementType === 'RERA Channel Partner Agreement';
  const sheet = `
    <section class="sheet">
      <div>
        ${headerHtml(agreementType, refNo, project)}

        <div class="sec-title">1. Contracting Parties</div>
        <div class="grid-2">
          <div class="field">
            <div class="field-lbl">Developer / First Party</div>
            <div class="field-val">Sobha LLC (Dubai, UAE)</div>
            <div style="font-size:8.5px;color:#5b6778;margin-top:2px;">Sobha Sapphire, Business Bay, P.O. Box 125250, Dubai</div>
          </div>
          <div class="field">
            <div class="field-lbl">${isAgency ? 'RERA Licensed Brokerage / Second Party' : 'Registered Brand Ambassador / Introducer'}</div>
            <div class="field-val">${esc(meta.agencyName || 'Registered Partner Agency')}</div>
            <div style="font-size:8.5px;color:#5b6778;margin-top:2px;">ORN: ${esc(meta.reraOrn || 'Pending')} · BRN: ${esc(meta.brokerBrn || 'Pending')}</div>
          </div>
        </div>

        <div class="sec-title">2. Commission Structure, VAT &amp; DLD Compliance</div>
        <table>
          <thead>
            <tr><th>Tier / Scope</th><th>Commission Rate</th><th>UAE VAT</th><th>Release Trigger</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Primary Off-Plan Sales (${esc(project.name)} &amp; Portfolio)</td>
              <td class="mono"><strong>5.0% – 6.0%</strong></td>
              <td class="mono">+5% VAT</td>
              <td>SPA Executed + 20% Paid + 4% DLD Oqood Cleared</td>
            </tr>
            <tr>
              <td>RERA Standard Forms Alignment (Form A / B / F / I)</td>
              <td class="mono"><strong>Compliant</strong></td>
              <td class="mono">FTA Tax Inv.</td>
              <td>Active Trakheesi Permit &amp; Valid ORN / BRN</td>
            </tr>
          </tbody>
        </table>

        <div class="sec-title">3. Key Covenants (Dubai By-Law No. 85 of 2006)</div>
        <div class="clause"><strong>1. Regulatory Standing:</strong> The Second Party warrants that it holds a valid Dubai Economic Department (DED) trade license, active RERA Office Registration Number (ORN), and certified Broker Registration Numbers (BRN) for all active advisors.</div>
        <div class="clause"><strong>2. Marketing &amp; Trakheesi Permits:</strong> No advertisement, portal listing, or digital campaign featuring Sobha Realty developments may be published without prior written brand approval and a valid DLD Trakheesi permit.</div>
        <div class="clause"><strong>3. Client Registration &amp; Protection:</strong> Clients must be registered via the Sobha Connect / SOS Portal prior to experience center visits. Valid client registrations remain protected for 30 calendar days.</div>
        <div class="clause"><strong>4. Commission &amp; Tax Invoice:</strong> Commissions are disbursed within 15 business days of satisfying the release trigger and receiving a compliant UAE Federal Tax Authority (FTA) Tax Invoice bearing a valid TRN.</div>

        <div class="sig-grid" style="margin-top:16px;">
          <div class="sig-box">
            <strong>FOR &amp; ON BEHALF OF SOBHA LLC</strong>
            <div style="color:#64748b;margin-top:26px;">VP Channel Relations · Authorized Signatory</div>
          </div>
          <div class="sig-box">
            <strong>FOR &amp; ON BEHALF OF SECOND PARTY</strong>
            <div style="color:#64748b;margin-top:26px;">Managing Director / Authorized Signatory &amp; Stamp</div>
          </div>
        </div>
      </div>
      ${footerHtml(agreementType, 'Page 1 of 1')}
    </section>`;

  openHtmlInSameWindow(
    `${agreementType} — ${meta.agencyName || 'Partner'}`,
    wrapHtml(agreementType, sheet),
    {
      brandLabel: `Sobha Realty · ${agreementType}`,
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}

export function openSobhaMortgageSummary(params: {
  project: SobhaProjectProfile;
  unit: SobhaUnit;
  currency: CurrencyCode;
  buyerType: string;
  stage: 'offplan' | 'handover';
  ltvPct: number;
  loanAED: number;
  downPaymentAED: number;
  ratePct: number;
  years: number;
  monthlyAED: number;
  dldMortgageFeeAED: number;
  dbrPct: number;
}) {
  const {
    project,
    unit,
    currency,
    buyerType,
    stage,
    ltvPct,
    loanAED,
    downPaymentAED,
    ratePct,
    years,
    monthlyAED,
    dldMortgageFeeAED,
    dbrPct,
  } = params;
  const refNo = `SR-MTG-${unit.unitNo}-${new Date().getFullYear()}`;
  const sheet = `
    <section class="sheet">
      <div>
        ${headerHtml('UAE Central Bank Mortgage & Handover Financing Brief', refNo, project)}

        <div class="sec-title">1. Property &amp; Financing Profile</div>
        <div class="grid-4">
          <div class="field"><div class="field-lbl">Property</div><div class="field-val">${esc(project.name)} · ${esc(unit.unitNo)}</div></div>
          <div class="field"><div class="field-lbl">Purchase Price</div><div class="field-val mono">${esc(formatMoney(unit.priceAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Buyer Profile</div><div class="field-val">${esc(buyerType)}</div></div>
          <div class="field"><div class="field-lbl">Financing Stage</div><div class="field-val">${stage === 'offplan' ? 'Off-Plan (50% Cap)' : 'Handover / Ready'}</div></div>
        </div>

        <div class="sec-title">2. Loan Structure &amp; Monthly Repayment</div>
        <div class="grid-4">
          <div class="field"><div class="field-lbl">Loan-to-Value (LTV)</div><div class="field-val mono">${ltvPct}%</div></div>
          <div class="field"><div class="field-lbl">Bank Loan Amount</div><div class="field-val mono">${esc(formatMoney(loanAED, currency))}</div></div>
          <div class="field"><div class="field-lbl">Buyer Equity / Down</div><div class="field-val mono">${esc(formatMoney(downPaymentAED, currency))}</div></div>
          <div class="field" style="background:#F5ECDC;border-color:#D4B06A;"><div class="field-lbl">Est. Monthly Payment</div><div class="field-val mono" style="color:#8C6828;">${esc(formatMoney(monthlyAED, currency))}/mo</div></div>
        </div>

        <div class="sec-title">3. Dubai Land Department (DLD) &amp; Central Bank Compliance</div>
        <table>
          <thead>
            <tr><th>Regulatory Item</th><th>Basis</th><th class="r">Estimated Cost / Metric</th></tr>
          </thead>
          <tbody>
            <tr><td>Interest Rate &amp; Amortization Tenure</td><td>UAE Bank Standard (EIBOR + Margin)</td><td class="r mono">${ratePct.toFixed(2)}% · ${years} Years</td></tr>
            <tr><td>Debt Burden Ratio (DBR) vs 50% CBUAE Cap</td><td>Monthly Repayment / Income</td><td class="r mono"><strong>${dbrPct.toFixed(1)}% (${dbrPct <= 50 ? 'PASS' : 'EXCEEDS 50%'})</strong></td></tr>
            <tr><td>DLD Mortgage Registration Fee</td><td>0.25% of Loan Amount</td><td class="r mono">${esc(formatMoney(dldMortgageFeeAED, currency))}</td></tr>
            <tr><td>DLD Mortgage Title Deed + Trustee Fee</td><td>AED 290 + ~AED 4,200 (incl. VAT)</td><td class="r mono">${esc(formatMoney(4490, currency))}</td></tr>
            <tr><td>Separate DLD 4% Oqood / Transfer Fee</td><td>4.0% of Purchase Price</td><td class="r mono">${esc(formatMoney(Math.round(unit.priceAED * 0.04), currency))}</td></tr>
          </tbody>
        </table>

        <div class="clause" style="margin-top:12px;">
          <strong>UAE Central Bank Note:</strong> Off-plan financing is capped at <strong>50% LTV</strong> for all buyers. Buyers on Sobha's 60/40 plan typically fund 60% during construction and secure a ready-property mortgage (up to 80% LTV for expats or 85% for UAE nationals on a first property ≤ AED 5M) at handover.
        </div>
      </div>
      ${footerHtml('UAE Mortgage Financing Brief', 'Page 1 of 1')}
    </section>`;

  openHtmlInSameWindow(
    `UAE Mortgage Brief — ${unit.unitNo}`,
    wrapHtml(`UAE Mortgage Brief — ${unit.unitNo}`, sheet),
    {
      brandLabel: 'Sobha Realty · UAE Mortgage & Handover Financing',
      accentColor: '#C5A059',
      headerBg: '#0D1626',
    }
  );
}
