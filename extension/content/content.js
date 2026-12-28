/**
 * DeepSeek RTL - Browser Extension Content Script
 */
(function () {
  'use strict';

  const cfg = window.DeepSeekRTLConfig;
  const Engine = window.DeepSeekRTLEngine;
  if (!cfg || !Engine) return;

  const storageArea = (typeof chrome !== 'undefined' && chrome.storage && (chrome.storage.sync || chrome.storage.local)) || null;
  let engine = null;

  function boot(settings) {
    const merged = Object.assign({}, cfg.DEFAULT_SETTINGS, settings || {});
    if (typeof merged.showFloatingToggle !== 'boolean') {
      merged.showFloatingToggle = false;
    }

    engine = new Engine({
      settings: merged,
      onSettingsChange(next) {
        if (storageArea) {
          storageArea.set({ [cfg.STORAGE_KEY]: next });
        }
      }
    });
    engine.start();
  }

  if (storageArea) {
    storageArea.get([cfg.STORAGE_KEY], (result) => {
      const saved = result && result[cfg.STORAGE_KEY];
      // Default floating widget off in extension (popup is used instead)
      boot(Object.assign({ showFloatingToggle: false }, saved || {}));
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if ((areaName === 'sync' || areaName === 'local') && changes[cfg.STORAGE_KEY] && engine) {
        engine.applySettings(changes[cfg.STORAGE_KEY].newValue);
      }
    });
  } else {
    boot({ showFloatingToggle: false });
  }
})();
