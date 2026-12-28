const { ipcRenderer } = require('electron');
const path = require('path');
const fs = require('fs');

function readCoreScript(fileName) {
  const localPath = path.join(__dirname, 'core', fileName);
  const sharedPath = path.join(__dirname, '..', 'src', 'core', fileName);
  const target = fs.existsSync(localPath) ? localPath : sharedPath;
  return fs.readFileSync(target, 'utf8');
}

function loadIntoWindow() {
  if (window.__dsRtlDesktopMounted) return;
  window.__dsRtlDesktopMounted = true;

  // Evaluate shared config + engine in page context via script injection
  const configCode = readCoreScript('config.js');
  const engineCode = readCoreScript('engine.js');

  const scriptEl = document.createElement('script');
  scriptEl.textContent = `
    ${configCode}
    ${engineCode}
    (function () {
      if (window.__dsRtlEngineInstance) return;
      const cfg = window.DeepSeekRTLConfig;
      const Engine = window.DeepSeekRTLEngine;
      const startEngine = (initialSettings) => {
        const merged = Object.assign({}, cfg.DEFAULT_SETTINGS, { showFloatingToggle: true }, initialSettings || {});
        const engine = new Engine({
          settings: merged,
          onSettingsChange(next) {
            window.dispatchEvent(new CustomEvent('ds-rtl-save-settings', { detail: next }));
          }
        });
        window.__dsRtlEngineInstance = engine;
        engine.start();
      };
      window.addEventListener('ds-rtl-apply-settings', (e) => {
        if (!window.__dsRtlEngineInstance) {
          startEngine(e.detail);
        } else {
          window.__dsRtlEngineInstance.applySettings(e.detail);
        }
      });
    })();
  `;

  (document.head || document.documentElement).appendChild(scriptEl);
  scriptEl.remove();

  window.addEventListener('ds-rtl-save-settings', (event) => {
    ipcRenderer.invoke('ds-rtl:save-settings', event.detail);
  });

  ipcRenderer.invoke('ds-rtl:get-settings').then((saved) => {
    window.dispatchEvent(new CustomEvent('ds-rtl-apply-settings', { detail: saved || {} }));
  });

  ipcRenderer.on('ds-rtl:toggle', () => {
    ipcRenderer.invoke('ds-rtl:get-settings').then((saved) => {
      const current = Object.assign({ enabled: true, showFloatingToggle: true }, saved || {});
      current.enabled = !current.enabled;
      ipcRenderer.invoke('ds-rtl:save-settings', current);
      window.dispatchEvent(new CustomEvent('ds-rtl-apply-settings', { detail: current }));
    });
  });

  ipcRenderer.on('ds-rtl:toggle-widget', () => {
    ipcRenderer.invoke('ds-rtl:get-settings').then((saved) => {
      const current = Object.assign({ enabled: true, showFloatingToggle: true }, saved || {});
      current.showFloatingToggle = !current.showFloatingToggle;
      ipcRenderer.invoke('ds-rtl:save-settings', current);
      window.dispatchEvent(new CustomEvent('ds-rtl-apply-settings', { detail: current }));
    });
  });

  ipcRenderer.on('ds-rtl:reset', () => {
    ipcRenderer.invoke('ds-rtl:save-settings', null);
    window.dispatchEvent(new CustomEvent('ds-rtl-apply-settings', { detail: { showFloatingToggle: true } }));
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadIntoWindow, { once: true });
} else {
  loadIntoWindow();
}
