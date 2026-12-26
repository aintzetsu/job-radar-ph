/**
 * GATEWORK — Track 4 & Track 5 Pipeline Intelligence & PH Offer / Tax / EOR Engine (ph-comp-engine.js)
 * Houses:
 *  - #34 Auto-Ghosted Detector (14+ days silent)
 *  - #35 Conversion Funnel Analytics (Saved -> Applied -> Interviewing -> Offer + Top Sources)
 *  - #36 Résumé A/B Win-Rate Tracker
 *  - #37 Multi-Round Interview Stepper (Assessment -> Recruiter -> HM -> Paid Trial -> Final Offer)
 *  - #38 Recruiter & Contact Mini-CRM
 *  - #39 Rejection Reason & Bottleneck Logger
 *  - #40 60-Day Duplicate Application Shield
 *  - #41 Weekly Raid Retro Scorecard Modal
 *  - #42 Selective Pipeline Export (CSV / Markdown)
 *  - #43 Kanban Column Aging Dots (<3d green, 4-10d amber, >10d crimson)
 *  - #44 30-Day Closed Archive Vault helper
 *  - #45 PH Offer & Net Take-Home Comparator Modal (USD Contractor vs PH Entity/EOR)
 *  - #46 BIR 8% Self-Employed vs TRAIN Graduated Tax Toggle
 *  - #47 13th-Month, HMO & Paid-Leave Cash Equivalent Calculator
 *  - #48 Wise / Payoneer / Deel / Wire FX Spread Estimator
 *  - #49 SSS, PhilHealth & Pag-IBIG Voluntary vs Employer-Share Breakdown
 *  - #50 Hourly <-> Weekly <-> Monthly <-> Annual Live Rate Converter
 *  - #51 Night-Shift Differential (+10%) & PH Holiday Pay Simulator
 *  - #52 Personal Minimum Acceptable Rate ("Walk-Away Floor") Guard
 *  - #53 WFH Power & Fiber vs BGC/Makati Commute Cost Estimator
 *  - #54 Saved Offer History (Initial -> Counter -> Final)
 */

const WALK_AWAY_KEY = 'gatework-walkaway-php-v1';
const OFFER_HISTORY_KEY = 'gatework-offer-history-v1';
const PIPELINE_CRM_KEY = 'gatework-pipeline-crm-v1';

export const INTERVIEW_SUBROUNDS = [
  'Assessment / Test',
  'Recruiter Screen',
  'Hiring Manager',
  'Practical / Paid Trial',
  'Final Offer',
];

export const REJECTION_REASONS = [
  'Ghosted (14d+)',
  'Pay Mismatch',
  'Timezone / Shift',
  'Skill / Exp Gap',
  'Position Filled',
  'Failed Assessment',
];

export const FX_RAILS = {
  wise: { label: 'Wise USD → PHP (~0.65% spread)', spreadPct: 0.65, flatFeePhp: 45 },
  deel: { label: 'Deel Local Bank (~1.1% spread)', spreadPct: 1.1, flatFeePhp: 0 },
  payoneer: { label: 'Payoneer (~2.0% FX fee)', spreadPct: 2.0, flatFeePhp: 0 },
  paypal: { label: 'PayPal (~3.6% FX spread)', spreadPct: 3.6, flatFeePhp: 0 },
  wire: { label: 'SWIFT Bank Wire (~1.2% + ₱550)', spreadPct: 1.2, flatFeePhp: 550 },
  local_php: { label: 'Direct PH Payroll (0% FX)', spreadPct: 0, flatFeePhp: 0 },
};

function el(tag, text = '', className = '') {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
}

export function getWalkAwayFloorPhp() {
  try {
    return Math.max(0, Math.round(Number(localStorage.getItem(WALK_AWAY_KEY)) || 0));
  } catch {
    return 0;
  }
}

export function setWalkAwayFloorPhp(php) {
  const clean = Math.max(0, Math.min(2000000, Math.round(Number(php) || 0)));
  try {
    localStorage.setItem(WALK_AWAY_KEY, String(clean));
  } catch {}
  return clean;
}

/** #38, #37, #36, #39, #54 Per-Quest Extended CRM Metadata Store. */
export function getQuestCrmMeta(jobId) {
  if (!jobId) return {};
  try {
    const all = JSON.parse(localStorage.getItem(PIPELINE_CRM_KEY) || '{}') || {};
    return all[jobId] || {};
  } catch {
    return {};
  }
}

