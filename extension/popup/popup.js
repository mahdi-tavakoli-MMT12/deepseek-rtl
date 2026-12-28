(function () {
  'use strict';

  const cfg = window.DeepSeekRTLConfig;
  const storageArea = chrome.storage && (chrome.storage.sync || chrome.storage.local);
  const statusEl = document.getElementById('status');

  const els = {
    enabled: document.getElementById('enabled'),
    mode: document.getElementById('mode'),
    fontFamily: document.getElementById('fontFamily'),
    fontSize: document.getElementById('fontSize'),
    fontSizeVal: document.getElementById('fontSizeVal'),
    lineHeight: document.getElementById('lineHeight'),
    lineHeightVal: document.getElementById('lineHeightVal'),
    rtlInputs: document.getElementById('rtlInputs'),
    isolateCode: document.getElementById('isolateCode'),
    isolateMath: document.getElementById('isolateMath'),
    showFloatingToggle: document.getElementById('showFloatingToggle'),
    resetBtn: document.getElementById('resetBtn')
  };

  let state = Object.assign({}, cfg.DEFAULT_SETTINGS, { showFloatingToggle: false });
  let toastTimer = null;

  function showSaved() {
    statusEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => statusEl.classList.remove('visible'), 1100);
  }

  function render() {
    els.enabled.checked = Boolean(state.enabled);
    els.mode.value = state.mode || 'auto';
    els.fontFamily.value = state.fontFamily || 'vazirmatn';
    els.fontSize.value = String(state.fontSize || 15);
    els.fontSizeVal.textContent = `${state.fontSize || 15}px`;
    els.lineHeight.value = String(state.lineHeight || 1.85);
    els.lineHeightVal.textContent = Number(state.lineHeight || 1.85).toFixed(2);
    els.rtlInputs.checked = Boolean(state.rtlInputs);
    els.isolateCode.checked = Boolean(state.isolateCode);
    els.isolateMath.checked = Boolean(state.isolateMath);
    els.showFloatingToggle.checked = Boolean(state.showFloatingToggle);
  }

  function save(patch) {
    state = Object.assign({}, state, patch);
    render();
    if (storageArea) {
      storageArea.set({ [cfg.STORAGE_KEY]: state }, showSaved);
    }
  }

  if (storageArea) {
    storageArea.get([cfg.STORAGE_KEY], (res) => {
      if (res && res[cfg.STORAGE_KEY]) {
        state = Object.assign({}, cfg.DEFAULT_SETTINGS, { showFloatingToggle: false }, res[cfg.STORAGE_KEY]);
      }
      render();
    });
  } else {
    render();
  }

  els.enabled.addEventListener('change', (e) => save({ enabled: e.target.checked }));
  els.mode.addEventListener('change', (e) => save({ mode: e.target.value }));
  els.fontFamily.addEventListener('change', (e) => save({ fontFamily: e.target.value }));
  els.fontSize.addEventListener('input', (e) => save({ fontSize: Number(e.target.value) }));
  els.lineHeight.addEventListener('input', (e) => save({ lineHeight: Number(e.target.value) }));
  els.rtlInputs.addEventListener('change', (e) => save({ rtlInputs: e.target.checked }));
  els.isolateCode.addEventListener('change', (e) => save({ isolateCode: e.target.checked }));
  els.isolateMath.addEventListener('change', (e) => save({ isolateMath: e.target.checked }));
  els.showFloatingToggle.addEventListener('change', (e) => save({ showFloatingToggle: e.target.checked }));

  els.resetBtn.addEventListener('click', () => {
    save(Object.assign({}, cfg.DEFAULT_SETTINGS, { showFloatingToggle: false }));
  });
})();
