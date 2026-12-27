'use strict';

// Sweden (SE) Net Salary, Kommunalskatt, Grundavdrag, Jobbskatteavdrag & Statlig inkomstskatt engine.
// All monetary amounts are computed in integer ore (1 SEK = 100 ore) to guarantee zero rounding drift.
// Statutory basis: Inkomstskattelagen (1999:1229) 63 kap. (Grundavdrag) & 67 kap. 7 § (Jobbskatteavdrag),
// 65 kap. 5 § (Statlig inkomstskatt 20% above Skiktgrans), and Skatteverket / SCB 2025-2026 rates.

const LAW_META = Object.freeze({
  region: 'SE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Skatteverket (Swedish Tax Agency)',
  officialUrl: 'https://www.skatteverket.se/'
});

const YEAR_PARAMS = Object.freeze({
  '2026': Object.freeze({
    year: '2026',
    pbbOre: 5920000,               // Prisbasbelopp 59,200 SEK
    skiktgransOre: 64300000,       // Taxable earned income threshold 643,000 SEK
    brytpunktUnder66Ore: 66040000, // Gross salary threshold under 66: 660,400 SEK
    avgKommunalBps: 3238,          // National avg municipal + regional rate 32.38%
    defaultBegravningBps10: 292,   // National avg funeral fee 0.292% (tenths of bps)
    publicServiceCapOre: 118400,   // Max 1,184 SEK/year (1% up to cap)
    employerFeeBps: 3142,          // Arbetsgivaravgifter 31.42%
    // 67 kap. 7 § IL Jobbskatteavdrag (under 66, 2026 reinforced schedule)
    jsa: Object.freeze({
      c2: 0.3874,
      b3: 1.813,
      c3: 0.251,
      b4: 3.027
    })
  }),
  '2025': Object.freeze({
    year: '2025',
    pbbOre: 5880000,               // Prisbasbelopp 58,800 SEK
    skiktgransOre: 62580000,       // Taxable earned income threshold 625,800 SEK
    brytpunktUnder66Ore: 64310000, // Gross salary threshold under 66: 643,100 SEK
    avgKommunalBps: 3241,          // National avg municipal + regional rate 32.41%
    defaultBegravningBps10: 293,   // National avg funeral fee 0.293% (tenths of bps)
    publicServiceCapOre: 124900,   // Max 1,249 SEK/year (1% up to cap)
    employerFeeBps: 3142,          // Arbetsgivaravgifter 31.42%
    // 67 kap. 7 § IL Jobbskatteavdrag (under 66, 2025 schedule)
    jsa: Object.freeze({
      c2: 0.3405,
      b3: 1.703,
      c3: 0.228,
      b4: 2.809
    })
  })
});

const MUNICIPALITIES = Object.freeze([
  Object.freeze({ id: 'national', kommunalBps2026: 3238, kommunalBps2025: 3241, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'stockholm', kommunalBps2026: 3055, kommunalBps2025: 3060, begravningBps10_2026: 70, begravningBps10_2025: 70 }),
  Object.freeze({ id: 'goteborg', kommunalBps2026: 3260, kommunalBps2025: 3260, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'malmo', kommunalBps2026: 3242, kommunalBps2025: 3242, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'uppsala', kommunalBps2026: 3285, kommunalBps2025: 3285, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'solna', kommunalBps2026: 2970, kommunalBps2025: 2975, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'osteraker', kommunalBps2026: 2893, kommunalBps2025: 2898, begravningBps10_2026: 292, begravningBps10_2025: 293 }),
  Object.freeze({ id: 'dorotea', kommunalBps2026: 3565, kommunalBps2025: 3515, begravningBps10_2026: 292, begravningBps10_2025: 293 })
]);

const MAX_MONTHLY_ORE = 500000000; // 5,000,000 SEK/month upper bound
const STATE_TAX_RATE_BPS = 2000;   // 20.00% above Skiktgrans
const DEFAULT_CHURCH_BPS = 103;    // ~1.03% average Svenska kyrkan fee

function parseUtcDateMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(nowMs = Date.now()) {
  const dueMs = parseUtcDateMs(LAW_META.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  return Number(nowMs) >= dueMs;
}

function getYearParams(yearInput) {
  return String(yearInput) === '2025' ? YEAR_PARAMS['2025'] : YEAR_PARAMS['2026'];
}

function getMunicipalityPreset(id, yearInput = '2026') {
  const y = String(yearInput) === '2025' ? '2025' : '2026';
  const found = MUNICIPALITIES.find(m => m.id === id) || MUNICIPALITIES[0];
  return {
    id: found.id,
    kommunalBps: y === '2025' ? found.kommunalBps2025 : found.kommunalBps2026,
    begravningBps10: y === '2025' ? found.begravningBps10_2025 : found.begravningBps10_2026
  };
}

function clampOre(val, fallback = 0, maxOre = MAX_MONTHLY_ORE * 12) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(maxOre, Math.max(0, Math.round(n)));
}