export function saveQuestCrmMeta(jobId, patch = {}) {
  if (!jobId) return {};
  try {
    const all = JSON.parse(localStorage.getItem(PIPELINE_CRM_KEY) || '{}') || {};
    all[jobId] = { ...(all[jobId] || {}), ...patch, updatedAt: new Date().toISOString() };
    localStorage.setItem(PIPELINE_CRM_KEY, JSON.stringify(all));
    return all[jobId];
  } catch {
    return patch;
  }
}

/** #46–#53 Full PH Net Take-Home & True Value Calculator for Contractor vs PH Entity/EOR. */
export function computePhOfferComparison({
  mode = 'contractor', // 'contractor' | 'ph_entity'
  amount = 1800,
  currency = 'USD', // 'USD' | 'PHP' | 'AUD' | 'EUR' | 'GBP'
  period = 'monthly', // 'hourly' | 'weekly' | 'monthly' | 'annual'
  usdRate = 58.0,
  taxRegime = '8pct', // '8pct' | 'graduated'
  fxRail = 'wise',
  nightShiftHoursPct = 0, // 0..100 (% of shift between 10PM-6AM)
  hmoMonthlyValuePhp = 3500,
  paidLeavesDays = 15,
  deMinimisPhp = 2500,
  wfhOverheadPhp = 2200, // extra AC/electricity/backup ISP
  commuteCostPhp = 0, // onsite/hybrid commute + meals
} = {}) {
  const fxMultipliers = { USD: usdRate, PHP: 1, EUR: usdRate * 1.08, GBP: usdRate * 1.27, AUD: usdRate * 0.65 };
  const fx = fxMultipliers[currency] || 1;
  let monthlyRaw = Number(amount) || 0;
  if (period === 'hourly') monthlyRaw *= 173.33;
  else if (period === 'weekly') monthlyRaw *= 4.333;
  else if (period === 'annual') monthlyRaw /= 12;

  const grossPhp = Math.max(0, Math.round(monthlyRaw * fx));
  const rail = FX_RAILS[mode === 'ph_entity' ? 'local_php' : fxRail] || FX_RAILS.wise;
  const fxLossPhp = mode === 'ph_entity' ? 0 : Math.round(grossPhp * (rail.spreadPct / 100) + rail.flatFeePhp);

  // Statutory Contributions (#49)
  let sssEmployee = 0;
  let philhealthEmployee = 0;
  let pagibigEmployee = 0;
  if (mode === 'ph_entity') {
    sssEmployee = Math.min(1350, Math.round(grossPhp * 0.045));
    philhealthEmployee = Math.min(2500, Math.round(grossPhp * 0.025));
    pagibigEmployee = 200;
  } else {
    // Voluntary self-employed PH statutory
    sssEmployee = Math.min(4500, Math.round(Math.min(grossPhp, 30000) * 0.15));
    philhealthEmployee = Math.min(5000, Math.round(Math.min(grossPhp, 100000) * 0.05));
    pagibigEmployee = 400;
  }
  const totalStatutory = sssEmployee + philhealthEmployee + pagibigEmployee;

  // Night diff (#51) & 13th month + HMO + Paid leave (#47)
  const nightDiffPhp = mode === 'ph_entity' ? Math.round(grossPhp * 0.1 * (Math.max(0, Math.min(100, nightShiftHoursPct)) / 100)) : 0;
  const thirteenthMonthAvgPhp = mode === 'ph_entity' ? Math.round(grossPhp / 12) : 0;
  const paidLeaveValuePhp = mode === 'ph_entity' ? Math.round((grossPhp / 21.75) * (paidLeavesDays / 12)) : 0;
  const hmoBenefitPhp = mode === 'ph_entity' ? Math.max(0, Math.round(hmoMonthlyValuePhp)) : -Math.max(0, Math.round(hmoMonthlyValuePhp));
  const allowancePhp = mode === 'ph_entity' ? Math.max(0, Math.round(deMinimisPhp)) : 0;

  // BIR Tax (#46: 8% flat over ₱250k/yr vs TRAIN graduated)
  let monthlyTaxPhp = 0;
  if (mode === 'contractor' && taxRegime === '8pct') {
    const annualGross = Math.max(0, (grossPhp - fxLossPhp) * 12);
    const annualTax = Math.max(0, (annualGross - 250000) * 0.08);
    monthlyTaxPhp = Math.round(annualTax / 12);
  } else {
    const taxableMonthly = Math.max(0, grossPhp + nightDiffPhp - (mode === 'ph_entity' ? totalStatutory : 0));
    if (taxableMonthly > 666667) monthlyTaxPhp = 183541.67 + (taxableMonthly - 666667) * 0.35;
    else if (taxableMonthly > 166667) monthlyTaxPhp = 33541.67 + (taxableMonthly - 166667) * 0.3;
    else if (taxableMonthly > 66667) monthlyTaxPhp = 8541.67 + (taxableMonthly - 66667) * 0.25;
    else if (taxableMonthly > 33333) monthlyTaxPhp = 1875 + (taxableMonthly - 33333) * 0.2;
    else if (taxableMonthly > 20833) monthlyTaxPhp = (taxableMonthly - 20833) * 0.15;
    monthlyTaxPhp = Math.round(monthlyTaxPhp);
  }

  const cashTakeHomePhp = Math.max(0, grossPhp + nightDiffPhp + allowancePhp - fxLossPhp - totalStatutory - monthlyTaxPhp);
  const effectiveTotalValuePhp = Math.max(
    0,
    cashTakeHomePhp + thirteenthMonthAvgPhp + paidLeaveValuePhp + (mode === 'ph_entity' ? Math.max(0, hmoBenefitPhp) : hmoBenefitPhp) - Math.round(wfhOverheadPhp) - Math.round(commuteCostPhp)
  );

  const equivHourlyUsd = Number((grossPhp / fxMultipliers.USD / 173.33).toFixed(2));
  const equivWeeklyPhp = Math.round(grossPhp / 4.333);
  const equivAnnualPhp = grossPhp * 12 + thirteenthMonthAvgPhp * 12;

  return {
    mode,
    grossPhp,
    fxLossPhp,
    sssEmployee,
    philhealthEmployee,
    pagibigEmployee,
    totalStatutory,
    monthlyTaxPhp,
    nightDiffPhp,
    thirteenthMonthAvgPhp,
    paidLeaveValuePhp,
    hmoBenefitPhp,
    allowancePhp,
    wfhOverheadPhp: Math.round(wfhOverheadPhp),
    commuteCostPhp: Math.round(commuteCostPhp),
    cashTakeHomePhp,
    effectiveTotalValuePhp,
    equivHourlyUsd,
    equivWeeklyPhp,
    equivAnnualPhp,
  };
}

