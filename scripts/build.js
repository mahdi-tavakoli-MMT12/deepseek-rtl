/**
 * Pure-Node build script for DeepSeek RTL
 * Copies shared core files into extension/ and desktop/core/,
 * and compiles standalone userscript/deepseek-rtl.user.js.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CORE_DIR = path.join(ROOT, 'src', 'core');
const EXT_CONTENT_DIR = path.join(ROOT, 'extension', 'content');
const DESKTOP_CORE_DIR = path.join(ROOT, 'desktop', 'core');
const USERSCRIPT_DIR = path.join(ROOT, 'userscript');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readCore(file) {
  return fs.readFileSync(path.join(CORE_DIR, file), 'utf8');
}

function buildExtension() {
  ensureDir(EXT_CONTENT_DIR);
  fs.writeFileSync(path.join(EXT_CONTENT_DIR, 'config.js'), readCore('config.js'), 'utf8');
  fs.writeFileSync(path.join(EXT_CONTENT_DIR, 'engine.js'), readCore('engine.js'), 'utf8');
  fs.writeFileSync(path.join(EXT_CONTENT_DIR, 'core-rtl.css'), readCore('rtl.css'), 'utf8');
  console.log('✓ Built extension/content/*');
}

function buildDesktopCore() {
  ensureDir(DESKTOP_CORE_DIR);
  fs.writeFileSync(path.join(DESKTOP_CORE_DIR, 'config.js'), readCore('config.js'), 'utf8');
  fs.writeFileSync(path.join(DESKTOP_CORE_DIR, 'engine.js'), readCore('engine.js'), 'utf8');
  fs.writeFileSync(path.join(DESKTOP_CORE_DIR, 'rtl.css'), readCore('rtl.css'), 'utf8');
  console.log('✓ Built desktop/core/*');
}

function buildUserscript() {
  ensureDir(USERSCRIPT_DIR);
  const configJs = readCore('config.js');
  const engineJs = readCore('engine.js');
  const css = readCore('rtl.css').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

  const userscript = `// ==UserScript==
// @name         DeepSeek RTL
// @namespace    https://github.com/mahdi-tavakoli-MMT12/deepseek-rtl
// @version      1.0.0
// @description  Smart Right-to-Left (RTL), BiDi, and Vazirmatn typography for DeepSeek (Persian, Arabic, Hebrew) while keeping code & math strictly LTR.
// @match        https://chat.deepseek.com/*
// @match        https://*.deepseek.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'ds-rtl-userscript-style';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = \`${css}\`;
    (document.head || document.documentElement).appendChild(style);
  }

  ${configJs}

  ${engineJs}

  const cfg = window.DeepSeekRTLConfig;
  const Engine = window.DeepSeekRTLEngine;

  function loadSettings() {
    try {
      if (typeof GM_getValue === 'function') {
        const raw = GM_getValue(cfg.STORAGE_KEY, null);
        if (raw) return JSON.parse(raw);
      }
      const ls = localStorage.getItem(cfg.STORAGE_KEY);
      if (ls) return JSON.parse(ls);
    } catch (_) {}
    return null;
  }

  function saveSettings(next) {
    try {
      const raw = JSON.stringify(next);
      if (typeof GM_setValue === 'function') {
        GM_setValue(cfg.STORAGE_KEY, raw);
      }
      localStorage.setItem(cfg.STORAGE_KEY, raw);
    } catch (_) {}
  }

  const engine = new Engine({
    settings: Object.assign({}, cfg.DEFAULT_SETTINGS, { showFloatingToggle: true }, loadSettings() || {}),
    onSettingsChange: saveSettings
  });
  engine.start();
})();
`;

  fs.writeFileSync(path.join(USERSCRIPT_DIR, 'deepseek-rtl.user.js'), userscript, 'utf8');
  console.log('✓ Built userscript/deepseek-rtl.user.js');
}

const args = process.argv.slice(2);
const onlyExt = args.includes('--ext');
const onlyUserscript = args.includes('--userscript');

if (onlyExt) {
  buildExtension();
} else if (onlyUserscript) {
  buildUserscript();
} else {
  buildExtension();
  buildDesktopCore();
  buildUserscript();
}