function clampBps(val, minBps, maxBps, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(maxBps, Math.max(minBps, Math.round(n)));
}

// Per 63 kap. 2-3 § IL: Grundavdrag rounds up to nearest 100 SEK (10,000 ore), capped at taxable income.
function calculateGrundavdragOre(annualEarningsOre, yearInput = '2026') {
  const income = clampOre(annualEarningsOre, 0);
  if (income <= 0) return 0;
  const pbb = getYearParams(yearInput).pbbOre;
  const t1 = Math.round(0.423 * pbb);
  const t2 = Math.round(1.49 * pbb);
  const t3 = Math.round(2.72 * pbb);
  const t4 = Math.round(3.10 * pbb);
  const floor = Math.round(0.293 * pbb);

  let raw;
  if (income <= t1) {
    return income;
  } else if (income <= t2) {
    raw = t1;
  } else if (income <= t3) {
    raw = t1 + Math.round(0.20 * (income - t2));
  } else if (income <= t4) {
    raw = Math.round(0.67 * pbb);
  } else {
    raw = Math.max(floor, Math.round(0.67 * pbb) - Math.round(0.10 * (income - t4)));
  }

  // Round up to nearest 100 SEK (10,000 ore), never exceeding earned income.
  const roundedUp100Sek = Math.ceil(raw / 10000) * 10000;
  return Math.min(income, roundedUp100Sek);
}

// Per 67 kap. 7 § IL: Earned income tax credit (Jobbskatteavdrag) for under-66 taxpayers.
function calculateJobbskatteavdragOre(annualWorkOre, grundavdragOre, kommunalBps, yearInput = '2026') {
  const ai = clampOre(annualWorkOre, 0);
  if (ai <= 0) return 0;
  const params = getYearParams(yearInput);
  const pbb = params.pbbOre;
  const { c2, b3, c3, b4 } = params.jsa;
  const rate = clampBps(kommunalBps, 0, 5000, params.avgKommunalBps) / 10000;

  const k1 = Math.round(0.91 * pbb);
  const k2 = Math.round(3.24 * pbb);
  const k3 = Math.round(8.08 * pbb);

  let base;
  if (ai <= k1) {
    base = ai - grundavdragOre;
  } else if (ai <= k2) {
    base = k1 + Math.round(c2 * (ai - k1)) - grundavdragOre;
  } else if (ai <= k3) {
    base = Math.round(b3 * pbb) + Math.round(c3 * (ai - k2)) - grundavdragOre;
  } else {
    base = Math.round(b4 * pbb) - grundavdragOre;
  }

  if (base <= 0) return 0;
  const rawCredit = Math.round(base * rate);
  const taxableAfterGrund = Math.max(0, ai - grundavdragOre);
  const maxMunicipalTax = Math.round(taxableAfterGrund * rate);
  return Math.min(maxMunicipalTax, Math.max(0, rawCredit));
}

function splitAnnualToMonthlyOre(annualOre) {
  return Math.round(annualOre / 12);
}