/** #34, #35, #36, #39, #43, #44 Pipeline Funnel, Ghosted & Aging Intelligence. */
export function analyzePipelineAnalytics(entries = [], nowMs = Date.now()) {
  const dayMs = 86400000;
  const counts = { Saved: 0, Applied: 0, Interviewing: 0, Offer: 0, Closed: 0 };
  const ghosted = [];
  const archivedClosed = [];
  const bySource = new Map();
  const byResumeProfile = new Map();
  const rejectionTally = new Map();

  for (const e of entries) {
    if (counts[e.status] !== undefined) counts[e.status] += 1;
    const refDateStr = e.appliedAt || e.savedAt || '';
    const refTs = refDateStr ? Date.parse(refDateStr) : 0;
    const ageDays = refTs && !Number.isNaN(refTs) ? Math.max(0, Math.floor((nowMs - refTs) / dayMs)) : 0;

    if (e.status === 'Applied' && ageDays >= 14) {
      ghosted.push({ entry: e, ageDays });
    }
    if (e.status === 'Closed' && ageDays >= 30) {
      archivedClosed.push(e);
    }

    const src = e.job?.source || 'Direct';
    const srcStat = bySource.get(src) || { applied: 0, interviews: 0, offers: 0 };
    if (['Applied', 'Interviewing', 'Offer'].includes(e.status) || e.appliedAt) srcStat.applied += 1;
    if (['Interviewing', 'Offer'].includes(e.status)) srcStat.interviews += 1;
    if (e.status === 'Offer') srcStat.offers += 1;
    bySource.set(src, srcStat);

    const crm = getQuestCrmMeta(e.job?.id);
    const profName = crm.resumeProfile || e.job?.resumeProfileUsed || 'Primary Résumé';
    const pStat = byResumeProfile.get(profName) || { applied: 0, callbacks: 0 };
    if (['Applied', 'Interviewing', 'Offer'].includes(e.status) || e.appliedAt) pStat.applied += 1;
    if (['Interviewing', 'Offer'].includes(e.status)) pStat.callbacks += 1;
    byResumeProfile.set(profName, pStat);

    if (e.status === 'Closed' && crm.rejectionReason) {
      rejectionTally.set(crm.rejectionReason, (rejectionTally.get(crm.rejectionReason) || 0) + 1);
    }
  }

  const totalEntered = entries.length;
  const totalAppliedPlus = counts.Applied + counts.Interviewing + counts.Offer;
  const totalInterviewPlus = counts.Interviewing + counts.Offer;
  const applyRatePct = totalEntered ? Math.round((totalAppliedPlus / totalEntered) * 100) : 0;
  const callbackRatePct = totalAppliedPlus ? Math.round((totalInterviewPlus / totalAppliedPlus) * 100) : 0;
  const offerRatePct = totalInterviewPlus ? Math.round((counts.Offer / totalInterviewPlus) * 100) : 0;

  const topSources = [...bySource.entries()]
    .filter(([, s]) => s.applied > 0)
    .sort((a, b) => b[1].interviews - a[1].interviews || b[1].applied - a[1].applied)
    .slice(0, 5)
    .map(([name, s]) => ({ name, ...s, ratePct: Math.round((s.interviews / Math.max(1, s.applied)) * 100) }));

  const resumeAb = [...byResumeProfile.entries()]
    .filter(([, s]) => s.applied > 0)
    .map(([name, s]) => ({ name, ...s, ratePct: Math.round((s.callbacks / Math.max(1, s.applied)) * 100) }));

  const topBottleneck = [...rejectionTally.entries()].sort((a, b) => b[1] - a[1])[0] || null;

  return {
    counts,
    totalEntered,
    totalAppliedPlus,
    totalInterviewPlus,
    applyRatePct,
    callbackRatePct,
    offerRatePct,
    ghosted,
    archivedClosedCount: archivedClosed.length,
    topSources,
    resumeAb,
    topBottleneck,
  };
}

