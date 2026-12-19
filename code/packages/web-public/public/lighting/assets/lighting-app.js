/*
 * LUMIO · LIGHTING — Interactive Studio Controller
 * Zero framework overhead. Fast static-first paint, on-demand WebGL 2 / Three.js Live Tuning.
 */
(function () {
  'use strict';

  const bootEl = document.getElementById('lumio-lighting-data');
  if (!bootEl) return;
  const BOOT = JSON.parse(bootEl.textContent);
  const PRESETS = BOOT.presets;
  const I18N = BOOT.ui;
  const ASSET_BASE = BOOT.assetBase || '/lighting/assets';
  const DOWNLOAD_BASE = BOOT.downloadBase || BOOT.assetBase || '/lighting/assets';
  const VIDEO_URL = BOOT.videoUrl || '';
  const LANG_ROUTES = BOOT.langRoutes || null;
  const MOOD_DURATION = 1.2;
  const TOTAL_DURATION = 12.0;

  const bySlug = new Map(PRESETS.map((p) => [p.slug, p]));
  const byKey = new Map(PRESETS.map((p) => [String(p.key), p]));

  const state = {
    lang: BOOT.initialLang || 'en',
    mode: VIDEO_URL ? 'video' : 'compare', // 'video' | 'compare' | 'single' | 'live'
    activeSlug: 'golden-dusk',
    leftSlug: 'golden-dusk',
    rightSlug: 'neon-rain',
    compareTarget: 'left', // which slot clicking a thumbnail updates in compare mode
    splitPct: 50,
    promptType: 'lightingOnly', // 'lightingOnly' | 'image' | 'coding'
    promptLangMode: 'en', // 'en' | 'local'
    liveEngine: null,
    liveLoading: false,
    webglUnsupported: false,
    tunedParams: null,
    isTuned: false,
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const qsa = (sel) => Array.from(document.querySelectorAll(sel));

  const trackable = document.querySelector('script[data-website-id][data-domains]')
    ?.dataset.domains.split(',').includes(window.location.hostname);
  function track(name, props, lang = state.lang) {
    if (!trackable) return;
    try {
      window.umami?.track?.(name, { ...props, lang })?.catch?.(() => {});
    } catch { /* Analytics must never interrupt the controls. */ }
  }

  const els = {
    audioBtn: $('btn-toggle-audio'),
    videoStage: $('stage-video'),
    heroVideo: $('hero-video'),
    videoPlayBtn: $('btn-video-play'),
    videoProgress: $('video-global-progress'),
    compareStage: $('stage-compare'),
    singleStage: $('stage-single'),
    liveStage: $('stage-live'),
    compareLeftImg: $('compare-img-left'),
    compareRightImg: $('compare-img-right'),
    compareBadgeLeft: $('compare-badge-left'),
    compareBadgeRight: $('compare-badge-right'),
    compareHandle: $('compare-handle'),
    selectLeft: $('select-compare-left'),
    selectRight: $('select-compare-right'),
    swapBtn: $('btn-swap-compare'),
    targetLeftBtn: $('btn-target-left'),
    targetRightBtn: $('btn-target-right'),
    compareControls: $('compare-controls'),
    singleImg: $('single-img'),
    singleBadge: $('single-badge'),
    prevBtn: $('btn-prev-preset'),
    nextBtn: $('btn-next-preset'),
    liveCanvas: $('live-canvas'),
    liveOverlay: $('live-overlay'),
    liveOverlayTitle: $('live-overlay-title'),
    liveOverlayText: $('live-overlay-text'),
    tuningPanel: $('tuning-panel'),
    webglFallback: $('webgl-fallback-note'),
    thumbStrip: $('thumb-strip'),
    shareBtn: $('btn-copy-share'),
    dossierIndex: $('dossier-index'),
    dossierTitle: $('dossier-title'),
    dossierSub: $('dossier-subtitle'),
    dossierTagline: $('dossier-tagline'),
    dossierUseCases: $('dossier-usecases'),
    dossierDesign: $('dossier-design'),
    swatchGrid: $('swatch-grid'),
    paramTable: $('param-table'),
    promptMeta: $('prompt-meta-desc'),
    promptPre: $('prompt-pre'),
    promptCopyBtn: $('btn-copy-prompt'),
    promptLangWrap: $('prompt-lang-toggle'),
    copyJsonBtn: $('btn-copy-preset-json'),
    dlPresetJsonBtn: $('btn-dl-preset-json'),
    dlCurrentCardBtn: $('btn-dl-current-card'),
    dlCurrentCardBtn2: $('btn-dl-current-card-2'),
    dlAllCardsEn: $('dl-all-cards-en'),
    dlAllCardsZh: $('dl-all-cards-zh'),
    dlFullJsonEn: $('dl-full-json-en'),
    dlFullJsonZh: $('dl-full-json-zh'),
    dlOfflineEn: $('dl-offline-en'),
    dlOfflineZh: $('dl-offline-zh'),
    resetTuneBtn: $('btn-reset-tune'),
    copyTunedJsonBtn: $('btn-copy-tuned-json'),
    exportTunedCardBtn: $('btn-export-tuned-card'),
    toast: $('lighting-toast'),
  };

  const audio = window.createLumioLightingAudio?.({
    trackUrl: BOOT.trackUrl,
    toggleSelector: '#btn-toggle-audio',
    onChange: renderAudioButton,
  });

  function renderAudioButton() {
    if (!els.audioBtn) return;
    const enabled = audio?.isEnabled() || false;
    const label = t(enabled ? 'soundOn' : 'soundOff');
    els.audioBtn.setAttribute('aria-pressed', String(enabled));
    els.audioBtn.setAttribute('aria-label', label);
    els.audioBtn.querySelector('span').textContent = label;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2200);
  }

  function t(key) {
    const dict = I18N[state.lang] || I18N.en;
    return dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
  }

  function getPreset(slug) {
    return bySlug.get(slug) || PRESETS[2] || PRESETS[0];
  }

  function presetName(p, lang) {
    const l = lang || state.lang;
    return (p.locales[l] && p.locales[l].name) || p.nameEn;
  }

  function sceneUrl(p) {
    return ASSET_BASE + '/scenes/' + p.fileSlug + '.webp';
  }

  function activeParams() {
    if (state.mode === 'live' && state.tunedParams) return state.tunedParams;
    return getPreset(state.activeSlug).params;
  }

  function detectWebGL2() {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('nowebgl') === '1') return false;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2', { antialias: false });
      return Boolean(gl);
    } catch {
      return false;
    }
  }

  function syncUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set('preset', state.activeSlug);
    if (state.mode === 'compare') {
      url.searchParams.set('compare', state.leftSlug + ',' + state.rightSlug);
      url.searchParams.delete('mode');
    } else {
      url.searchParams.set('mode', state.mode);
      url.searchParams.delete('compare');
    }
    if (!LANG_ROUTES || !LANG_ROUTES[state.lang]) {
      url.searchParams.set('lang', state.lang);
    } else {
      url.searchParams.delete('lang');
    }
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  function parseInitialUrl() {
    const qs = new URLSearchParams(window.location.search);
    const qLang = qs.get('lang');
    if (qLang && I18N[qLang]) state.lang = qLang;

    const qCompare = qs.get('compare');
    const qPreset = qs.get('preset');
    const qMode = qs.get('mode');

    if (qCompare && qCompare.includes(',')) {
      const [l, r] = qCompare.split(',');
      if (bySlug.has(l)) state.leftSlug = l;
      if (bySlug.has(r)) state.rightSlug = r;
      state.activeSlug = bySlug.has(qPreset) ? qPreset : state.leftSlug;
      state.mode = 'compare';
    } else if (qPreset && bySlug.has(qPreset)) {
      state.activeSlug = qPreset;
      state.leftSlug = qPreset;
      if (state.rightSlug === qPreset) {
        state.rightSlug = qPreset === 'neon-rain' ? 'golden-dusk' : 'neon-rain';
      }
      state.mode = qMode === 'compare' ? 'compare' : (qMode === 'live' ? 'live' : (qMode === 'video' && els.videoStage ? 'video' : 'single'));
    } else if (qMode === 'single' || qMode === 'live' || qMode === 'compare') {
      state.mode = qMode;
    } else {
      state.mode = (els.videoStage && VIDEO_URL) ? 'video' : 'compare';
    }
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!fallbackCopy(text)) {
        showToast(t('copyFailed'));
        return false;
      }
    }
    showToast(successMsg || t('copied'));
    return true;
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      ta.remove();
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // ── Render UI Translations ────────────────────────────────────────────────
  function applyI18n() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : state.lang;
    renderAudioButton();
    renderVideoPlayButton();
    qsa('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    qsa('.lang-switch__btn').forEach((btn) => {
      const isCur = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('is-active', isCur);
      btn.setAttribute('aria-current', isCur ? 'true' : 'false');
    });
    // Populate selects with localized names
    [els.selectLeft, els.selectRight].forEach((sel, idx) => {
      if (!sel) return;
      const cur = idx === 0 ? state.leftSlug : state.rightSlug;
      sel.innerHTML = PRESETS.map((p) => {
        const label = String(p.index).padStart(2, '0') + ' · ' + presetName(p);
        return '<option value="' + p.slug + '"' + (p.slug === cur ? ' selected' : '') + '>' + escapeHtml(label) + '</option>';
      }).join('');
    });
    // Update thumb captions
    qsa('.thumb-btn').forEach((btn) => {
      const p = bySlug.get(btn.getAttribute('data-slug'));
      if (!p) return;
      const lbl = btn.querySelector('.thumb-btn__label');
      if (lbl) lbl.textContent = presetName(p);
    });
    // Update catalogue rows
    qsa('[data-cat-name]').forEach((el) => {
      const p = bySlug.get(el.getAttribute('data-cat-name'));
      if (p) el.textContent = presetName(p);
    });
    qsa('[data-cat-use]').forEach((el) => {
      const p = bySlug.get(el.getAttribute('data-cat-use'));
      if (p && p.locales[state.lang]) el.textContent = p.locales[state.lang].useCases[0];
    });
    // Prompt lang toggle visibility
    if (els.promptLangWrap) {
      const localBtn = els.promptLangWrap.querySelector('[data-plang="local"]');
      if (localBtn) {
        localBtn.textContent = t('currentLangLabel');
        localBtn.hidden = state.lang === 'en';
      }
      if (state.lang === 'en') state.promptLangMode = 'en';
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // ── Render Stage ──────────────────────────────────────────────────────────
  function setSplit(pct) {
    state.splitPct = Math.max(2, Math.min(98, pct));
    if (els.compareStage) {
      els.compareStage.style.setProperty('--split', state.splitPct.toFixed(2) + '%');
    }
    if (els.compareHandle) {
      els.compareHandle.setAttribute('aria-valuenow', String(Math.round(state.splitPct)));
    }
  }

  function renderVideoPlayButton() {
    if (!els.videoPlayBtn || !els.heroVideo) return;
    els.videoPlayBtn.textContent = els.heroVideo.paused ? t('videoPlay') : t('videoPause');
  }

  function renderStage() {
    qsa('.mode-tab').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-mode') === state.mode ? 'true' : 'false');
    });

    if (els.videoStage) els.videoStage.hidden = state.mode !== 'video';
    if (els.compareStage) els.compareStage.hidden = state.mode !== 'compare';
    if (els.singleStage) els.singleStage.hidden = state.mode !== 'single';
    if (els.liveStage) els.liveStage.hidden = state.mode !== 'live';
    if (els.compareControls) els.compareControls.hidden = state.mode !== 'compare';
    if (els.tuningPanel) els.tuningPanel.hidden = state.mode !== 'live' || state.webglUnsupported;

    if (els.heroVideo) {
      if (state.mode === 'video') {
        if (!els.heroVideo.getAttribute('src') && VIDEO_URL) {
          els.heroVideo.setAttribute('src', VIDEO_URL);
        }
        els.heroVideo.play().catch(() => {});
      } else {
        els.heroVideo.pause();
      }
      renderVideoPlayButton();
    }

    const leftP = getPreset(state.leftSlug);
    const rightP = getPreset(state.rightSlug);
    const activeP = getPreset(state.activeSlug);

    if (els.compareLeftImg) {
      els.compareLeftImg.src = sceneUrl(leftP);
      els.compareLeftImg.alt = presetName(leftP) + ' — ' + leftP.nameEn;
    }
    if (els.compareRightImg) {
      els.compareRightImg.src = sceneUrl(rightP);
      els.compareRightImg.alt = presetName(rightP) + ' — ' + rightP.nameEn;
    }
    if (els.compareBadgeLeft) {
      els.compareBadgeLeft.innerHTML = '<span class="plate-badge__num">' + String(leftP.index).padStart(2, '0') + '</span>' + escapeHtml(presetName(leftP));
    }
    if (els.compareBadgeRight) {
      els.compareBadgeRight.innerHTML = '<span class="plate-badge__num">' + String(rightP.index).padStart(2, '0') + '</span>' + escapeHtml(presetName(rightP));
    }
    if (els.selectLeft) els.selectLeft.value = state.leftSlug;
    if (els.selectRight) els.selectRight.value = state.rightSlug;
    if (els.targetLeftBtn) els.targetLeftBtn.setAttribute('aria-pressed', state.compareTarget === 'left' ? 'true' : 'false');
    if (els.targetRightBtn) els.targetRightBtn.setAttribute('aria-pressed', state.compareTarget === 'right' ? 'true' : 'false');

    if (els.singleImg) {
      els.singleImg.src = sceneUrl(activeP);
      els.singleImg.alt = presetName(activeP) + ' — ' + activeP.nameEn;
    }
    if (els.singleBadge) {
      els.singleBadge.innerHTML = '<span class="plate-badge__num">' + String(activeP.index).padStart(2, '0') + '/10</span>' + escapeHtml(presetName(activeP));
    }

    // Highlight thumbnails & catalogue table rows
    qsa('.thumb-btn').forEach((btn) => {
      const slug = btn.getAttribute('data-slug');
      btn.classList.toggle('is-active', slug === state.activeSlug);
      btn.classList.toggle('is-compare-left', state.mode === 'compare' && slug === state.leftSlug);
      btn.classList.toggle('is-compare-right', state.mode === 'compare' && slug === state.rightSlug);
      btn.setAttribute('aria-pressed', slug === state.activeSlug ? 'true' : 'false');
    });
    qsa('.catalogue-table tbody tr').forEach((tr) => {
      tr.classList.toggle('is-active', tr.getAttribute('data-slug') === state.activeSlug);
    });

    if (state.mode === 'live') {
      activateLiveMode();
    }
  }

  // ── Render Dossier & Spec Sheet ───────────────────────────────────────────
  function renderDossier() {
    const p = getPreset(state.activeSlug);
    const loc = p.locales[state.lang] || p.locales.en;
    const params = activeParams();

    if (els.dossierIndex) {
      els.dossierIndex.textContent = t('plateLabel') + ' ' + String(p.index).padStart(2, '0') + ' / 10' + (state.isTuned ? ' · ' + t('tunedBadge') : '');
    }
    if (els.dossierTitle) els.dossierTitle.textContent = loc.name;
    if (els.dossierSub) {
      els.dossierSub.textContent = state.lang === 'en' ? p.nameZh : p.nameEn;
    }
    if (els.dossierTagline) els.dossierTagline.textContent = loc.tagline;

    if (els.dossierUseCases) {
      els.dossierUseCases.innerHTML = loc.useCases.map((u) => '<li>' + escapeHtml(u) + '</li>').join('');
    }
    if (els.dossierDesign) {
      els.dossierDesign.textContent = loc.designNotes;
    }

    // Click-to-copy HEX swatches
    const swatches = [
      [t('pSunColor'), params.sunColor],
      [t('pAmbientColor'), params.ambientColor],
      [t('pGroundColor'), params.groundColor],
      [t('pFogColor'), params.fogColor],
      [t('pSkyZenith'), params.skyZenith],
      [t('pSkyHorizon'), params.skyHorizon],
      [t('pShadowTint'), params.shadowTint],
    ];
    if (els.swatchGrid) {
      els.swatchGrid.innerHTML = swatches.map(([label, hex]) => {
        const up = String(hex).toUpperCase();
        return '<button type="button" class="swatch-btn" data-copy-hex="' + escapeHtml(up) + '" title="' + escapeHtml(t('copyHexHint')) + '">'
          + '<span class="swatch-chip" style="background:' + escapeHtml(up) + '"></span>'
          + '<span class="swatch-meta"><span class="swatch-name">' + escapeHtml(label) + '</span><span class="swatch-hex">' + escapeHtml(up) + '</span></span>'
          + '</button>';
      }).join('');
    }

    const fmt = (v, d) => Number(v).toFixed(d);
    const rows = [
      [t('pSunAzimuth'), params.sunAzimuthDeg + '°'],
      [t('pSunElevation'), params.sunElevationDeg + '°'],
      [t('pSunIntensity'), fmt(params.sunIntensity, 2)],
      [t('pAmbientIntensity'), fmt(params.ambientIntensity, 2)],
      [t('pFogDensity'), fmt(params.fogDensity, 3)],
      [t('pExposure'), fmt(params.exposure, 2)],
      [t('pBloom'), fmt(params.bloomStrength, 2)],
      [t('pLampIntensity'), fmt(params.lampIntensity, 2)],
      [t('pSaturation'), fmt(params.saturation, 2)],
      [t('pFilmGrain'), fmt(params.filmGrain, 3)],
      [t('pCloudCover'), fmt(params.cloudCover, 2)],
      [t('pWeatherFlags'), weatherSummary(params)],
    ];
    if (els.paramTable) {
      els.paramTable.innerHTML = rows.map(([k, v]) => (
        '<div class="param-cell"><span class="param-cell__k">' + escapeHtml(k) + '</span><span class="param-cell__v">' + escapeHtml(v) + '</span></div>'
      )).join('');
    }

    renderPromptBox();
  }

  function weatherSummary(params) {
    const bits = [];
    if (params.neon > 0) bits.push('Neon ' + Number(params.neon).toFixed(2));
    if (params.rain) bits.push('Rain');
    if (params.snow) bits.push('Snow');
    if (params.moon) bits.push('Moon');
    return bits.length ? bits.join(' · ') : 'Clear';
  }

  // ── Render AI Prompts ─────────────────────────────────────────────────────
  function renderPromptBox() {
    const p = getPreset(state.activeSlug);
    const langKey = (state.promptLangMode === 'local' && state.lang !== 'en') ? state.lang : 'en';
    const text = (p.prompts[state.promptType] && p.prompts[state.promptType][langKey]) || '';

    qsa('.prompt-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', tab.getAttribute('data-ptype') === state.promptType ? 'true' : 'false');
    });
    qsa('.prompt-lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-plang') === state.promptLangMode ? 'true' : 'false');
    });
    if (els.promptMeta) {
      const descKey = state.promptType === 'lightingOnly'
        ? 'promptDescLightingOnly'
        : state.promptType === 'coding'
          ? 'promptDescCoding'
          : 'promptDescImage';
      els.promptMeta.textContent = t(descKey);
    }
    if (els.promptPre) els.promptPre.textContent = text;
  }

  // ── Lazy-Loaded Three.js Live Tuning Mode ─────────────────────────────────
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[data-src="' + src + '"]')) { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.dataset.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  function syncTuningInputs() {
    const p = activeParams();
    qsa('[data-tune]').forEach((input) => {
      const key = input.getAttribute('data-tune');
      if (!(key in p)) return;
      if (input.type === 'checkbox') {
        input.checked = Boolean(p[key]);
      } else {
        input.value = p[key];
      }
      const out = document.querySelector('[data-tune-val="' + key + '"]');
      if (out) {
        out.textContent = formatTuneVal(key, p[key]);
      }
    });
  }

  function formatTuneVal(key, val) {
    if (typeof val === 'string') return val.toUpperCase();
    if (key === 'sunAzimuthDeg' || key === 'sunElevationDeg') return Number(val).toFixed(1).replace(/\.0$/, '') + '°';
    if (key === 'fogDensity' || key === 'filmGrain') return Number(val).toFixed(3);
    return Number(val).toFixed(2);
  }

  let liveRenderQueued = false;
  function scheduleLiveRender() {
    if (!state.liveEngine || liveRenderQueued) return;
    liveRenderQueued = true;
    requestAnimationFrame(() => {
      liveRenderQueued = false;
      renderLiveFrame();
    });
  }

  function renderLiveFrame() {
    if (!state.liveEngine || !els.liveCanvas) return;
    const rect = els.liveStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, state.liveEngine.isSoftwareGL() ? 1 : 1.5);
    const w = Math.max(480, Math.min(1600, Math.round((rect.width || 1120) * dpr)));
    const h = Math.max(270, Math.round(w * 9 / 16));
    const frame = state.liveEngine.renderFrame(activeParams(), w, h);
    if (els.liveCanvas.width !== w || els.liveCanvas.height !== h) {
      els.liveCanvas.width = w;
      els.liveCanvas.height = h;
    }
    const ctx = els.liveCanvas.getContext('2d', { alpha: false });
    ctx.drawImage(frame, 0, 0, w, h);
  }

  async function activateLiveMode() {
    if (!detectWebGL2()) {
      state.webglUnsupported = true;
      if (els.webglFallback) els.webglFallback.hidden = false;
      if (els.tuningPanel) els.tuningPanel.hidden = true;
      if (els.liveOverlay) {
        els.liveOverlay.hidden = false;
        els.liveOverlayTitle.textContent = t('webglUnavailableTitle');
        els.liveOverlayText.textContent = t('webglUnavailableDesc');
      }
      return;
    }

    if (!state.tunedParams) {
      state.tunedParams = Object.assign({}, getPreset(state.activeSlug).params);
      state.isTuned = false;
    }
    syncTuningInputs();

    if (state.liveEngine) {
      if (els.liveOverlay) els.liveOverlay.hidden = true;
      if (els.tuningPanel) els.tuningPanel.hidden = false;
      renderLiveFrame();
      return;
    }
    if (state.liveLoading) return;
    state.liveLoading = true;
    if (els.liveOverlay) {
      els.liveOverlay.hidden = false;
      els.liveOverlayTitle.textContent = t('loadingEngineTitle');
      els.liveOverlayText.textContent = t('loadingEngineDesc');
    }

    try {
      await loadScript(ASSET_BASE + '/engine/three-runtime.js');
      await loadScript(ASSET_BASE + '/engine/scene-engine.js');
      const engine = window.createLumioLightingEngine(window.LUMIO_THREE);
      await engine.init();
      state.liveEngine = engine;
      state.liveLoading = false;
      if (els.liveOverlay) els.liveOverlay.hidden = true;
      if (els.tuningPanel) els.tuningPanel.hidden = false;
      renderLiveFrame();
    } catch (err) {
      state.liveLoading = false;
      state.webglUnsupported = true;
      if (els.webglFallback) els.webglFallback.hidden = false;
      if (els.tuningPanel) els.tuningPanel.hidden = true;
      if (els.liveOverlay) {
        els.liveOverlay.hidden = false;
        els.liveOverlayTitle.textContent = t('webglUnavailableTitle');
        els.liveOverlayText.textContent = t('webglUnavailableDesc');
      }
      console.error('LUMIO Lighting WebGL init failed:', err);
    }
  }

  // ── 900x1200 PNG Card Download (Original EN/ZH + Live WebGL + 2D Fallback) ─
  async function exportCurrentCard() {
    const p = getPreset(state.activeSlug);
    const params = activeParams();
    const loc = p.locales[state.lang] || p.locales.en;
    const filename = 'LUMIO-Lighting-' + state.lang.toUpperCase() + '-' + String(p.index).padStart(2, '0') + '-' + p.nameEn.replaceAll(' ', '-') + (state.isTuned ? '-Custom' : '') + '.png';

    // 1. If Live WebGL engine is loaded and tuned (or JA/KO in live mode), render exact WebGL 900x1200 card!
    if (state.liveEngine && (state.isTuned || state.lang === 'ja' || state.lang === 'ko')) {
      const cardCanvas = state.liveEngine.drawCard(Object.assign({ index: p.index, nameEn: p.nameEn, nameZh: p.nameZh }, params), {
        lang: state.lang,
        title: loc.name,
        subtitle: p.nameEn,
        description: loc.tagline,
        badge: 'LUMIO · LIGHTING ' + String(p.index).padStart(2, '0') + '/10' + (state.isTuned ? ' · CUSTOM' : ''),
        labels: {
          sunlight: t('pSunColor'),
          ambient: t('pAmbientColor'),
          fog: t('pFogColor'),
          azEl: t('pAzEl'),
          fogDensity: t('pFogDensity'),
          exposure: t('pExposure'),
          bloom: t('pBloom'),
        },
      });
      cardCanvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, filename);
          showToast(t('cardExported'));
        }
      }, 'image/png');
      return;
    }

    // 2. Otherwise compose crisp 900x1200 warm-paper PNG card using the pre-rendered WebP (works 100% offline & without WebGL!)
    try {
      const img = await loadImage(sceneUrl(p));
      const canvas = compose2DCard(img, p, params, loc);
      canvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, filename);
          showToast(t('cardExported'));
        }
      }, 'image/png');
    } catch {
      // Fallback to direct download if available
      const fallbackFile = state.lang === 'zh' ? p.cardZhFile : p.cardEnFile;
      const a = document.createElement('a');
      a.href = DOWNLOAD_BASE + '/cards/' + encodeURIComponent(fallbackFile);
      a.download = fallbackFile;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  function compose2DCard(img, p, params, loc) {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1200;
    const g = c.getContext('2d', { alpha: false });
    g.fillStyle = '#f5f2e9';
    g.fillRect(0, 0, 900, 1200);

    // Center-crop 16:9 image cleanly into 900x800 frame
    const targetRatio = 900 / 800;
    const srcRatio = img.width / img.height;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (srcRatio > targetRatio) {
      sw = Math.round(img.height * targetRatio);
      sx = Math.round((img.width - sw) / 2);
    } else {
      sh = Math.round(img.width / targetRatio);
      sy = Math.round((img.height - sh) / 2);
    }
    g.drawImage(img, sx, sy, sw, sh, 0, 0, 900, 800);

    const grad = g.createLinearGradient(0, 0, 0, 140);
    grad.addColorStop(0, 'rgba(5,10,14,.55)');
    grad.addColorStop(1, 'rgba(5,10,14,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 900, 140);

    const SANS = '"Helvetica Neue",Arial,"PingFang SC","Hiragino Sans GB","Apple SD Gothic Neo",sans-serif';
    const SERIF = 'Baskerville,"Georgia","Songti SC","Hiragino Mincho ProN","AppleMyungjo",serif';
    g.fillStyle = '#fffcf4';
    g.font = '600 18px ' + SANS;
    g.fillText('LUMIO · LIGHTING  ' + String(p.index).padStart(2, '0') + '/10', 44, 56);

    const isCjk = state.lang !== 'en';
    g.fillStyle = '#1e2624';
    g.textBaseline = 'alphabetic';
    g.font = (isCjk ? '600 48px ' : '400 58px ') + SERIF;
    g.fillText(loc.name, 44, 910, 380);
    if (isCjk) {
      g.fillStyle = '#525048';
      g.font = 'italic 30px Baskerville,Georgia,serif';
      g.fillText(p.nameEn, 46, 956, 370);
    }
    g.fillStyle = '#777969';
    g.fillRect(46, isCjk ? 984 : 950, 56, 2);

    g.fillStyle = '#3c4540';
    g.font = (isCjk ? '400 20px ' : 'italic 22px ') + SERIF;
    const desc = loc.tagline;
    const words = isCjk ? Array.from(desc) : desc.split(/\s+/);
    const sep = isCjk ? '' : ' ';
    let line = '', y = isCjk ? 1030 : 1006, rows = 0;
    for (const w of words) {
      const test = line ? line + sep + w : w;
      if (g.measureText(test).width > 372 && line && rows < 2) {
        g.fillText(line, 46, y);
        line = w; y += 34; rows++;
      } else line = test;
    }
    if (line) g.fillText(line, 46, y, 376);

    g.fillStyle = '#777969';
    g.font = '500 13px Menlo,Consolas,monospace';
    g.textAlign = 'left';
    const isCnHost = typeof window !== 'undefined' && window.location && /lumiogames\.cn/i.test(window.location.hostname);
    const cardCredit = (isCnHost || state.lang === 'zh')
      ? 'blog.lumiogames.cn/lighting · lumiogames.cn'
      : 'blog.lumio.games/lighting · lumio.games';
    g.fillText(cardCredit, 46, 1152, 376);

    g.fillStyle = '#c9c9bb';
    g.fillRect(444, 850, 1, 300);

    const x = 486;
    g.textBaseline = 'middle';
    const swatches = [
      [t('pSunColor'), String(params.sunColor).toUpperCase()],
      [t('pAmbientColor'), String(params.ambientColor).toUpperCase()],
      [t('pFogColor'), String(params.fogColor).toUpperCase()],
    ];
    swatches.forEach(([lbl, hex], i) => {
      const cy = 868 + i * 49;
      g.fillStyle = hex; g.fillRect(x, cy - 16, 43, 32);
      g.strokeStyle = 'rgba(0,0,0,.14)'; g.strokeRect(x + 0.5, cy - 15.5, 42, 31);
      g.textAlign = 'left'; g.fillStyle = '#414942'; g.font = '500 18px ' + SANS;
      g.fillText(lbl, x + 60, cy + 1, 180);
      g.textAlign = 'right'; g.fillStyle = '#1b2424'; g.font = '19px Menlo,Consolas,monospace';
      g.fillText(hex, 854, cy + 2);
    });
    g.fillStyle = '#c9c9bb';
    g.fillRect(x, 1003, 368, 1);

    g.textAlign = 'left';
    const metrics = [
      [t('pAzEl'), params.sunAzimuthDeg + '° / ' + params.sunElevationDeg + '°'],
      [t('pFogDensity'), Number(params.fogDensity).toFixed(3)],
      [t('pExposure'), Number(params.exposure).toFixed(2)],
      [t('pBloom'), Number(params.bloomStrength).toFixed(2)],
    ];
    metrics.forEach(([lbl, val], i) => {
      const lx = x + 210 * (i % 2), ty = 1034 + 74 * Math.floor(i / 2);
      g.fillStyle = '#686e66'; g.font = '500 15px ' + SANS; g.fillText(lbl, lx, ty, 196);
      g.fillStyle = '#1f2827'; g.font = '500 23px ' + SANS; g.fillText(val, lx, ty + 32, 196);
    });
    return c;
  }

  // ── Actions & Event Wiring ────────────────────────────────────────────────
  function selectPreset(slug, opts) {
    opts = opts || {};
    if (!bySlug.has(slug)) return;
    if (!opts.fromVideo && slug !== state.activeSlug) {
      track('lighting_preset_switch', { preset: slug });
    }
    if (audio && slug !== state.activeSlug) {
      audio.setMood(slug);
      if (!opts.fromVideo && audio.isEnabled()) audio.playSwitchCue(slug);
    }
    state.activeSlug = slug;
    state.tunedParams = Object.assign({}, getPreset(slug).params);
    state.isTuned = false;

    if (state.mode === 'video' && !opts.fromVideo && els.heroVideo) {
      const p = getPreset(slug);
      if (p && Number.isFinite(els.heroVideo.duration) && els.heroVideo.duration > 0) {
        els.heroVideo.currentTime = (p.index - 1) * MOOD_DURATION + 0.15;
      }
    }

    if (state.mode === 'compare' && !opts.keepCompare) {
      if (state.compareTarget === 'left') {
        if (state.rightSlug === slug) state.rightSlug = state.leftSlug;
        state.leftSlug = slug;
      } else {
        if (state.leftSlug === slug) state.leftSlug = state.rightSlug;
        state.rightSlug = slug;
      }
    }
    if (!opts.fromVideo) renderStage();
    else {
      qsa('.thumb-btn').forEach((btn) => {
        const s = btn.getAttribute('data-slug');
        btn.classList.toggle('is-active', s === state.activeSlug);
        btn.setAttribute('aria-pressed', s === state.activeSlug ? 'true' : 'false');
      });
      qsa('.catalogue-table tbody tr').forEach((tr) => {
        tr.classList.toggle('is-active', tr.getAttribute('data-slug') === state.activeSlug);
      });
    }
    renderDossier();
    if (state.mode === 'live') {
      syncTuningInputs();
      renderLiveFrame();
    }
    if (!opts.fromVideo) syncUrl();
  }

  function stepPreset(delta) {
    const idx = PRESETS.findIndex((p) => p.slug === state.activeSlug);
    const next = PRESETS[(idx + delta + PRESETS.length) % PRESETS.length];
    selectPreset(next.slug);
  }

  function switchLanguage(newLang) {
    if (!I18N[newLang] || newLang === state.lang) return;
    // If multi-locale route map exists on this host, navigate cleanly preserving query state OR switch in-place!
    // Switching in-place gives instantaneous zero-flicker UX (especially keeping Live WebGL session alive!),
    // while updating URL query or history path cleanly!
    state.lang = newLang;
    if (LANG_ROUTES && LANG_ROUTES[newLang]) {
      const targetPath = LANG_ROUTES[newLang];
      const url = new URL(window.location.href);
      url.pathname = targetPath;
      url.searchParams.delete('lang');
      window.history.replaceState(null, '', url.pathname + url.search);
    }
    applyI18n();
    renderStage();
    renderDossier();
    syncUrl();
  }

  function wireCompareDrag() {
    if (!els.compareStage) return;
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = els.compareStage.getBoundingClientRect();
      if (!rect.width) return;
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    const onPointerDown = (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      dragging = true;
      els.compareStage.classList.add('is-dragging');
      updateFromClientX(ev.clientX);
      if (els.compareStage.setPointerCapture && ev.pointerId !== undefined) {
        try { els.compareStage.setPointerCapture(ev.pointerId); } catch {}
      }
    };
    const onPointerMove = (ev) => {
      if (!dragging) return;
      updateFromClientX(ev.clientX);
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      els.compareStage.classList.remove('is-dragging');
    };
    els.compareStage.addEventListener('pointerdown', onPointerDown);
    els.compareStage.addEventListener('pointermove', onPointerMove);
    els.compareStage.addEventListener('pointerup', onPointerUp);
    els.compareStage.addEventListener('pointercancel', onPointerUp);

    if (els.compareHandle) {
      els.compareHandle.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); setSplit(state.splitPct - 4); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); setSplit(state.splitPct + 4); }
      });
    }
  }

  function wireEvents() {
    // Only the named controls count. Blob exports also click a temporary anchor.
    qsa('[data-download]').forEach((el) => {
      el.addEventListener('click', () => track('lighting_download', { item: el.dataset.download }));
    });
    qsa('a[data-dest]').forEach((el) => {
      el.addEventListener('click', () => track('lighting_studio_click', { dest: el.dataset.dest }));
    });

    if (els.audioBtn && audio && (window.AudioContext || window.webkitAudioContext)) {
      els.audioBtn.disabled = false;
      els.audioBtn.addEventListener('click', () => audio.toggle());
      window.addEventListener('pagehide', (ev) => {
        if (ev.persisted) audio.setEnabled(false);
        else audio.dispose();
      });
      audio.setEnabled(true);
    } else if (els.audioBtn) {
      els.audioBtn.setAttribute('aria-pressed', 'false');
      const span = els.audioBtn.querySelector('span');
      if (span) span.textContent = t('soundOff');
    }

    // Language switcher
    qsa('.lang-switch__btn').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        switchLanguage(btn.getAttribute('data-lang'));
      });
    });

    if (els.videoPlayBtn && els.heroVideo) {
      els.videoPlayBtn.addEventListener('click', () => {
        if (els.heroVideo.paused) {
          els.heroVideo.play().catch(() => {});
        } else {
          els.heroVideo.pause();
        }
        renderVideoPlayButton();
      });
      els.heroVideo.addEventListener('play', renderVideoPlayButton);
      els.heroVideo.addEventListener('pause', renderVideoPlayButton);
    }

    if (els.heroVideo && els.videoStage) {
      let lastVideoIdx = -1;
      const syncVideoTick = () => {
        if (state.mode === 'video' && !els.heroVideo.paused && els.heroVideo.readyState >= 2 && els.heroVideo.duration > 0) {
          const tNow = els.heroVideo.currentTime % TOTAL_DURATION;
          // Offset +0.23s matches the midpoint flip of each 0.47s transition inside render_video.py
          const idx = Math.floor(((tNow + 0.23) % TOTAL_DURATION) / MOOD_DURATION) % PRESETS.length;
          const localPct = ((tNow % MOOD_DURATION) / MOOD_DURATION) * 100;
          if (els.videoProgress) els.videoProgress.style.width = ((tNow / TOTAL_DURATION) * 100).toFixed(2) + '%';
          qsa('.thumb-btn').forEach((btn, i) => {
            const bar = btn.querySelector('.thumb-btn__bar i');
            if (!bar) return;
            if (i < idx) bar.style.width = '100%';
            else if (i === idx) bar.style.width = localPct.toFixed(1) + '%';
            else bar.style.width = '0%';
          });
          if (idx !== lastVideoIdx) {
            lastVideoIdx = idx;
            const p = PRESETS[idx];
            if (p) {
              document.documentElement.style.setProperty('--mood-sun', p.params.sunColor);
              selectPreset(p.slug, { fromVideo: true });
            }
          }
        }
        window.requestAnimationFrame(syncVideoTick);
      };
      window.requestAnimationFrame(syncVideoTick);
    }

    // Mode tabs
    qsa('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        if (!mode || mode === state.mode) return;
        state.mode = mode;
        renderStage();
        renderDossier();
        syncUrl();
      });
    });

    // Compare dropdowns & target buttons
    if (els.selectLeft) {
      els.selectLeft.addEventListener('change', () => {
        state.leftSlug = els.selectLeft.value;
        state.compareTarget = 'left';
        selectPreset(state.leftSlug, { keepCompare: true });
      });
    }
    if (els.selectRight) {
      els.selectRight.addEventListener('change', () => {
        state.rightSlug = els.selectRight.value;
        state.compareTarget = 'right';
        selectPreset(state.rightSlug, { keepCompare: true });
      });
    }
    if (els.targetLeftBtn) {
      els.targetLeftBtn.addEventListener('click', () => {
        state.compareTarget = 'left';
        selectPreset(state.leftSlug, { keepCompare: true });
      });
    }
    if (els.targetRightBtn) {
      els.targetRightBtn.addEventListener('click', () => {
        state.compareTarget = 'right';
        selectPreset(state.rightSlug, { keepCompare: true });
      });
    }
    if (els.swapBtn) {
      els.swapBtn.addEventListener('click', () => {
        const tmp = state.leftSlug;
        state.leftSlug = state.rightSlug;
        state.rightSlug = tmp;
        renderStage(); renderDossier(); syncUrl();
      });
    }

    // Single prev / next
    if (els.prevBtn) els.prevBtn.addEventListener('click', () => stepPreset(-1));
    if (els.nextBtn) els.nextBtn.addEventListener('click', () => stepPreset(1));

    // Thumbnail strip clicks
    qsa('.thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectPreset(btn.getAttribute('data-slug'));
      });
    });

    // Catalogue quick select buttons
    qsa('[data-jump-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectPreset(btn.getAttribute('data-jump-preset'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Share link
    if (els.shareBtn) {
      els.shareBtn.addEventListener('click', () => {
        syncUrl();
        copyText(window.location.href, t('shareLinkCopied'));
      });
    }

    // HEX swatch click-to-copy (event delegation)
    if (els.swatchGrid) {
      els.swatchGrid.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-copy-hex]');
        if (!btn) return;
        const hex = btn.getAttribute('data-copy-hex');
        copyText(hex, hex + ' ' + t('copiedShort'));
      });
    }

    // Prompt tabs & language toggle & copy
    qsa('.prompt-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.promptType = tab.getAttribute('data-ptype');
        renderPromptBox();
      });
    });
    qsa('.prompt-lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.promptLangMode = btn.getAttribute('data-plang');
        renderPromptBox();
      });
    });
    if (els.promptCopyBtn) {
      els.promptCopyBtn.addEventListener('click', async () => {
        const { activeSlug, promptType, lang } = state;
        if (await copyText(els.promptPre.textContent || '', t('promptCopied'))) {
          track('lighting_prompt_copy', { preset: activeSlug, prompt_type: promptType }, lang);
        }
      });
    }

    // Copy & download preset JSON
    const buildPresetJsonPayload = () => {
      const p = getPreset(state.activeSlug);
      return JSON.stringify(Object.assign({
        index: p.index,
        key: p.key,
        slug: p.slug,
        nameZh: p.nameZh,
        nameEn: p.nameEn,
        description: (p.locales[state.lang] || p.locales.en).tagline,
      }, activeParams()), null, 2) + '\n';
    };

    if (els.copyJsonBtn) {
      els.copyJsonBtn.addEventListener('click', () => {
        copyText(buildPresetJsonPayload(), t('jsonCopied'));
      });
    }
    if (els.copyTunedJsonBtn) {
      els.copyTunedJsonBtn.addEventListener('click', () => {
        copyText(buildPresetJsonPayload(), t('jsonCopied'));
      });
    }
    if (els.dlPresetJsonBtn) {
      els.dlPresetJsonBtn.addEventListener('click', () => {
        const p = getPreset(state.activeSlug);
        const blob = new Blob([buildPresetJsonPayload()], { type: 'application/json;charset=utf-8' });
        downloadBlob(blob, 'LUMIO-Lighting-' + p.fileSlug + (state.isTuned ? '-custom' : '') + '.json');
        showToast(t('jsonDownloaded'));
      });
    }

    // Card exports
    [els.dlCurrentCardBtn, els.dlCurrentCardBtn2, els.exportTunedCardBtn].forEach((btn) => {
      if (btn) btn.addEventListener('click', exportCurrentCard);
    });

    // Live tuning controls
    qsa('[data-tune]').forEach((input) => {
      const onChange = () => {
        if (!state.tunedParams) state.tunedParams = Object.assign({}, getPreset(state.activeSlug).params);
        const key = input.getAttribute('data-tune');
        const val = input.type === 'checkbox'
          ? (input.checked ? 1 : 0)
          : input.type === 'color'
            ? input.value.toUpperCase()
            : Number(input.value);
        state.tunedParams[key] = val;
        state.isTuned = true;
        const out = document.querySelector('[data-tune-val="' + key + '"]');
        if (out) out.textContent = formatTuneVal(key, val);
        renderDossier();
        scheduleLiveRender();
      };
      input.addEventListener('input', onChange);
      input.addEventListener('change', onChange);
    });

    if (els.resetTuneBtn) {
      els.resetTuneBtn.addEventListener('click', () => {
        state.tunedParams = Object.assign({}, getPreset(state.activeSlug).params);
        state.isTuned = false;
        syncTuningInputs();
        renderDossier();
        scheduleLiveRender();
        showToast(t('resetDone'));
      });
    }

    // Global keyboard shortcuts: 1-0 & arrows (ignore inputs)
    window.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || ev.target === els.compareHandle) return;
      if (byKey.has(ev.key)) {
        ev.preventDefault();
        selectPreset(byKey.get(ev.key).slug);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        stepPreset(-1);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepPreset(1);
      }
    });

    // Resize live canvas cleanly
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (state.mode !== 'live' || !state.liveEngine) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderLiveFrame, 120);
    });

    wireCompareDrag();
  }

  // Boot!
  parseInitialUrl();
  audio?.setMood(state.activeSlug);
  if (!detectWebGL2()) {
    state.webglUnsupported = true;
    if (els.webglFallback) els.webglFallback.hidden = false;
  }
  applyI18n();
  setSplit(50);
  renderStage();
  renderDossier();
  wireEvents();
})();