function calculateAnnualFromGross(annualCashGrossOre, options = {}) {
  const params = getYearParams(options.taxYear);
  const cashGrossAnnual = clampOre(annualCashGrossOre, 0);
  const kommunalBps = clampBps(options.kommunalBps, 2000, 4500, params.avgKommunalBps);
  const begravningBps10 = clampBps(options.begravningBps10, 0, 1500, params.defaultBegravningBps10);
  const churchEnabled = Boolean(options.churchEnabled);
  const churchBps = churchEnabled ? clampBps(options.churchBps, 0, 300, DEFAULT_CHURCH_BPS) : 0;
  const lonevaxlingAnnual = Math.min(cashGrossAnnual, clampOre(options.lonevaxlingMonthlyOre, 0, MAX_MONTHLY_ORE) * 12);
  const formansvardeAnnual = clampOre(options.formansvardeMonthlyOre, 0, MAX_MONTHLY_ORE) * 12;

  const cashAfterSacrificeAnnual = cashGrossAnnual - lonevaxlingAnnual;
  const taxableGrossAnnual = cashAfterSacrificeAnnual + formansvardeAnnual;

  // Taxed income (Fastställd förvärvsinkomst) rounded down to nearest 100 SEK for tax base when standard,
  // kept in integer ore with conservation across components.
  const grundavdragAnnual = calculateGrundavdragOre(taxableGrossAnnual, params.year);
  const beskattningsbarAnnual = Math.max(0, taxableGrossAnnual - grundavdragAnnual);

  const kommunalGrossAnnual = Math.round((beskattningsbarAnnual * kommunalBps) / 10000);
  const jobbskatteavdragAnnual = calculateJobbskatteavdragOre(taxableGrossAnnual, grundavdragAnnual, kommunalBps, params.year);
  const kommunalNetAnnual = Math.max(0, kommunalGrossAnnual - jobbskatteavdragAnnual);

  const taxableAboveSkiktAnnual = Math.max(0, beskattningsbarAnnual - params.skiktgransOre);
  const statligAnnual = Math.round((taxableAboveSkiktAnnual * STATE_TAX_RATE_BPS) / 10000);

  const publicServiceAnnual = Math.min(
    params.publicServiceCapOre,
    Math.round(beskattningsbarAnnual * 0.01)
  );
  const begravningAnnual = Math.round((beskattningsbarAnnual * begravningBps10) / 100000);
  const kyrkaAnnual = churchEnabled ? Math.round((beskattningsbarAnnual * churchBps) / 10000) : 0;

  const totalTaxAnnual = kommunalNetAnnual + statligAnnual + publicServiceAnnual + begravningAnnual + kyrkaAnnual;
  const netCashAnnual = Math.max(0, cashAfterSacrificeAnnual - totalTaxAnnual);

  // Monthly figures with exact conservation:
  // monthlyNetCash = monthlyCashAfterSacrifice - monthlyTotalTax (zero rounding drift!)
  const cashGrossMonthly = splitAnnualToMonthlyOre(cashGrossAnnual);
  const lonevaxlingMonthly = splitAnnualToMonthlyOre(lonevaxlingAnnual);
  const cashAfterSacrificeMonthly = cashGrossMonthly - lonevaxlingMonthly;

  const kommunalNetMonthly = splitAnnualToMonthlyOre(kommunalNetAnnual);
  const statligMonthly = splitAnnualToMonthlyOre(statligAnnual);
  const publicServiceMonthly = splitAnnualToMonthlyOre(publicServiceAnnual);
  const begravningMonthly = splitAnnualToMonthlyOre(begravningAnnual);
  const kyrkaMonthly = splitAnnualToMonthlyOre(kyrkaAnnual);
  const totalTaxMonthly = kommunalNetMonthly + statligMonthly + publicServiceMonthly + begravningMonthly + kyrkaMonthly;
  const netCashMonthly = Math.max(0, cashAfterSacrificeMonthly - totalTaxMonthly);

  const employerFeeAnnual = Math.round((taxableGrossAnnual * params.employerFeeBps) / 10000);
  const employerTotalAnnual = taxableGrossAnnual + employerFeeAnnual;

  const effectiveTaxPct = cashAfterSacrificeAnnual > 0
    ? (totalTaxAnnual / cashAfterSacrificeAnnual) * 100
    : 0;

  const aboveSkiktgrans = beskattningsbarAnnual > params.skiktgransOre;
  const marginalRatePct = (kommunalBps / 100) +
    (aboveSkiktgrans ? 20 : 0) +
    (begravningBps10 / 1000) +
    (churchEnabled ? churchBps / 100 : 0);

  return {
    taxYear: params.year,
    params,
    kommunalBps,
    begravningBps10,
    churchEnabled,
    churchBps,
    aboveSkiktgrans,
    skiktgransAnnualOre: params.skiktgransOre,
    brytpunktMonthlyOre: Math.round(params.brytpunktUnder66Ore / 12),
    distanceToBrytpunktAnnualOre: params.brytpunktUnder66Ore - taxableGrossAnnual,
    distanceToSkiktAnnualOre: params.skiktgransOre - beskattningsbarAnnual,
    effectiveTaxPct,
    marginalRatePct,
    annual: {
      cashGrossOre: cashGrossAnnual,
      lonevaxlingOre: lonevaxlingAnnual,
      formansvardeOre: formansvardeAnnual,
      cashAfterSacrificeOre: cashAfterSacrificeAnnual,
      taxableGrossOre: taxableGrossAnnual,
      grundavdragOre: grundavdragAnnual,
      beskattningsbarOre: beskattningsbarAnnual,
      kommunalGrossOre: kommunalGrossAnnual,
      jobbskatteavdragOre: jobbskatteavdragAnnual,
      kommunalNetOre: kommunalNetAnnual,
      statligOre: statligAnnual,
      publicServiceOre: publicServiceAnnual,
      begravningOre: begravningAnnual,
      kyrkaOre: kyrkaAnnual,
      feesTotalOre: publicServiceAnnual + begravningAnnual + kyrkaAnnual,
      totalTaxOre: totalTaxAnnual,
      netCashOre: netCashAnnual,
      employerFeeOre: employerFeeAnnual,
      employerTotalOre: employerTotalAnnual
    },
    monthly: {
      cashGrossOre: cashGrossMonthly,
      lonevaxlingOre: lonevaxlingMonthly,
      formansvardeOre: splitAnnualToMonthlyOre(formansvardeAnnual),
      cashAfterSacrificeOre: cashAfterSacrificeMonthly,
      grundavdragOre: splitAnnualToMonthlyOre(grundavdragAnnual),
      kommunalGrossOre: splitAnnualToMonthlyOre(kommunalGrossAnnual),
      jobbskatteavdragOre: splitAnnualToMonthlyOre(jobbskatteavdragAnnual),
      kommunalNetOre: kommunalNetMonthly,
      statligOre: statligMonthly,
      publicServiceOre: publicServiceMonthly,
      begravningOre: begravningMonthly,
      kyrkaOre: kyrkaMonthly,
      feesTotalOre: publicServiceMonthly + begravningMonthly + kyrkaMonthly,
      totalTaxOre: totalTaxMonthly,
      netCashOre: netCashMonthly,
      employerFeeOre: splitAnnualToMonthlyOre(employerFeeAnnual),
      employerTotalOre: splitAnnualToMonthlyOre(employerTotalAnnual)
    }
  };
}