/** #40 60-Day Duplicate Application Shield Check. */
export function findRecentDuplicateApplication(job, entries = [], windowDays = 60, nowMs = Date.now()) {
  if (!job?.company || !job?.title) return null;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const targetCo = norm(job.company);
  const targetTitle = norm(job.title);
  if (!targetCo || !targetTitle) return null;
  for (const e of entries) {
    if (!e?.job || e.job.id === job.id) continue;
    if (norm(e.job.company) !== targetCo) continue;
    const otherTitle = norm(e.job.title);
    if (otherTitle !== targetTitle && !otherTitle.includes(targetTitle) && !targetTitle.includes(otherTitle)) continue;
    const ts = Date.parse(e.appliedAt || e.savedAt || '') || nowMs;
    const daysAgo = Math.max(0, Math.floor((nowMs - ts) / 86400000));
    if (daysAgo <= windowDays) {
      return { entry: e, daysAgo };
    }
  }
  return null;
}

/** #42 Selective Pipeline Export to Clean CSV or Markdown. */
export function exportPipelineSlice(entries = [], format = 'markdown', title = 'GATEWORK Pipeline Export') {
  if (format === 'csv') {
    const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replaceAll('"', '""')}"`;
    const head = ['Title', 'Company', 'Status', 'Source', 'Applied Date', 'Sub-Round', 'Recruiter', 'Notes', 'URL'].join(',');
    const rows = entries.map(e => {
      const crm = getQuestCrmMeta(e.job?.id);
      return [
        e.job?.title, e.job?.company, e.status, e.job?.source, e.appliedAt || e.savedAt || '',
        crm.subRound || '', crm.recruiterName || '', e.notes || '', e.job?.url || '',
      ].map(esc).join(',');
    });
    return { mime: 'text/csv;charset=utf-8', ext: 'csv', content: [head, ...rows].join('\n') };
  }
  const lines = [
    `# ${title}`,
    `_Exported ${new Date().toISOString().slice(0, 10)} · ${entries.length} quests_`,
    '',
    '| Role | Company | Stage | Round / Contact | Applied | Notes |',
    '|---|---|---|---|---|---|',
    ...entries.map(e => {
      const crm = getQuestCrmMeta(e.job?.id);
      const clean = s => String(s || '—').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
      return `| ${clean(e.job?.title)} | ${clean(e.job?.company)} | **${clean(e.status)}** | ${clean([crm.subRound, crm.recruiterName].filter(Boolean).join(' · '))} | ${clean(e.appliedAt || e.savedAt)} | ${clean(e.notes)} |`;
    }),
  ];
  return { mime: 'text/markdown;charset=utf-8', ext: 'md', content: lines.join('\n') };
}

