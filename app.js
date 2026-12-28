'use strict';

(() => {
  const el = id => document.getElementById(id);
  const STORAGE_KEY = 'se-lone-netto.state.v1';
  const LANG_KEY = 'se-lone-netto.language';
  const DEFAULT_SALARY_ORE = 4500000; // 45,000 SEK/month

  const languageSelect = el('language');
  const dialog = document.querySelector('dialog');
  const toastEl = el('toast');
  let toastTimer = 0;

  function showToast(message, undoFn = null, undoLabel = 'Undo', durationMs = 2600) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.replaceChildren();
    const span = document.createElement('span');
    span.textContent = String(message ?? '');
    toastEl.append(span);
    if (typeof undoFn === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = undoLabel;
      btn.onclick = () => {
        hideToast();
        undoFn();
      };
      toastEl.append(btn);
    }
    if (typeof toastEl.showPopover === 'function') {
      try { if (toastEl.matches(':popover-open')) toastEl.hidePopover(); } catch {}
      try { toastEl.showPopover(); } catch {}
    }
    toastEl.classList.add('show');
    toastTimer = setTimeout(hideToast, undoFn ? 4200 : durationMs);
  }

  function hideToast() {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.classList.remove('show');
    if (typeof toastEl.hidePopover === 'function') {
      try { if (toastEl.matches(':popover-open')) toastEl.hidePopover(); } catch {}
    }
  }

  function defaultState() {
    return {
      taxYear: '2026',
      mode: 'monthlyGross',
      amountOre: DEFAULT_SALARY_ORE,
      municipalityId: 'national',
      kommunalBps: 3238,
      begravningBps10: 292,
      churchEnabled: false,
      churchBps: 103,
      lonevaxlingMonthlyOre: 0,
      formansvardeMonthlyOre: 0,
      showEmployer: false,
      activeTab: 'calc'
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        ...base,
        taxYear: parsed.taxYear === '2025' ? '2025' : '2026',
        mode: ['monthlyGross', 'annualGross', 'targetNet'].includes(parsed.mode) ? parsed.mode : 'monthlyGross',
        amountOre: clampOre(parsed.amountOre, DEFAULT_SALARY_ORE, MAX_MONTHLY_ORE * 12),
        municipalityId: typeof parsed.municipalityId === 'string' ? parsed.municipalityId : 'national',
        kommunalBps: clampBps(parsed.kommunalBps, 2000, 4500, 3238),
        begravningBps10: clampBps(parsed.begravningBps10, 0, 1500, 292),
        churchEnabled: Boolean(parsed.churchEnabled),
        churchBps: clampBps(parsed.churchBps, 0, 300, 103),
        lonevaxlingMonthlyOre: clampOre(parsed.lonevaxlingMonthlyOre, 0, MAX_MONTHLY_ORE),
        formansvardeMonthlyOre: clampOre(parsed.formansvardeMonthlyOre, 0, MAX_MONTHLY_ORE),
        showEmployer: Boolean(parsed.showEmployer),
        activeTab: parsed.activeTab === 'breakdown' ? 'breakdown' : 'calc'
      };
    } catch {
      return base;
    }
  }

  let state = loadState();
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function currentText() {
    return messages[currentLang()] || messages.en;
  }

  function formatSek(ore, lang = currentLang()) {
    const sek = Math.round(ore / 100);
    try {
      return new Intl.NumberFormat(lang === 'sv' ? 'sv-SE' : 'en-SE', {
        maximumFractionDigits: 0
      }).format(sek) + ' kr';
    } catch {
      return String(sek).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';
    }
  }

  function formatPct(pct, decimals = 1, lang = currentLang()) {
    const fixed = Number(pct).toFixed(decimals);
    return (lang === 'sv' ? fixed.replace('.', ',') : fixed) + ' %';
  }

  function parseAmountSekToOre(raw) {
    const cleaned = String(raw ?? '').replace(/[\s\u00A0krKR]/g, '').replace(',', '.');
    if (!cleaned) return 0;
    const val = Number.parseFloat(cleaned);
    if (!Number.isFinite(val) || val < 0) return 0;
    return clampOre(Math.round(val * 100), 0, MAX_MONTHLY_ORE * 12);
  }

  function parsePercentToBps(raw, minBps, maxBps, fallback, scale = 100) {
    const cleaned = String(raw ?? '').replace(/[%\s]/g, '').replace(',', '.');
    const val = Number.parseFloat(cleaned);
    if (!Number.isFinite(val)) return fallback;
    return clampBps(Math.round(val * scale), minBps, maxBps, fallback);
  }

  // Initialize language selector inside Help dialog.
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  const MUNI_LABEL_KEYS = {
    national: 'muniNational',
    stockholm: 'muniStockholm',
    goteborg: 'muniGoteborg',
    malmo: 'muniMalmo',
    uppsala: 'muniUppsala',
    solna: 'muniSolna',
    osteraker: 'muniOsteraker',
    dorotea: 'muniDorotea',
    custom: 'muniCustom'
  };

  function populateMunicipalities(t) {
    const select = el('municipality');
    const prev = state.municipalityId;
    select.replaceChildren();
    for (const [id, key] of Object.entries(MUNI_LABEL_KEYS)) {
      let label = t[key];
      if (id !== 'custom') {
        const preset = getMunicipalityPreset(id, state.taxYear);
        const pct = (preset.kommunalBps / 100).toFixed(2);
        const pctText = currentLang() === 'sv' ? pct.replace('.', ',') : pct;
        label = `${label} (${pctText}%)`;
      }
      select.add(new Option(label, id));
    }
    select.value = Object.hasOwn(MUNI_LABEL_KEYS, prev) ? prev : 'national';
  }

  function syncInputsFromState() {
    el('year2026').classList.toggle('is-selected', state.taxYear === '2026');
    el('year2025').classList.toggle('is-selected', state.taxYear === '2025');
    el('modeMonthlyGross').classList.toggle('is-selected', state.mode === 'monthlyGross');
    el('modeAnnualGross').classList.toggle('is-selected', state.mode === 'annualGross');
    el('modeTargetNet').classList.toggle('is-selected', state.mode === 'targetNet');

    el('salaryInput').value = String(state.amountOre / 100);
    el('municipalRate').value = (state.kommunalBps / 100).toFixed(2);
    el('churchToggle').checked = state.churchEnabled;
    el('churchRate').value = (state.churchBps / 100).toFixed(2);
    el('churchRate').disabled = !state.churchEnabled;
    el('begravningRate').value = (state.begravningBps10 / 1000).toFixed(3);
    el('lonevaxlingInput').value = String(Math.round(state.lonevaxlingMonthlyOre / 100));
    el('formanInput').value = String(Math.round(state.formansvardeMonthlyOre / 100));
    el('employerToggle').checked = state.showEmployer;
    el('municipality').value = Object.hasOwn(MUNI_LABEL_KEYS, state.municipalityId) ? state.municipalityId : 'custom';

    const presetMap = { preset35k: 3500000, preset45k: 4500000, preset55k: 5500000, preset70k: 7000000 };
    for (const [id, ore] of Object.entries(presetMap)) {
      el(id).classList.toggle('is-selected', state.mode === 'monthlyGross' && state.amountOre === ore);
    }
  }

  function setTab(tab) {
    state.activeTab = tab === 'breakdown' ? 'breakdown' : 'calc';
    const isCalc = state.activeTab === 'calc';
    el('tabCalc').setAttribute('aria-selected', String(isCalc));
    el('tabBreakdown').setAttribute('aria-selected', String(!isCalc));
    el('panelCalc').classList.toggle('is-active', isCalc);
    el('panelBreakdown').classList.toggle('is-active', !isCalc);
    saveState();
  }

  function render() {
    const lang = currentLang();
    const t = currentText();
    const { result } = evaluateSalary(state);
    const { monthly: m, annual: y } = result;

    // Salary label depends on mode
    const labelKey = state.mode === 'annualGross'
      ? 'salaryLabelAnnual'
      : state.mode === 'targetNet'
        ? 'salaryLabelTargetNet'
        : 'salaryLabelMonthly';
    el('salaryLabel').dataset.text = labelKey;
    el('salaryLabel').textContent = t[labelKey];

    // Check LAW_META.reviewDue (R130): show low-key yellow banner if expired while keeping tool open.
    const lawBanner = el('lawNoticeBanner');
    if (isLawReviewDue()) {
      lawBanner.hidden = false;
      lawBanner.textContent = t.lawReviewBanner.replace('{taxYear}', LAW_META.taxYear);
    } else {
      lawBanner.hidden = true;
    }

    const limits = {
  "salaryInput": [
    0,
    5000000,
    2
  ],
  "municipalRate": [
    20,
    45,
    2
  ],
  "churchRate": [
    0,
    3,
    2
  ],
  "begravningRate": [
    0,
    1.5,
    3
  ],
  "lonevaxlingInput": [
    0,
    5000000,
    2
  ],
  "formanInput": [
    0,
    5000000,
    2
  ]
};
    if (state.mode === 'annualGross') limits.salaryInput[1] *= 12;
    let fieldError = '';
    for (const [id, [min, max, digits]] of Object.entries(limits)) {
      const input = el(id);
      const value = input.value.trim().replace(',', '.');
      const invalid = !input.disabled && (!/^\d+(?:\.\d+)?$/.test(value)
        || (value.split('.')[1]?.length || 0) > digits || Number(value) < min || Number(value) > max);
      input.setAttribute('aria-invalid', String(invalid));
      if (invalid && !fieldError) {
        const label = input.labels?.[0]?.textContent.trim() || id;
        const hint = document.documentElement.lang.startsWith('en') ? 'Check' : 'Kontrollera fältet';
        fieldError = hint + ' · ' + label + ' · ' + min + '–' + max + (digits ? ' · Δ ' + 10 ** -digits : ' · Δ 1');
      }
    }
    const amountIssue = Boolean(fieldError || result.unreachable);
    document.body.classList.toggle('amount-blocked', amountIssue);
    el('amountError').hidden = !amountIssue;
    for (const button of document.querySelectorAll('#copySummary,#copyBtn,#copySummaryBtn,#exportCsv,#exportCsvBtn,#printBtn,#tabPayslip,#tabSchedule,#tabBreakdown')) button.disabled = amountIssue;
    if (amountIssue) {
      el('amountError').textContent = fieldError || (document.documentElement.lang.startsWith('sv') ? "Kontrollera beloppet. Högsta bruttolön är 5 000 000 kr/mån eller 60 000 000 kr/år. Inget resultat inom gränsen." : "Check the amount. No result within the gross limit of SEK 5,000,000/month or 60,000,000/year.");
      for (const item of document.querySelectorAll('#heroOutput,#mhValue,#mNet,#valNet,#grossMonthlyOut,#netMonthly')) item.textContent = '—';
      lastRenderedResult = null;
      return;
    }
    // Hero KPIs
    el('netMonthly').textContent = formatSek(m.netCashOre, lang);
    const reverse = state.mode === 'targetNet';
    document.querySelector('.mobile-net-label').textContent = reverse ? t.grossMonthlyLabel : t.netMonthlyLabel;
    el('mobileNetOut').textContent = formatSek(reverse ? m.cashGrossOre : m.netCashOre, lang);
    el('preset35k').parentElement.hidden = state.mode !== 'monthlyGross';
    el('mobileNetSub').textContent = `${formatPct(result.effectiveTaxPct, 1, lang)} →`;
    el('grossMonthlyOut').textContent = formatSek(m.cashGrossOre, lang);
    el('netAnnualOut').textContent = formatSek(y.netCashOre, lang);
    el('effectiveTaxOut').textContent = formatPct(result.effectiveTaxPct, 1, lang);
    el('marginalTaxOut').textContent = formatPct(result.marginalRatePct, 1, lang);

    // Split bar percentages
    const denom = Math.max(1, y.cashAfterSacrificeOre);
    const netPct = Math.max(0, Math.min(100, (y.netCashOre / denom) * 100));
    const muniPct = Math.max(0, Math.min(100, (y.kommunalNetOre / denom) * 100));
    const statePct = Math.max(0, Math.min(100, (y.statligOre / denom) * 100));
    const feesPct = Math.max(0, 100 - netPct - muniPct - statePct);

    el('barNet').style.width = netPct.toFixed(2) + '%';
    el('barMuni').style.width = muniPct.toFixed(2) + '%';
    el('barState').style.width = statePct.toFixed(2) + '%';
    el('barFees').style.width = feesPct.toFixed(2) + '%';

    el('pctNetOut').textContent = Math.round(netPct) + '%';
    el('pctMuniOut').textContent = Math.round(muniPct) + '%';
    el('pctStateOut').textContent = Math.round(statePct) + '%';
    el('pctFeesOut').textContent = Math.round(feesPct) + '%';

    // Skiktgräns progress meter
    const skiktRatio = y.beskattningsbarOre > 0
      ? Math.min(100, (y.beskattningsbarOre / result.skiktgransAnnualOre) * 100)
      : 0;
    const skiktFill = el('skiktFill');
    skiktFill.style.width = skiktRatio.toFixed(1) + '%';
    skiktFill.classList.toggle('is-warn', result.aboveSkiktgrans);

    const skiktBadge = el('skiktBadge');
    skiktBadge.classList.toggle('is-ok', !result.aboveSkiktgrans);
    skiktBadge.classList.toggle('is-warn', result.aboveSkiktgrans);
    skiktBadge.textContent = result.aboveSkiktgrans ? t.skiktAbove : t.skiktBelow;

    if (result.aboveSkiktgrans) {
      const excess = y.beskattningsbarOre - result.skiktgransAnnualOre;
      el('skiktDesc').textContent = t.skiktAboveDesc
        .replace('{excess}', formatSek(excess, lang))
        .replace('{skikt}', formatSek(result.skiktgransAnnualOre, lang));
    } else {
      const annualRoom = Math.max(0, result.distanceToBrytpunktAnnualOre);
      const monthlyRoom = Math.round(annualRoom / 12);
      el('skiktDesc').textContent = t.skiktBelowDesc
        .replace('{room}', formatSek(monthlyRoom, lang))
        .replace('{annual}', formatSek(annualRoom, lang))
        .replace('{brytpunkt}', formatSek(result.brytpunktMonthlyOre, lang));
    }

    // Breakdown table
    el('printYearMeta').textContent = `SE · ${result.taxYear} · ${(result.kommunalBps / 100).toFixed(2)}%`;
    el('mGross').textContent = formatSek(m.cashGrossOre, lang);
    el('yGross').textContent = formatSek(y.cashGrossOre, lang);

    el('rowLonevaxling').hidden = y.lonevaxlingOre <= 0;
    el('mLonevaxling').textContent = '−' + formatSek(m.lonevaxlingOre, lang);
    el('yLonevaxling').textContent = '−' + formatSek(y.lonevaxlingOre, lang);

    el('rowForman').hidden = y.formansvardeOre <= 0;
    el('mForman').textContent = '+' + formatSek(m.formansvardeOre, lang);
    el('yForman').textContent = '+' + formatSek(y.formansvardeOre, lang);

    el('mGrund').textContent = formatSek(m.grundavdragOre, lang);
    el('yGrund').textContent = formatSek(y.grundavdragOre, lang);

    el('mKommunalGross').textContent = formatSek(m.kommunalGrossOre, lang);
    el('yKommunalGross').textContent = formatSek(y.kommunalGrossOre, lang);

    el('mJsa').textContent = '−' + formatSek(m.jobbskatteavdragOre, lang);
    el('yJsa').textContent = '−' + formatSek(y.jobbskatteavdragOre, lang);

    el('mStatlig').textContent = formatSek(m.statligOre, lang);
    el('yStatlig').textContent = formatSek(y.statligOre, lang);

    el('mFees').textContent = formatSek(m.feesTotalOre, lang);
    el('yFees').textContent = formatSek(y.feesTotalOre, lang);

    el('mTotalTax').textContent = formatSek(m.totalTaxOre, lang);
    el('yTotalTax').textContent = formatSek(y.totalTaxOre, lang);

    el('mNet').textContent = formatSek(m.netCashOre, lang);
    el('yNet').textContent = formatSek(y.netCashOre, lang);

    el('rowEmployerFee').hidden = !state.showEmployer;
    el('rowEmployerTotal').hidden = !state.showEmployer;
    el('mEmpFee').textContent = formatSek(m.employerFeeOre, lang);
    el('yEmpFee').textContent = formatSek(y.employerFeeOre, lang);
    el('mEmpTotal').textContent = formatSek(m.employerTotalOre, lang);
    el('yEmpTotal').textContent = formatSek(y.employerTotalOre, lang);

    lastRenderedResult = result;
  }

  let lastRenderedResult = null;

  function translate() {
    const code = currentLang();
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    languageSelect.options[0].textContent = t.auto;
    languageSelect.value = choice || 'auto';

    for (const id of ['language', 'help', 'close']) {
      el(id).setAttribute('aria-label', t[id]);
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }
    // Safe structured formatting for guide sections (author-controlled static strings).
    el('guideSec1').innerHTML = t.guideSec1;
    el('guideSec2').innerHTML = t.guideSec2;
    el('guideSec3').innerHTML = t.guideSec3;

    populateMunicipalities(t);

    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'se-lone-netto', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  // Event wiring
  el('version').textContent = typeof RELEASE === 'string' ? RELEASE : 'v001';

  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  el('help').onclick = () => dialog.showModal();
  el('mobileNetJump').onclick = () => setTab('breakdown');
  el('tabCalc').onclick = () => setTab('calc');
  el('tabBreakdown').onclick = () => setTab('breakdown');

  function setYear(year) {
    state.taxYear = year;
    if (state.municipalityId !== 'custom') {
      const preset = getMunicipalityPreset(state.municipalityId, year);
      state.kommunalBps = preset.kommunalBps;
      state.begravningBps10 = preset.begravningBps10;
    }
    syncInputsFromState();
    populateMunicipalities(currentText());
    saveState();
    render();
  }
  el('year2026').onclick = () => setYear('2026');
  el('year2025').onclick = () => setYear('2025');

  function setMode(mode) {
    if (state.mode === mode) return;
    if (mode === 'annualGross' && state.mode !== 'annualGross') {
      state.amountOre = clampOre(state.amountOre * 12, DEFAULT_SALARY_ORE * 12, MAX_MONTHLY_ORE * 12);
    } else if (state.mode === 'annualGross' && mode !== 'annualGross') {
      state.amountOre = clampOre(Math.round(state.amountOre / 12), DEFAULT_SALARY_ORE, MAX_MONTHLY_ORE);
    }
    state.mode = mode;
    syncInputsFromState();
    populateMunicipalities(currentText());
    saveState();
    render();
  }
  el('modeMonthlyGross').onclick = () => setMode('monthlyGross');
  el('modeAnnualGross').onclick = () => setMode('annualGross');
  el('modeTargetNet').onclick = () => setMode('targetNet');

  el('salaryInput').oninput = () => {
    const rawOre = parseAmountSekToOre(el('salaryInput').value);
    state.amountOre = rawOre;
    const presetMap = { preset35k: 3500000, preset45k: 4500000, preset55k: 5500000, preset70k: 7000000 };
    for (const [id, ore] of Object.entries(presetMap)) {
      el(id).classList.toggle('is-selected', state.mode === 'monthlyGross' && state.amountOre === ore);
    }
    saveState();
    render();
  };

  for (const [id, sek] of [['preset35k', 35000], ['preset45k', 45000], ['preset55k', 55000], ['preset70k', 70000]]) {
    el(id).onclick = () => {
      state.mode = 'monthlyGross';
      state.amountOre = sek * 100;
      syncInputsFromState();
      saveState();
      render();
    };
  }

  el('municipality').onchange = () => {
    const id = el('municipality').value;
    state.municipalityId = id;
    if (id !== 'custom') {
      const preset = getMunicipalityPreset(id, state.taxYear);
      state.kommunalBps = preset.kommunalBps;
      state.begravningBps10 = preset.begravningBps10;
      el('municipalRate').value = (state.kommunalBps / 100).toFixed(2);
      el('begravningRate').value = (state.begravningBps10 / 1000).toFixed(3);
    }
    saveState();
    render();
  };

  el('municipalRate').oninput = () => {
    state.kommunalBps = parsePercentToBps(el('municipalRate').value, 2000, 4500, state.kommunalBps, 100);
    state.municipalityId = 'custom';
    el('municipality').value = 'custom';
    saveState();
    render();
  };

  el('churchToggle').onchange = () => {
    state.churchEnabled = el('churchToggle').checked;
    el('churchRate').disabled = !state.churchEnabled;
    saveState();
    render();
  };

  el('churchRate').oninput = () => {
    state.churchBps = parsePercentToBps(el('churchRate').value, 0, 300, state.churchBps, 100);
    saveState();
    render();
  };

  el('begravningRate').oninput = () => {
    state.begravningBps10 = parsePercentToBps(el('begravningRate').value, 0, 1500, state.begravningBps10, 1000);
    saveState();
    render();
  };

  el('lonevaxlingInput').oninput = () => {
    state.lonevaxlingMonthlyOre = Math.min(MAX_MONTHLY_ORE, parseAmountSekToOre(el('lonevaxlingInput').value));
    saveState();
    render();
  };

  el('formanInput').oninput = () => {
    state.formansvardeMonthlyOre = Math.min(MAX_MONTHLY_ORE, parseAmountSekToOre(el('formanInput').value));
    saveState();
    render();
  };

  el('employerToggle').onchange = () => {
    state.showEmployer = el('employerToggle').checked;
    saveState();
    render();
  };

  el('sampleHighBtn').onclick = () => {
    const prev = { ...state };
    const t = currentText();
    state.taxYear = '2026';
    state.mode = 'monthlyGross';
    state.amountOre = 6800000;
    state.municipalityId = 'stockholm';
    const preset = getMunicipalityPreset('stockholm', '2026');
    state.kommunalBps = preset.kommunalBps;
    state.begravningBps10 = preset.begravningBps10;
    state.lonevaxlingMonthlyOre = 0;
    state.formansvardeMonthlyOre = 0;
    syncInputsFromState();
    saveState();
    render();
    showToast(t.sampleLoaded, () => {
      state = prev;
      syncInputsFromState();
      saveState();
      render();
      showToast(t.restored);
    }, t.undo);
  };

  el('resetBtn').onclick = () => {
    const prev = { ...state };
    const t = currentText();
    state = defaultState();
    syncInputsFromState();
    saveState();
    render();
    showToast(t.resetToast, () => {
      state = prev;
      syncInputsFromState();
      saveState();
      render();
      showToast(t.restored);
    }, t.undo);
  };

  async function copyText(str) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(str);
        return true;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = str;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn').onclick = async () => {
    const t = currentText();
    const lang = currentLang();
    const r = lastRenderedResult || evaluateSalary(state).result;
    const summary = [
      `${t.appTitle} (${r.taxYear}, ${(r.kommunalBps / 100).toFixed(2)}%)`,
      `${t.rowGross}: ${formatSek(r.monthly.cashGrossOre, lang)} / mo (${formatSek(r.annual.cashGrossOre, lang)} / yr)`,
      `${t.rowTotalTax}: ${formatSek(r.monthly.totalTaxOre, lang)} / mo (${formatPct(r.effectiveTaxPct, 1, lang)})`,
      `${t.rowNet}: ${formatSek(r.monthly.netCashOre, lang)} / mo (${formatSek(r.annual.netCashOre, lang)} / yr)`
    ].join('\n');
    const ok = await copyText(summary);
    showToast(ok ? t.summaryCopied : t.copyFailed);
  };

  el('printBtn').onclick = () => {
    const t = currentText();
    showToast(t.printToast);
    if (typeof window.print === 'function') window.print();
  };

  const shareBtn = el('share');
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const t = currentText();
      const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
      const title = document.title;
      const summary = url ? `${t.shareSummary}\n${url}` : t.shareSummary;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(url ? { title, text: t.shareSummary, url } : { title, text: t.shareSummary });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const ok = await copyText(summary);
      showToast(ok ? t.shareCopied : t.shareFailed);
    };
  }

  syncInputsFromState();
  setTab(state.activeTab);
  translate();
})();