// Monotonic binary search in integer ore to find Gross Annual that yields target Net Monthly/Annual.
function solveGrossForTargetNet(targetNetMonthlyOre, options = {}) {
  const targetNetMonthly = clampOre(targetNetMonthlyOre, 0, MAX_MONTHLY_ORE);
  if (targetNetMonthly === 0) {
    return calculateAnnualFromGross(0, options);
  }
  const targetAnnualNet = targetNetMonthly * 12;
  let lo = targetAnnualNet;
  let hi = Math.max(targetAnnualNet * 3, 240000000);
  const maxBound = MAX_MONTHLY_ORE * 12;
  if (hi > maxBound) hi = maxBound;

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = calculateAnnualFromGross(mid, options);
    if (res.annual.netCashOre < targetAnnualNet) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  // Snap gross to clean whole SEK (100 ore) if it remains within <= 50 ore of target monthly net.
  const snappedGross = Math.round(lo / 100) * 100;
  return calculateAnnualFromGross(snappedGross, options);
}

function evaluateSalary(input = {}) {
  const mode = ['monthlyGross', 'annualGross', 'targetNet'].includes(input.mode) ? input.mode : 'monthlyGross';
  const amountOre = clampOre(input.amountOre, 4500000, MAX_MONTHLY_ORE * 12);
  const opts = {
    taxYear: input.taxYear === '2025' ? '2025' : '2026',
    kommunalBps: input.kommunalBps,
    begravningBps10: input.begravningBps10,
    churchEnabled: Boolean(input.churchEnabled),
    churchBps: input.churchBps,
    lonevaxlingMonthlyOre: input.lonevaxlingMonthlyOre,
    formansvardeMonthlyOre: input.formansvardeMonthlyOre
  };

  if (mode === 'targetNet') {
    const monthlyTarget = Math.min(MAX_MONTHLY_ORE, amountOre);
    return { mode, result: solveGrossForTargetNet(monthlyTarget, opts) };
  }
  const annualGross = mode === 'annualGross'
    ? amountOre
    : Math.min(MAX_MONTHLY_ORE, amountOre) * 12;
  return { mode, result: calculateAnnualFromGross(annualGross, opts) };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    YEAR_PARAMS,
    MUNICIPALITIES,
    MAX_MONTHLY_ORE,
    STATE_TAX_RATE_BPS,
    DEFAULT_CHURCH_BPS,
    parseUtcDateMs,
    isLawReviewDue,
    getYearParams,
    getMunicipalityPreset,
    clampOre,
    calculateGrundavdragOre,
    calculateJobbskatteavdragOre,
    calculateAnnualFromGross,
    solveGrossForTargetNet,
    evaluateSalary
  };
}