/** #45–#54 Interactive PH Offer & Net Take-Home Comparator Modal. */
export function openPhOfferComparatorModal({ notify = () => {} } = {}) {
  let dlg = document.getElementById('sl-ph-offer-comparator-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'sl-ph-offer-comparator-dialog';
    dlg.className = 'sl-console-dialog sl-offer-comp-dialog';
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
  }

  let offerA = {
    label: 'Offer A · Foreign USD Contractor',
    mode: 'contractor',
    amount: 1600,
    currency: 'USD',
    period: 'monthly',
    taxRegime: '8pct',
    fxRail: 'wise',
    nightShiftHoursPct: 50,
    hmoMonthlyValuePhp: 2800,
    wfhOverheadPhp: 2200,
    commuteCostPhp: 0,
  };
  let offerB = {
    label: 'Offer B · PH Entity / EOR (HMO + 13th Mo)',
    mode: 'ph_entity',
    amount: 75000,
    currency: 'PHP',
    period: 'monthly',
    taxRegime: 'graduated',
    fxRail: 'local_php',
    nightShiftHoursPct: 50,
    hmoMonthlyValuePhp: 3800,
    paidLeavesDays: 15,
    deMinimisPhp: 2500,
    wfhOverheadPhp: 1200,
    commuteCostPhp: 3500,
  };
  let usdRate = 58.0;
  let floorPhp = getWalkAwayFloorPhp();
  let offerHistory = [];
  try { offerHistory = JSON.parse(localStorage.getItem(OFFER_HISTORY_KEY) || '[]') || []; } catch {}

  function render() {
    const resA = computePhOfferComparison({ ...offerA, usdRate });
    const resB = computePhOfferComparison({ ...offerB, usdRate });
    const winnerA = resA.effectiveTotalValuePhp >= resB.effectiveTotalValuePhp;
    const diffPhp = Math.abs(resA.effectiveTotalValuePhp - resB.effectiveTotalValuePhp);

    const shell = el('div', '', 'sl-console-shell');
    const head = el('div', '', 'sl-console-head');
    head.append(
      el('span', '⚖️', 'sl-diamond'),
      el('strong', 'PH OFFER & NET TAKE-HOME COMPARATOR (CONTRACTOR USD VS. PH ENTITY / EOR)'),
      el('kbd', `1 USD = ₱${usdRate}`)
    );

    const body = el('div', '', 'sl-gear-body');

    // Walk-Away Floor + USD Rate Top Bar (#50, #52)
    const topControls = el('div', '', 'sl-offer-top-controls');
    const fxLbl = el('label', 'USD→PHP FX: ');
    const fxIn = document.createElement('input');
    fxIn.type = 'number';
    fxIn.step = '0.25';
    fxIn.value = String(usdRate);
    fxIn.style.width = '78px';
    fxIn.addEventListener('change', () => { usdRate = Math.max(40, Math.min(80, Number(fxIn.value) || 58)); render(); });
    fxLbl.append(fxIn);

    const floorLbl = el('label', 'Walk-Away Net Floor (₱/mo): ');
    const floorIn = document.createElement('input');
    floorIn.type = 'number';
    floorIn.step = '2500';
    floorIn.value = String(floorPhp);
    floorIn.style.width = '105px';
    floorIn.addEventListener('change', () => {
      floorPhp = setWalkAwayFloorPhp(floorIn.value);
      notify(floorPhp ? `Walk-Away Floor set to ₱${floorPhp.toLocaleString()}/mo` : 'Walk-Away Floor cleared');
      render();
    });
    floorLbl.append(floorIn);

    const verdict = el(
      'span',
      `${winnerA ? '🏆 Offer A' : '🏆 Offer B'} wins by +₱${diffPhp.toLocaleString()}/mo true net value`,
      'job-tag match'
    );
    topControls.append(fxLbl, floorLbl, verdict);
    body.append(topControls);

    const cols = el('div', '', 'sl-offer-comp-grid');
    const makeColumn = (cfg, res, isWin) => {
      const belowFloor = floorPhp > 0 && res.cashTakeHomePhp < floorPhp;
      const card = el('div', '', `sl-gear-card${isWin ? ' is-equipped' : ''}`);
      card.append(
        el('strong', `${isWin ? '🏆 ' : ''}${cfg.label}`),
        ...(belowFloor ? [el('span', `⚠ Below your ₱${floorPhp.toLocaleString()} Walk-Away Floor!`, 'job-tag warn')] : [])
      );

      const form = el('div', '', 'sl-offer-fields');
      const modeSel = document.createElement('select');
      for (const [v, t] of [['contractor', '🌐 Independent Contractor (Self-Employed)'], ['ph_entity', '🇵🇭 PH Entity / EOR (13th Mo + HMO)']]) {
        const o = new Option(t, v);
        o.selected = cfg.mode === v;
        modeSel.append(o);
      }
      modeSel.addEventListener('change', () => {
        cfg.mode = modeSel.value;
        if (cfg.mode === 'ph_entity') { cfg.taxRegime = 'graduated'; cfg.fxRail = 'local_php'; }
        else { cfg.taxRegime = '8pct'; cfg.fxRail = 'wise'; }
        render();
      });

      const amtRow = el('div', '', 'sl-offer-inline');
      const amtIn = document.createElement('input');
      amtIn.type = 'number';
      amtIn.value = String(cfg.amount);
      amtIn.style.width = '100px';
      amtIn.addEventListener('change', () => { cfg.amount = Math.max(0, Number(amtIn.value) || 0); render(); });

      const curSel = document.createElement('select');
      for (const c of ['USD', 'PHP', 'AUD', 'EUR', 'GBP']) {
        const o = new Option(c, c);
        o.selected = cfg.currency === c;
        curSel.append(o);
      }
      curSel.addEventListener('change', () => { cfg.currency = curSel.value; render(); });

      const perSel = document.createElement('select');
      for (const [v, t] of [['hourly', '/ hour'], ['weekly', '/ week'], ['monthly', '/ month'], ['annual', '/ year']]) {
        const o = new Option(t, v);
        o.selected = cfg.period === v;
        perSel.append(o);
      }
      perSel.addEventListener('change', () => { cfg.period = perSel.value; render(); });
      amtRow.append(amtIn, curSel, perSel);

      const taxSel = document.createElement('select');
      for (const [v, t] of [['8pct', 'BIR 8% Flat (over ₱250k/yr)'], ['graduated', 'TRAIN Graduated Tax Table']]) {
        const o = new Option(t, v);
        o.selected = cfg.taxRegime === v;
        taxSel.append(o);
      }
      taxSel.disabled = cfg.mode === 'ph_entity';
      taxSel.addEventListener('change', () => { cfg.taxRegime = taxSel.value; render(); });

      const railSel = document.createElement('select');
      for (const [k, info] of Object.entries(FX_RAILS)) {
        const o = new Option(info.label, k);
        o.selected = cfg.fxRail === k;
        railSel.append(o);
      }
      railSel.disabled = cfg.mode === 'ph_entity';
      railSel.addEventListener('change', () => { cfg.fxRail = railSel.value; render(); });

      form.append(modeSel, amtRow, taxSel, railSel);

      const breakdown = el('div', '', 'sl-offer-breakdown');
      const lines = [
        ['Gross Monthly (PHP)', `₱${res.grossPhp.toLocaleString()}`],
        ['Rate Equivalents', `$${res.equivHourlyUsd}/hr · ₱${res.equivWeeklyPhp.toLocaleString()}/wk · ₱${res.equivAnnualPhp.toLocaleString()}/yr`],
        ['BIR Monthly Tax', `-₱${res.monthlyTaxPhp.toLocaleString()}`],
        ['SSS + PhilHealth + Pag-IBIG', `-₱${res.totalStatutory.toLocaleString()} (SSS ₱${res.sssEmployee} · PHIC ₱${res.philhealthEmployee} · HDMF ₱${res.pagibigEmployee})`],
        ['FX Spread & Payout Fees', `-₱${res.fxLossPhp.toLocaleString()}`],
        ...(cfg.mode === 'ph_entity'
          ? [
              ['+10% Night-Shift Diff', `+₱${res.nightDiffPhp.toLocaleString()}`],
              ['13th-Month Pro-Rata + Leaves + HMO', `+₱${(res.thirteenthMonthAvgPhp + res.paidLeaveValuePhp + res.hmoBenefitPhp).toLocaleString()}/mo value`],
            ]
          : [['Self-Paid HMO Reserve', `-₱${Math.abs(res.hmoBenefitPhp).toLocaleString()}/mo`]]),
        ['WFH Power/ISP + Commute Overhead', `-₱${(res.wfhOverheadPhp + res.commuteCostPhp).toLocaleString()}`],
        ['💵 Monthly Cash Take-Home', `₱${res.cashTakeHomePhp.toLocaleString()}/mo`],
        ['✦ True Monthly Total Value', `₱${res.effectiveTotalValuePhp.toLocaleString()}/mo`],
      ];
      for (const [k, v] of lines) {
        const row = el('div', '', 'sl-offer-line');
        row.append(el('span', k), el('strong', v));
        breakdown.append(row);
      }

      const logOfferBtn = el('button', '💾 Log Offer Snapshot', 'mini-pill');
      logOfferBtn.type = 'button';
      logOfferBtn.addEventListener('click', () => {
        offerHistory.unshift({
          savedAt: new Date().toISOString().slice(0, 10),
          label: `${cfg.amount} ${cfg.currency}/${cfg.period} (${cfg.mode === 'ph_entity' ? 'PH EOR' : 'Contractor'})`,
          cashNet: res.cashTakeHomePhp,
          trueValue: res.effectiveTotalValuePhp,
        });
        offerHistory = offerHistory.slice(0, 8);
        try { localStorage.setItem(OFFER_HISTORY_KEY, JSON.stringify(offerHistory)); } catch {}
        notify('Saved offer snapshot to history!');
        render();
      });

      card.append(form, breakdown, logOfferBtn);
      return card;
    };

    cols.append(makeColumn(offerA, resA, winnerA), makeColumn(offerB, resB, !winnerA));
    body.append(cols);

    if (offerHistory.length) {
      const histBox = el('div', '', 'sl-shop-inventory-bar');
      histBox.textContent = `SAVED OFFERS: ${offerHistory.map(h => `${h.label} → Net ₱${h.cashNet.toLocaleString()} (True ₱${h.trueValue.toLocaleString()})`).join('  |  ')}`;
      body.append(histBox);
    }

    const foot = el('div', '', 'sl-console-foot');
    const closeBtn = el('button', 'Close', 'primary');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => dlg.close());
    foot.append(el('span', 'Includes PH TRAIN Law vs 8% Self-Employed BIR option, 13th-month pay, HMO, & FX rail spreads.'), closeBtn);

    shell.append(head, body, foot);
    dlg.replaceChildren(shell);
  }

  render();
  if (!dlg.open) dlg.showModal();
}

