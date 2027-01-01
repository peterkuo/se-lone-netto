/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.seLoneNettoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('se-lone-netto: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "se-lone-netto-2026",
    region: "SE",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-01",
    authority: "Skatteverket (Swedish Tax Agency) — Inkomstskattelagen (1999:1229) 63 kap. (Grundavdrag), 65 kap. 5 § (Statlig inkomstskatt 20% above Skiktgräns SEK 643,000 / Brytpunkt SEK 660,400 under age 66), & 67 kap. 7 § (2026 Jobbskatteavdrag max SEK 53,147 under age 66)",
    officialUrl: "https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.4.html",
    currency: "SEK",
    timeZone: "Europe/Stockholm"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'se-lone-netto-state-v2',
    mirrorV2: 'se-lone-netto-mirror-v2',
    optIn: 'se-lone-netto-optin-v2',
    optInGen: 'se-lone-netto-optingen-v2',
    lang: 'se-lone-netto-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "annualGrossSalarySek": "540000.00",
  "municipalTaxRatePct": "32.40",
  "churchMember": "false",
  "includePublicServiceFee": "true",
  "includeFuneralFee": "true",
  "annualSalaryExchangeSek": "0.00"
});

  const PRESETS = Object.freeze({
  "standard45k": {
    "annualGrossSalarySek": "540000.00",
    "municipalTaxRatePct": "32.40",
    "churchMember": "false",
    "includePublicServiceFee": "true",
    "includeFuneralFee": "true",
    "annualSalaryExchangeSek": "0.00"
  },
  "brytpunktCliff": {
    "annualGrossSalarySek": "660400.00",
    "municipalTaxRatePct": "32.40",
    "churchMember": "false",
    "includePublicServiceFee": "true",
    "includeFuneralFee": "true",
    "annualSalaryExchangeSek": "0.00"
  },
  "highEarner760k": {
    "annualGrossSalarySek": "760400.00",
    "municipalTaxRatePct": "30.55",
    "churchMember": "false",
    "includePublicServiceFee": "true",
    "includeFuneralFee": "true",
    "annualSalaryExchangeSek": "0.00"
  },
  "doroteaJsaCap": {
    "annualGrossSalarySek": "1000000.00",
    "municipalTaxRatePct": "35.65",
    "churchMember": "true",
    "includePublicServiceFee": "true",
    "includeFuneralFee": "true",
    "annualSalaryExchangeSek": "0.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeSeLoneNetto: evaluate,
    evaluateRuntimeWithDrafts
  });
});
