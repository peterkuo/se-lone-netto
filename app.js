'use strict';

(() => {
  const calc = globalThis.seLoneNettoCalc;
  const shell = globalThis.calcKitShell;
  const desc = globalThis.CalculatorDescriptor;
  if (!calc || !shell || !desc) return;

  const { STORAGE_KEYS, PRESETS } = calc;
  const FIELD_IDS = (desc.inputs || []).map(f => f.id);
  const DEFAULT_STATE = Object.freeze(
    Object.fromEntries((desc.inputs || []).map(f => [f.id, String(f.default)]))
  );

  function createDefaultState() {
    return { ...DEFAULT_STATE };
  }

  const stateSchema = {
    isValidV2: raw => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
      for (const k of FIELD_IDS) {
        if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
        if (typeof raw[k] !== 'string') return false;
      }
      return calc.compute(raw).ok === true;
    },
    runtimeToV2: rt => Object.fromEntries(FIELD_IDS.map(k => [k, String(rt[k] ?? '')])),
    v2ToRuntime: v2 => Object.fromEntries(FIELD_IDS.map(k => [k, String(v2[k] ?? '')]))
  };

  const storage = shell.createStorageAdapter(STORAGE_KEYS, stateSchema);
  let currentLang = 'sv';
  let runtime = createDefaultState();
  let drafts = {};
  let undoSnapshot = null;
  let undoTimer = null;
  let lastResult = null;

  function getDict() {
    const m = typeof messages !== 'undefined' ? messages : {};
    return m[currentLang] || m.sv || m.en || {};
  }

  function formatSekOre(ore, compact = false) {
    const n = Number(ore);
    if (!Number.isFinite(n)) return '—';
    const neg = n < 0;
    const abs = Math.round(Math.abs(n));
    if (compact) {
      const wholeRounded = Math.round(abs / 100);
      const grouped = String(wholeRounded).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      return (neg ? '-' : '') + grouped + ' kr';
    }
    const whole = Math.floor(abs / 100);
    const rem = String(abs % 100).padStart(2, '0');
    const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '-' : '') + grouped + '.' + rem + ' kr';
  }

  function formatPctBps(bps) {
    const n = Number(bps);
    if (!Number.isFinite(n)) return '—';
    return (n / 100).toFixed(2) + ' %';
  }

  function setLang(lang, persist = true) {
    currentLang = (lang === 'en' || lang === 'zh-TW') ? lang : 'sv';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = 'ltr';
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = currentLang;
    if (persist) storage.safeSet(STORAGE_KEYS.lang, currentLang);
    const d = getDict();
    if (d.title) document.title = d.title;
    document.querySelectorAll('[data-text]').forEach(el => {
      const k = el.dataset.text;
      if (k && d[k]) el.textContent = d[k];
    });
    document.querySelectorAll('[data-title]').forEach(el => {
      const k = el.dataset.title;
      if (k && d[k]) el.title = d[k];
    });
    render();
  }

  function armUndo(prevRuntime, prevDrafts) {
    undoSnapshot = { runtime: { ...prevRuntime }, drafts: { ...prevDrafts } };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { undoSnapshot = null; renderAlerts(); }, 8000);
  }

  function syncInputsToDom() {
    const st = storage.getState();
    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = Object.prototype.hasOwnProperty.call(drafts, id) ? drafts[id] : runtime[id];
      if (el.value !== String(val)) el.value = String(val);
      el.setAttribute('aria-invalid', Object.prototype.hasOwnProperty.call(drafts, id) ? 'true' : 'false');
    });

    const toggle = document.getElementById('saveToggle');
    if (toggle) toggle.checked = st.storageOptIn;
    const hasSavedControls = st.storageOptIn || st.storageCorruptError || st.conflictPending || st.clearFailedError;
    const clearBtn = document.getElementById('clearSavedBtn');
    const confirmBtn = document.getElementById('confirmClearBtn');
    const cancelBtn = document.getElementById('cancelClearBtn');
    if (clearBtn) clearBtn.hidden = !hasSavedControls || st.pendingClearConfirm;
    if (confirmBtn) confirmBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
    if (cancelBtn) cancelBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
  }

  function renderAlerts() {
    const host = document.getElementById('alertHost');
    if (!host) return;
    host.textContent = '';
    const d = getDict();
    const st = storage.getState();

    if (undoSnapshot) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.undoNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.undoBtn;
      btn.onclick = () => {
        if (!undoSnapshot) return;
        runtime = { ...undoSnapshot.runtime };
        drafts = { ...undoSnapshot.drafts };
        undoSnapshot = null;
        clearTimeout(undoTimer);
        if (storage.getState().storageOptIn && Object.keys(drafts).length === 0) {
          storage.writeStateV2(runtime, false);
        }
        render();
      };
      box.append(p, btn);
      host.appendChild(box);
    }

    if (st.clearFailedError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.clearFailedNotice;
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn-sm btn-danger';
      retryBtn.textContent = d.retryClear;
      retryBtn.onclick = () => { storage.clearAllAppStorage(); render(); };
      box.append(p, retryBtn);
      host.appendChild(box);
    }

    if (st.storageCorruptError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.corruptNotice;
      const clrBtn = document.createElement('button');
      clrBtn.type = 'button';
      clrBtn.className = 'btn-sm btn-danger';
      clrBtn.textContent = d.clearCorruptOnly;
      clrBtn.onclick = () => { storage.clearCorruptOnly(); render(); };
      box.append(p, clrBtn);
      host.appendChild(box);
    }

    if (st.conflictPending) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.conflictNotice;
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-sm';
      loadBtn.textContent = d.loadSavedBtn;
      loadBtn.onclick = () => {
        const res = storage.resolveConflictLoad();
        if (res.loaded && res.runtime) {
          runtime = res.runtime;
          drafts = {};
        }
        render();
      };
      const owBtn = document.createElement('button');
      owBtn.type = 'button';
      owBtn.className = 'btn-sm btn-danger';
      owBtn.textContent = d.overwriteBtn;
      owBtn.onclick = () => {
        if (Object.keys(drafts).length === 0) storage.resolveConflictOverwrite(runtime);
        render();
      };
      box.append(p, loadBtn, owBtn);
      host.appendChild(box);
    }
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function clearOutputs() {
    [
      'msNetVal', 'msStateVal', 'msTaxVal',
      'kpiNetMonthlyVal', 'kpiTaxMonthlyVal', 'kpiStateTaxVal', 'kpiNetAnnualVal',
      'rowGrossAnnualVal', 'rowGrossMonthlyVal', 'rowGrundavdragVal', 'rowBeskattningsbarVal',
      'rowKommunalGrossVal', 'rowJsaVal', 'rowKommunalNetVal', 'rowBrytpunktStatusVal',
      'rowStateTaxVal', 'rowPublicServiceVal', 'rowFuneralVal', 'rowChurchVal',
      'rowTotalTaxVal', 'rowEffectiveRateVal', 'rowEmployerTotalVal'
    ].forEach(id => setText(id, '—'));
  }

  function render() {
    syncInputsToDom();
    renderAlerts();
    const d = getDict();
    const merged = { ...runtime, ...drafts };
    const res = calc.compute(merged);
    lastResult = res;

    const banner = document.getElementById('statusBanner');
    const actionIds = ['copyBtn', 'csvBtn', 'printBtn'];

    if (!res.ok) {
      clearOutputs();
      if (banner) {
        banner.className = 'status-banner status-error';
        banner.textContent = d.errInvalidInput;
      }
      if (res.errorField) {
        const badEl = document.getElementById(res.errorField);
        if (badEl) badEl.setAttribute('aria-invalid', 'true');
      }
      actionIds.forEach(id => { const b = document.getElementById(id); if (b) b.disabled = true; });
      return;
    }

    actionIds.forEach(id => { const b = document.getElementById(id); if (b) b.disabled = false; });

    setText('msNetVal', formatSekOre(res.netMonthlyOre, true));
    setText('msStateVal', formatSekOre(res.stateTaxAnnualOre, true));
    setText('msTaxVal', formatSekOre(res.totalTaxMonthlyOre, true));

    setText('kpiNetMonthlyVal', formatSekOre(res.netMonthlyOre));
    setText('kpiTaxMonthlyVal', formatSekOre(res.totalTaxMonthlyOre));
    setText('kpiStateTaxVal', formatSekOre(res.stateTaxAnnualOre));
    setText('kpiNetAnnualVal', formatSekOre(res.netAnnualOre));

    setText('rowGrossAnnualVal', formatSekOre(res.taxableGrossAnnualOre));
    setText('rowGrossMonthlyVal', formatSekOre(res.grossMonthlyOre));
    setText('rowGrundavdragVal', formatSekOre(res.grundavdragAnnualOre));
    setText('rowBeskattningsbarVal', formatSekOre(res.beskattningsbarAnnualOre));
    setText('rowKommunalGrossVal', formatSekOre(res.kommunalGrossAnnualOre));
    setText('rowJsaVal', '-' + formatSekOre(res.jobbskatteavdragAnnualOre) + (res.isJobbskatteavdragCapped ? d.valJsaCappedSuffix : ''));
    setText('rowKommunalNetVal', formatSekOre(res.kommunalNetAnnualOre));
    setText('rowBrytpunktStatusVal', res.aboveBrytpunkt ? d.valAboveBrytpunkt : d.valBelowBrytpunkt);
    setText('rowStateTaxVal', formatSekOre(res.stateTaxAnnualOre));
    setText('rowPublicServiceVal', formatSekOre(res.publicServiceAnnualOre));
    setText('rowFuneralVal', formatSekOre(res.funeralFeeAnnualOre));
    setText('rowChurchVal', formatSekOre(res.churchFeeAnnualOre));
    setText('rowTotalTaxVal', formatSekOre(res.totalTaxAnnualOre));
    setText('rowEffectiveRateVal', formatPctBps(res.effectiveTaxBps));
    setText('rowEmployerTotalVal', formatSekOre(res.employerTotalAnnualOre));

    if (banner) {
      if (res.taxableGrossAnnualOre === 0) {
        banner.className = 'status-banner status-warn';
        banner.textContent = d.stZeroGross;
      } else if (res.aboveBrytpunkt && res.isJobbskatteavdragCapped) {
        banner.className = 'status-banner status-warn';
        banner.textContent = d.stAboveBrytpunktCapped;
      } else if (res.aboveBrytpunkt) {
        banner.className = 'status-banner status-warn';
        banner.textContent = d.stAboveBrytpunkt;
      } else {
        banner.className = 'status-banner status-ok';
        banner.textContent = d.stBelowBrytpunkt;
      }
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toastStatus');
    if (el) el.textContent = msg;
  }

  function showManualCopy(text) {
    const box = document.getElementById('manualCopyBox');
    const area = document.getElementById('manualCopyArea');
    if (!box || !area) return;
    area.value = text;
    box.hidden = false;
    area.focus();
    area.select();
  }

  function buildSummaryText() {
    if (!lastResult || !lastResult.ok) return '';
    const d = getDict();
    const r = lastResult;
    return [
      `${d.appName} (${calc.LAW_META.ruleSetId})`,
      `${d.rowGrossAnnual}: ${formatSekOre(r.taxableGrossAnnualOre)}`,
      `${d.kpiNetMonthly}: ${formatSekOre(r.netMonthlyOre)}`,
      `${d.kpiNetAnnual}: ${formatSekOre(r.netAnnualOre)}`,
      `${d.rowKommunalNet}: ${formatSekOre(r.kommunalNetAnnualOre)} (${d.rowJsa}: -${formatSekOre(r.jobbskatteavdragAnnualOre)})`,
      `${d.rowStateTax}: ${formatSekOre(r.stateTaxAnnualOre)}`,
      `${d.rowTotalTax}: ${formatSekOre(r.totalTaxAnnualOre)} (${formatPctBps(r.effectiveTaxBps)})`
    ].join('\n');
  }

  function exportCsv() {
    if (!lastResult || !lastResult.ok) return;
    const d = getDict();
    const r = lastResult;
    const rows = [
      ['Metric', 'Value'],
      [d.rowGrossAnnual, formatSekOre(r.taxableGrossAnnualOre)],
      [d.rowGrossMonthly, formatSekOre(r.grossMonthlyOre)],
      [d.rowGrundavdrag, formatSekOre(r.grundavdragAnnualOre)],
      [d.rowBeskattningsbar, formatSekOre(r.beskattningsbarAnnualOre)],
      [d.rowKommunalGross, formatSekOre(r.kommunalGrossAnnualOre)],
      [d.rowJsa, formatSekOre(r.jobbskatteavdragAnnualOre)],
      [d.rowKommunalNet, formatSekOre(r.kommunalNetAnnualOre)],
      [d.rowStateTax, formatSekOre(r.stateTaxAnnualOre)],
      [d.rowPublicService, formatSekOre(r.publicServiceAnnualOre)],
      [d.rowFuneral, formatSekOre(r.funeralFeeAnnualOre)],
      [d.rowChurch, formatSekOre(r.churchFeeAnnualOre)],
      [d.rowTotalTax, formatSekOre(r.totalTaxAnnualOre)],
      [d.kpiNetAnnual, formatSekOre(r.netAnnualOre)],
      [d.kpiNetMonthly, formatSekOre(r.netMonthlyOre)],
      [d.rowEffectiveRate, formatPctBps(r.effectiveTaxBps)],
      [d.rowEmployerTotal, formatSekOre(r.employerTotalAnnualOre)]
    ];
    shell.exportCsvFile('se-lone-netto-2026.csv', rows);
    showToast(d.csvExported);
  }

  function handleFieldChange(id, rawVal) {
    const candidate = { ...runtime, ...drafts, [id]: rawVal };
    const testRes = calc.compute(candidate);
    if (testRes.ok) {
      runtime = candidate;
      drafts = {};
      if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
    } else {
      drafts[id] = rawVal;
    }
    render();
  }

  function bindEvents() {
    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => handleFieldChange(id, el.value));
      el.addEventListener('change', () => handleFieldChange(id, el.value));
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = PRESETS[btn.dataset.preset];
        if (!p) return;
        armUndo(runtime, drafts);
        runtime = { ...createDefaultState(), ...p };
        drafts = {};
        if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
        render();
      });
    });

    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        armUndo(runtime, drafts);
        runtime = createDefaultState();
        drafts = {};
        if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
        render();
      });
    }

    const langSelect = document.getElementById('langSelect');
    if (langSelect) {
      langSelect.addEventListener('change', () => setLang(langSelect.value, true));
    }

    const saveToggle = document.getElementById('saveToggle');
    if (saveToggle) {
      saveToggle.addEventListener('change', e => {
        if (e.target.checked) {
          if (storage.getState().storageCorruptError) { e.target.checked = false; render(); return; }
          storage.setPendingClearConfirm(false);
          storage.writeStateV2(runtime, true);
        } else {
          e.target.checked = true;
          storage.setPendingClearConfirm(true);
        }
        render();
      });
    }

    document.getElementById('clearSavedBtn')?.addEventListener('click', () => { storage.setPendingClearConfirm(true); render(); });
    document.getElementById('cancelClearBtn')?.addEventListener('click', () => { storage.setPendingClearConfirm(false); render(); });
    document.getElementById('confirmClearBtn')?.addEventListener('click', () => { storage.clearAllAppStorage(); render(); });

    const mBox = document.getElementById('manualCopyBox');
    const mArea = document.getElementById('manualCopyArea');
    document.getElementById('closeManualCopyBtn')?.addEventListener('click', () => {
      if (mBox) mBox.hidden = true;
      if (mArea) mArea.value = '';
    });

    document.getElementById('copyBtn')?.addEventListener('click', async () => {
      const text = buildSummaryText();
      if (!text) return;
      const ok = await shell.copyTextWithFallback(text, mBox, mArea);
      showToast(ok ? getDict().copied : getDict().copyFailed);
    });

    document.getElementById('shareBtn')?.addEventListener('click', async () => {
      const cleanUrl = shell.getCleanShareUrl('se-lone-netto', location);
      const ok = await shell.copyTextWithFallback(cleanUrl, mBox, mArea);
      showToast(ok ? getDict().shared : getDict().copyFailed);
    });

    document.getElementById('csvBtn')?.addEventListener('click', exportCsv);
    document.getElementById('printBtn')?.addEventListener('click', () => window.print());

    const aboutBtn = document.getElementById('aboutBtn');
    const aboutDialog = document.getElementById('aboutDialog');
    const closeAboutBtn = document.getElementById('closeAboutBtn');
    if (aboutBtn && aboutDialog) aboutBtn.addEventListener('click', () => aboutDialog.showModal());
    if (closeAboutBtn && aboutDialog) closeAboutBtn.addEventListener('click', () => aboutDialog.close());
    if (aboutDialog) {
      aboutDialog.addEventListener('click', e => {
        if (e.target === aboutDialog) aboutDialog.close();
      });
    }

    window.addEventListener('storage', e => {
      if (storage.handleCrossTabStorageEvent(e)) render();
    });
  }

  globalThis.webAppCanReload = () => {
    const st = storage.getState();
    return !st.dirtyUnsaved && !st.conflictPending && Object.keys(drafts).length === 0;
  };

  function boot() {
    const verEl = document.getElementById('activeVersion');
    if (verEl && typeof RELEASE === 'string') verEl.textContent = RELEASE;
    const booted = storage.bootFromStorage();
    if (booted.restored && booted.runtime) runtime = booted.runtime;
    const savedLang = storage.safeGet(STORAGE_KEYS.lang);
    let initLang = 'sv';
    if (savedLang.ok && ['sv', 'en', 'zh-TW'].includes(savedLang.value)) {
      initLang = savedLang.value;
    } else if (typeof navigator !== 'undefined' && navigator.language) {
      const nl = navigator.language.toLowerCase();
      if (nl.startsWith('zh')) initLang = 'zh-TW';
      else if (nl.startsWith('en')) initLang = 'en';
      else initLang = 'sv';
    }
    bindEvents();
    setLang(initLang, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