/** #41 Weekly Raid Retro & Pipeline Funnel Analytics Modal (#34, #35, #36, #39, #41, #42). */
export function openWeeklyRetroAndFunnelModal({
  entries = [],
  xp = 0,
  gold = 0,
  notify = () => {},
  onFollowUp = null,
} = {}) {
  let dlg = document.getElementById('sl-funnel-retro-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'sl-funnel-retro-dialog';
    dlg.className = 'sl-console-dialog sl-gear-dialog';
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
  }

  const stats = analyzePipelineAnalytics(entries);
  const shell = el('div', '', 'sl-console-shell');
  const head = el('div', '', 'sl-console-head');
  head.append(
    el('span', '📊', 'sl-diamond'),
    el('strong', 'HUNTER FUNNEL ANALYTICS · GHOSTED RADAR & WEEKLY RAID RETRO'),
    el('kbd', `${entries.length} QUESTS`)
  );

  const body = el('div', '', 'sl-gear-body');
  const kpis = el('div', '', 'sl-admin-kpis');
  for (const [lbl, val, sub] of [
    ['Apply Conversion', `${stats.applyRatePct}%`, `${stats.totalAppliedPlus} of ${stats.totalEntered} saved quests applied`],
    ['Interview Callback %', `${stats.callbackRatePct}%`, `${stats.totalInterviewPlus} reached Boss Interview`],
    ['Offer Win Rate', `${stats.offerRatePct}%`, `${stats.counts.Offer} Offers claimed`],
    ['Ghosted (14d+ Silent)', String(stats.ghosted.length), stats.ghosted.length ? 'Ready for 1-click Follow-Up' : 'Zero stale applications!'],
    ['30d+ Closed Vault', String(stats.archivedClosedCount), stats.topBottleneck ? `Top blocker: ${stats.topBottleneck[0]}` : 'No bottlenecks logged'],
  ]) {
    const box = el('div', '', 'sl-admin-kpi');
    box.append(el('span', lbl), el('strong', val), el('small', sub));
    kpis.append(box);
  }
  body.append(kpis);

  if (stats.topSources.length) {
    const srcSec = el('div', '', 'sl-shop-inventory-bar');
    srcSec.textContent = `TOP CONVERTING SOURCES: ${stats.topSources.map(s => `${s.name} (${s.interviews}/${s.applied} callbacks · ${s.ratePct}%)`).join('  ·  ')}`;
    body.append(srcSec);
  }

  if (stats.resumeAb.length) {
    const abSec = el('div', '', 'sl-shop-inventory-bar');
    abSec.textContent = `RÉSUMÉ A/B WIN-RATES: ${stats.resumeAb.map(r => `${r.name}: ${r.ratePct}% callback (${r.callbacks}/${r.applied})`).join('  ·  ')}`;
    body.append(abSec);
  }

  if (stats.ghosted.length) {
    const ghostWrap = el('div', '', 'sl-instant-dungeon-results');
    ghostWrap.append(el('strong', `👻 AUTO-GHOSTED DETECTOR — ${stats.ghosted.length} APPLIED QUESTS SILENT FOR 14+ DAYS:`));
    for (const { entry, ageDays } of stats.ghosted.slice(0, 6)) {
      const row = el('div', '', 'sl-inst-job-row');
      const m = el('div', '', 'sl-inst-job-meta');
      m.append(el('strong', `${entry.job?.title} — ${entry.job?.company}`), el('small', `Silent for ${ageDays} days since Applied`));
      const bumpBtn = el('button', '✉ Follow-Up Bump', 'primary mini-pill');
      bumpBtn.type = 'button';
      bumpBtn.addEventListener('click', () => {
        dlg.close();
        onFollowUp?.(entry.job);
      });
      row.append(m, bumpBtn);
      ghostWrap.append(row);
    }
    body.append(ghostWrap);
  }

  // Selective Export Buttons (#42)
  const expRow = el('div', '', 'sl-gear-filter-row');
  const dl = (slice, fmt, slug) => {
    const out = exportPipelineSlice(slice, fmt, `GATEWORK — ${slug}`);
    const blob = new Blob([out.content], { type: out.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gatework-${slug.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${out.ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exported ${slice.length} quests as .${out.ext}`);
  };
  for (const [label, fn] of [
    ['⬇ Export Active Interviews (.md)', () => dl(entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer'), 'markdown', 'Active Interviews')],
    ['⬇ Export Applied Log (.csv)', () => dl(entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)), 'csv', 'Applied Work Search Log')],
    ['⬇ Export Full Pipeline (.md)', () => dl(entries, 'markdown', 'Full Quest Pipeline')],
  ]) {
    const b = el('button', label, 'mini-pill');
    b.type = 'button';
    b.addEventListener('click', fn);
    expRow.append(b);
  }
  body.append(expRow);

  const foot = el('div', '', 'sl-console-foot');
  const closeBtn = el('button', 'Close', 'primary');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dlg.close());
  foot.append(el('span', `Hunter Standing: ${xp.toLocaleString()} XP · ${gold.toLocaleString()} G`), closeBtn);

  shell.append(head, body, foot);
  dlg.replaceChildren(shell);
  if (!dlg.open) dlg.showModal();
}
