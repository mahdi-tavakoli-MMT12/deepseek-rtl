// ==UserScript==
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
    style.textContent = `/* ==========================================================================
   DeepSeek RTL - Smart Scoped RTL / BiDi Stylesheet
   Inspired by mmnaderi/antigravity-rtl
   Keeps code blocks, inline code, KaTeX math, and technical diagrams strictly LTR.
   ========================================================================== */

:root {
  --ds-rtl-font: 'Vazirmatn', 'Vazir', 'IRANSansX', 'Segoe UI', Tahoma, sans-serif;
  --ds-rtl-font-size: 15px;
  --ds-rtl-line-height: 1.85;
  --ds-rtl-paragraph-gap: 0.75em;
  --ds-rtl-letter-spacing: 0px;
}

/* Base typography when enabled */
html[data-ds-rtl="on"] .ds-markdown,
html[data-ds-rtl="on"] [class*="markdown"],
html[data-ds-rtl="on"] [data-ds-rtl-block] {
  font-family: var(--ds-rtl-font) !important;
  line-height: var(--ds-rtl-line-height) !important;
  letter-spacing: var(--ds-rtl-letter-spacing) !important;
}

/* Smart per-block RTL direction */
html[data-ds-rtl="on"] [data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext !important;
}

html[data-ds-rtl="on"] [data-ds-rtl-dir="ltr"] {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate !important;
}

/* Force RTL mode */
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown p,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown li,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h1,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h2,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h3,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h4,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h5,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown h6,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown blockquote,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown td,
html[data-ds-rtl="on"][data-ds-rtl-mode="force-rtl"] .ds-markdown th {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext !important;
}

/* Paragraph & heading polish */
html[data-ds-rtl="on"] .ds-markdown p[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="markdown"] p[data-ds-rtl-dir="rtl"] {
  font-size: var(--ds-rtl-font-size);
  line-height: var(--ds-rtl-line-height);
  margin-bottom: var(--ds-rtl-paragraph-gap);
}

html[data-ds-rtl="on"] .ds-markdown h1[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] .ds-markdown h2[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] .ds-markdown h3[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] .ds-markdown h4[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="markdown"] h1[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="markdown"] h2[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="markdown"] h3[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="markdown"] h4[data-ds-rtl-dir="rtl"] {
  font-family: var(--ds-rtl-font) !important;
  line-height: 1.5 !important;
}

/* Lists: proper bullet/number placement on the right */
html[data-ds-rtl="on"] ul[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] ol[data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  padding-right: 1.6em !important;
  padding-left: 0 !important;
}

html[data-ds-rtl="on"] li[data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
}

/* Blockquotes: move accent border to the right */
html[data-ds-rtl="on"] blockquote[data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  border-left: none !important;
  border-right: 3px solid rgba(99, 102, 241, 0.7) !important;
  padding-left: 0 !important;
  padding-right: 1em !important;
}

/* Tables inside RTL context */
html[data-ds-rtl="on"] table[data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
}

html[data-ds-rtl="on"] table[data-ds-rtl-dir="rtl"] th,
html[data-ds-rtl="on"] table[data-ds-rtl-dir="rtl"] td {
  text-align: right !important;
}

/* User message bubbles */
html[data-ds-rtl="on"] [data-ds-rtl-msg="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext !important;
  font-family: var(--ds-rtl-font) !important;
  line-height: var(--ds-rtl-line-height) !important;
}

/* Chat input / textarea smart direction */
html[data-ds-rtl="on"][data-ds-rtl-inputs="on"] textarea[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"][data-ds-rtl-inputs="on"] [contenteditable="true"][data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext !important;
  font-family: var(--ds-rtl-font) !important;
}

html[data-ds-rtl="on"][data-ds-rtl-inputs="on"] textarea,
html[data-ds-rtl="on"][data-ds-rtl-inputs="on"] [contenteditable="true"] {
  unicode-bidi: plaintext;
}

/* DeepSeek Thinking / Reasoning block */
html[data-ds-rtl="on"] .ds-think-content [data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="think"] [data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  font-family: var(--ds-rtl-font) !important;
  line-height: var(--ds-rtl-line-height) !important;
}

/* Sidebar conversation history items */
html[data-ds-rtl="on"] nav a[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] aside a[data-ds-rtl-dir="rtl"],
html[data-ds-rtl="on"] [class*="sidebar"] [data-ds-rtl-dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  font-family: var(--ds-rtl-font) !important;
}

/* ==========================================================================
   Strict LTR Isolation: Code, Pre, Terminals, Editors, KaTeX Math, SVGs
   ========================================================================== */
html[data-ds-rtl="on"][data-ds-rtl-code="on"] pre,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] pre *,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] code,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .md-code-block,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .md-code-block *,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] [class*="code-block"],
html[data-ds-rtl="on"][data-ds-rtl-code="on"] [class*="code-block"] *,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .monaco-editor,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .CodeMirror,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] kbd,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] samp {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate !important;
}

html[data-ds-rtl="on"][data-ds-rtl-code="on"] :not(pre) > code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  display: inline-block;
  vertical-align: baseline;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
}

/* Code block headers & toolbars stay LTR */
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .md-code-block-banner,
html[data-ds-rtl="on"][data-ds-rtl-code="on"] .md-code-block-banner * {
  direction: ltr !important;
  text-align: left !important;
}

/* Math / KaTeX stays strictly LTR */
html[data-ds-rtl="on"][data-ds-rtl-math="on"] .katex,
html[data-ds-rtl="on"][data-ds-rtl-math="on"] .katex-display,
html[data-ds-rtl="on"][data-ds-rtl-math="on"] .katex *,
html[data-ds-rtl="on"][data-ds-rtl-math="on"] mjx-container,
html[data-ds-rtl="on"][data-ds-rtl-math="on"] .MathJax {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: center;
}

/* Mermaid / SVG diagrams stay LTR */
html[data-ds-rtl="on"] svg,
html[data-ds-rtl="on"] .mermaid {
  direction: ltr !important;
}

/* Inline BiDi polish for mixed Persian + English words */
html[data-ds-rtl="on"] [data-ds-rtl-dir="rtl"] a,
html[data-ds-rtl="on"] [data-ds-rtl-dir="rtl"] strong,
html[data-ds-rtl="on"] [data-ds-rtl-dir="rtl"] em,
html[data-ds-rtl="on"] [data-ds-rtl-dir="rtl"] span {
  unicode-bidi: plaintext;
}

/* ==========================================================================
   Optional Compact Floating Toggle Badge (Desktop App & Userscript)
   ========================================================================== */
#ds-rtl-floating-widget {
  position: fixed;
  bottom: 18px;
  left: 18px;
  z-index: 2147483640;
  font-family: var(--ds-rtl-font), Tahoma, sans-serif;
  direction: rtl;
  user-select: none;
}

#ds-rtl-floating-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(17, 24, 39, 0.88);
  color: #f9fafb;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(10px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

#ds-rtl-floating-btn:hover {
  transform: translateY(-1px);
  background: rgba(30, 41, 59, 0.95);
  border-color: rgba(99, 102, 241, 0.65);
}

#ds-rtl-floating-btn .ds-rtl-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.8);
}

#ds-rtl-floating-btn.is-off .ds-rtl-dot {
  background: #9ca3af;
  box-shadow: none;
}

#ds-rtl-floating-panel {
  position: absolute;
  bottom: 44px;
  left: 0;
  width: 248px;
  padding: 12px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.25);
  color: #e2e8f0;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(14px);
  display: none;
  flex-direction: column;
  gap: 10px;
  font-size: 12px;
}

#ds-rtl-floating-panel.open {
  display: flex;
}

#ds-rtl-floating-panel .ds-rtl-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#ds-rtl-floating-panel .ds-rtl-title {
  font-size: 13px;
  font-weight: 700;
  color: #f8fafc;
}

#ds-rtl-floating-panel select,
#ds-rtl-floating-panel input[type="range"] {
  accent-color: #6366f1;
}

#ds-rtl-floating-panel select {
  background: #1e293b;
  color: #f1f5f9;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 12px;
  font-family: inherit;
}

#ds-rtl-floating-panel button.ds-rtl-reset {
  margin-top: 2px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(30, 41, 59, 0.9);
  color: #cbd5e1;
  font-size: 11px;
  cursor: pointer;
  font-family: inherit;
}

#ds-rtl-floating-panel button.ds-rtl-reset:hover {
  background: rgba(51, 65, 85, 0.95);
  color: #fff;
}
`;
    (document.head || document.documentElement).appendChild(style);
  }

  /**
 * DeepSeek RTL - Shared configuration & defaults
 */
(function (root) {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    mode: 'auto', // 'auto' | 'force-rtl'
    fontFamily: 'vazirmatn', // 'vazirmatn' | 'system' | 'tahoma' | 'segoe'
    fontSize: 15, // px
    lineHeight: 1.85,
    loadWebFont: true,
    rtlInputs: true,
    isolateCode: true,
    isolateMath: true,
    showFloatingToggle: true,
    letterSpacing: 0,
    paragraphSpacing: 0.75
  };

  const FONT_STACKS = {
    vazirmatn: "'Vazirmatn', 'Vazir', 'IRANSansX', 'Segoe UI', Tahoma, sans-serif",
    system: "system-ui, -apple-system, 'Segoe UI', Tahoma, 'Vazirmatn', sans-serif",
    tahoma: "Tahoma, 'Vazirmatn', 'Segoe UI', sans-serif",
    segoe: "'Segoe UI', 'Vazirmatn', Tahoma, sans-serif"
  };

  const VAZIRMATN_CSS_URL = 'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css';

  root.DeepSeekRTLConfig = {
    DEFAULT_SETTINGS,
    FONT_STACKS,
    VAZIRMATN_CSS_URL,
    STORAGE_KEY: 'deepseek_rtl_settings_v1'
  };
})(typeof window !== 'undefined' ? window : globalThis);


  /**
 * DeepSeek RTL - Smart BiDi Detection & Streaming-Safe DOM Engine
 * Supports Persian, Arabic, Hebrew, Urdu, Kurdish (Sorani), Pashto.
 */
(function (root) {
  'use strict';

  const RTL_CHAR_REGEX = /[\u0591-\u07FF\u200F\u202B\u202E\uFB1D-\uFDFD\uFE70-\uFEFC]/;
  const LTR_CHAR_REGEX = /[A-Za-z\u00C0-\u024F]/;
  const WEBFONT_LINK_ID = 'ds-rtl-vazirmatn-font';

  const SKIP_SELECTORS = [
    'pre',
    'code',
    '.md-code-block',
    '[class*="code-block"]',
    '.katex',
    '.katex-display',
    'mjx-container',
    '.MathJax',
    '.monaco-editor',
    '.CodeMirror',
    '.mermaid',
    'svg',
    '#ds-rtl-floating-widget'
  ].join(',');

  const TARGET_SELECTORS = [
    '.ds-markdown p',
    '.ds-markdown li',
    '.ds-markdown ul',
    '.ds-markdown ol',
    '.ds-markdown h1',
    '.ds-markdown h2',
    '.ds-markdown h3',
    '.ds-markdown h4',
    '.ds-markdown h5',
    '.ds-markdown h6',
    '.ds-markdown blockquote',
    '.ds-markdown table',
    '.ds-markdown th',
    '.ds-markdown td',
    '[class*="markdown"] p',
    '[class*="markdown"] li',
    '[class*="markdown"] ul',
    '[class*="markdown"] ol',
    '[class*="markdown"] h1',
    '[class*="markdown"] h2',
    '[class*="markdown"] h3',
    '[class*="markdown"] h4',
    '[class*="markdown"] blockquote',
    '[class*="markdown"] table',
    '.ds-think-content p',
    '.ds-think-content li',
    '[class*="message"] > div',
    'nav a',
    'aside a'
  ].join(',');

  const INPUT_SELECTORS = 'textarea, [contenteditable="true"]';

  function detectDirection(text) {
    if (!text) return null;
    const cleaned = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`]*`/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim();

    if (!cleaned) return null;

    // Count strong directional characters for accurate mixed-language detection
    let rtlCount = 0;
    let ltrCount = 0;
    const limit = Math.min(cleaned.length, 400);

    for (let i = 0; i < limit; i++) {
      const ch = cleaned[i];
      if (RTL_CHAR_REGEX.test(ch)) {
        rtlCount++;
      } else if (LTR_CHAR_REGEX.test(ch)) {
        ltrCount++;
      }
      // Early return for obvious first strong character if dominant
      if (i > 12 && rtlCount >= 3 && ltrCount === 0) return 'rtl';
      if (i > 12 && ltrCount >= 6 && rtlCount === 0) return 'ltr';
    }

    if (rtlCount === 0 && ltrCount === 0) return null;
    if (rtlCount > 0 && rtlCount >= ltrCount * 0.25) return 'rtl';
    return 'ltr';
  }

  function isSkippedElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest && el.closest(SKIP_SELECTORS)) return true;
    return false;
  }

  class DeepSeekRTLEngine {
    constructor(options = {}) {
      const cfg = root.DeepSeekRTLConfig || {
        DEFAULT_SETTINGS: {
          enabled: true,
          mode: 'auto',
          fontFamily: 'vazirmatn',
          fontSize: 15,
          lineHeight: 1.85,
          loadWebFont: true,
          rtlInputs: true,
          isolateCode: true,
          isolateMath: true,
          showFloatingToggle: false,
          letterSpacing: 0,
          paragraphSpacing: 0.75
        },
        FONT_STACKS: {
          vazirmatn: "'Vazirmatn', 'Vazir', 'IRANSansX', 'Segoe UI', Tahoma, sans-serif",
          system: "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif",
          tahoma: "Tahoma, 'Segoe UI', sans-serif",
          segoe: "'Segoe UI', Tahoma, sans-serif"
        },
        VAZIRMATN_CSS_URL: 'https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css'
      };

      this.config = cfg;
      this.settings = Object.assign({}, cfg.DEFAULT_SETTINGS, options.settings || {});
      this.onSettingsChange = typeof options.onSettingsChange === 'function' ? options.onSettingsChange : null;
      this.observer = null;
      this.rafId = null;
      this.pendingNodes = new Set();
      this.started = false;
      this.floatingEl = null;
    }

    start() {
      if (this.started) {
        this.applySettings(this.settings);
        return;
      }
      this.started = true;
      this.applyHtmlAttributes();
      this.ensureWebFont();
      this.scanRoot(document.body || document.documentElement);
      this.attachObserver();
      this.attachInputListeners();
      this.renderFloatingWidget();
    }

    applySettings(nextSettings) {
      this.settings = Object.assign({}, this.config.DEFAULT_SETTINGS, nextSettings || {});
      this.applyHtmlAttributes();
      this.ensureWebFont();

      if (this.settings.enabled) {
        this.scanRoot(document.body || document.documentElement);
      } else {
        this.clearAnnotations();
      }

      this.syncFloatingWidget();
    }

    applyHtmlAttributes() {
      const html = document.documentElement;
      if (!html) return;

      const s = this.settings;
      html.setAttribute('data-ds-rtl', s.enabled ? 'on' : 'off');
      html.setAttribute('data-ds-rtl-mode', s.mode || 'auto');
      html.setAttribute('data-ds-rtl-inputs', s.rtlInputs ? 'on' : 'off');
      html.setAttribute('data-ds-rtl-code', s.isolateCode ? 'on' : 'off');
      html.setAttribute('data-ds-rtl-math', s.isolateMath ? 'on' : 'off');

      const fontStack = this.config.FONT_STACKS[s.fontFamily] || this.config.FONT_STACKS.vazirmatn;
      html.style.setProperty('--ds-rtl-font', fontStack);
      html.style.setProperty('--ds-rtl-font-size', `${Number(s.fontSize) || 15}px`);
      html.style.setProperty('--ds-rtl-line-height', String(Number(s.lineHeight) || 1.85));
      html.style.setProperty('--ds-rtl-paragraph-gap', `${Number(s.paragraphSpacing) || 0.75}em`);
      html.style.setProperty('--ds-rtl-letter-spacing', `${Number(s.letterSpacing) || 0}px`);
    }

    ensureWebFont() {
      const existing = document.getElementById(WEBFONT_LINK_ID);
      if (this.settings.enabled && this.settings.loadWebFont && this.settings.fontFamily === 'vazirmatn') {
        if (!existing && document.head) {
          const link = document.createElement('link');
          link.id = WEBFONT_LINK_ID;
          link.rel = 'stylesheet';
          link.href = this.config.VAZIRMATN_CSS_URL;
          document.head.appendChild(link);
        }
      } else if (existing && !this.settings.loadWebFont) {
        existing.remove();
      }
    }

    clearAnnotations() {
      document.querySelectorAll('[data-ds-rtl-dir]').forEach((el) => {
        el.removeAttribute('data-ds-rtl-dir');
      });
      document.querySelectorAll('[data-ds-rtl-msg]').forEach((el) => {
        el.removeAttribute('data-ds-rtl-msg');
      });
    }

    processElement(el) {
      if (!this.settings.enabled || isSkippedElement(el)) return;

      // Input elements use value/textContent directly
      if (el.matches && el.matches(INPUT_SELECTORS)) {
        if (!this.settings.rtlInputs) {
          el.removeAttribute('data-ds-rtl-dir');
          return;
        }
        const value = el.tagName === 'TEXTAREA' ? el.value : el.textContent;
        const dir = detectDirection(value);
        if (dir) {
          el.setAttribute('data-ds-rtl-dir', dir);
        } else if (this.settings.mode === 'force-rtl') {
          el.setAttribute('data-ds-rtl-dir', 'rtl');
        } else {
          el.removeAttribute('data-ds-rtl-dir');
        }
        return;
      }

      // Skip huge container divs with nested markdown
      if (el.tagName === 'DIV' && el.querySelector && el.querySelector('pre, .ds-markdown, table')) {
        return;
      }

      // Determine direction from direct text (ignore code blocks)
      const dir = this.settings.mode === 'force-rtl'
        ? 'rtl'
        : detectDirection(this.getNonCodeText(el));

      if (!dir) return;

      if (el.getAttribute('data-ds-rtl-dir') !== dir) {
        el.setAttribute('data-ds-rtl-dir', dir);
      }

      // Propagate to parent list container when list items are RTL
      if (el.tagName === 'LI' && dir === 'rtl' && el.parentElement && (el.parentElement.tagName === 'UL' || el.parentElement.tagName === 'OL')) {
        el.parentElement.setAttribute('data-ds-rtl-dir', 'rtl');
      }
    }

    getNonCodeText(el) {
      if (!el.childNodes || el.childNodes.length === 0) return '';
      let text = '';
      for (let i = 0; i < el.childNodes.length; i++) {
        const node = el.childNodes[i];
        if (node.nodeType === 3) {
          text += node.nodeValue || '';
        } else if (node.nodeType === 1) {
          const tag = node.tagName;
          if (tag === 'PRE' || tag === 'CODE' || tag === 'SVG' || tag === 'STYLE' || tag === 'SCRIPT') continue;
          if (node.classList && (node.classList.contains('katex') || node.classList.contains('md-code-block'))) continue;
          text += ' ' + (node.textContent || '');
        }
        if (text.length > 350) break;
      }
      return text;
    }

    scanRoot(scope) {
      if (!this.settings.enabled || !scope) return;
      if (scope.nodeType === 1 && scope.matches) {
        if (scope.matches(TARGET_SELECTORS) || scope.matches(INPUT_SELECTORS)) {
          this.processElement(scope);
        }
      }
      if (!scope.querySelectorAll) return;

      const elements = scope.querySelectorAll(TARGET_SELECTORS);
      for (let i = 0; i < elements.length; i++) {
        this.processElement(elements[i]);
      }

      const inputs = scope.querySelectorAll(INPUT_SELECTORS);
      for (let i = 0; i < inputs.length; i++) {
        this.processElement(inputs[i]);
      }
    }

    scheduleScan(node) {
      if (!node || !this.settings.enabled) return;
      const target = node.nodeType === 1 ? node : node.parentElement;
      if (!target || isSkippedElement(target)) return;

      this.pendingNodes.add(target);
      if (this.rafId !== null) return;

      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        const nodes = Array.from(this.pendingNodes);
        this.pendingNodes.clear();

        for (let i = 0; i < nodes.length; i++) {
          const el = nodes[i];
          if (!document.contains(el)) continue;
          if (el.matches && (el.matches(TARGET_SELECTORS) || el.matches(INPUT_SELECTORS))) {
            this.processElement(el);
          }
          this.scanRoot(el);
        }
      });
    }

    attachObserver() {
      if (this.observer) this.observer.disconnect();
      this.observer = new MutationObserver((mutations) => {
        if (!this.settings.enabled) return;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === 'characterData') {
            this.scheduleScan(m.target);
          } else if (m.type === 'childList') {
            for (let j = 0; j < m.addedNodes.length; j++) {
              this.scheduleScan(m.addedNodes[j]);
            }
            if (m.target) {
              this.scheduleScan(m.target);
            }
          }
        }
      });

      this.observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    attachInputListeners() {
      document.addEventListener('input', (e) => {
        const target = e.target;
        if (target && target.matches && target.matches(INPUT_SELECTORS)) {
          this.processElement(target);
        }
      }, true);
    }

    renderFloatingWidget() {
      if (!this.settings.showFloatingToggle) {
        if (this.floatingEl) {
          this.floatingEl.remove();
          this.floatingEl = null;
        }
        return;
      }

      if (document.getElementById('ds-rtl-floating-widget') || !document.body) return;

      const wrap = document.createElement('div');
      wrap.id = 'ds-rtl-floating-widget';

      wrap.innerHTML = `
        <div id="ds-rtl-floating-panel" role="dialog" aria-label="تنظیمات DeepSeek RTL">
          <div class="ds-rtl-row">
            <span class="ds-rtl-title">DeepSeek RTL</span>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="ds-rtl-fw-enabled" />
              <span>فعال</span>
            </label>
          </div>
          <div class="ds-rtl-row">
            <span>حالت</span>
            <select id="ds-rtl-fw-mode">
              <option value="auto">هوشمند (Auto)</option>
              <option value="force-rtl">اجبار RTL</option>
            </select>
          </div>
          <div class="ds-rtl-row">
            <span>فونت</span>
            <select id="ds-rtl-fw-font">
              <option value="vazirmatn">وزیرمتن (Vazirmatn)</option>
              <option value="system">سیستم</option>
              <option value="tahoma">Tahoma</option>
              <option value="segoe">Segoe UI</option>
            </select>
          </div>
          <div class="ds-rtl-row">
            <span>اندازه فونت</span>
            <span id="ds-rtl-fw-size-val">15px</span>
          </div>
          <input type="range" id="ds-rtl-fw-size" min="12" max="22" step="1" />
          <div class="ds-rtl-row">
            <span>فاصله خطوط</span>
            <span id="ds-rtl-fw-lh-val">1.85</span>
          </div>
          <input type="range" id="ds-rtl-fw-lh" min="1.3" max="2.4" step="0.05" />
          <button type="button" class="ds-rtl-reset" id="ds-rtl-fw-reset">بازگردانی تنظیمات پیش‌فرض</button>
        </div>
        <button type="button" id="ds-rtl-floating-btn" title="تنظیمات RTL دیپ‌سیک">
          <span class="ds-rtl-dot"></span>
          <span>RTL</span>
        </button>
      `;

      document.body.appendChild(wrap);
      this.floatingEl = wrap;

      const btn = wrap.querySelector('#ds-rtl-floating-btn');
      const panel = wrap.querySelector('#ds-rtl-floating-panel');

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('open');
      });

      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target)) {
          panel.classList.remove('open');
        }
      });

      const emit = (patch) => {
        const next = Object.assign({}, this.settings, patch);
        this.applySettings(next);
        if (this.onSettingsChange) {
          this.onSettingsChange(next);
        }
      };

      wrap.querySelector('#ds-rtl-fw-enabled').addEventListener('change', (e) => {
        emit({ enabled: e.target.checked });
      });
      wrap.querySelector('#ds-rtl-fw-mode').addEventListener('change', (e) => {
        emit({ mode: e.target.value });
      });
      wrap.querySelector('#ds-rtl-fw-font').addEventListener('change', (e) => {
        emit({ fontFamily: e.target.value });
      });
      wrap.querySelector('#ds-rtl-fw-size').addEventListener('input', (e) => {
        emit({ fontSize: Number(e.target.value) });
      });
      wrap.querySelector('#ds-rtl-fw-lh').addEventListener('input', (e) => {
        emit({ lineHeight: Number(e.target.value) });
      });
      wrap.querySelector('#ds-rtl-fw-reset').addEventListener('click', () => {
        emit(Object.assign({}, this.config.DEFAULT_SETTINGS, { showFloatingToggle: this.settings.showFloatingToggle }));
      });

      this.syncFloatingWidget();
    }

    syncFloatingWidget() {
      if (!this.settings.showFloatingToggle) {
        if (this.floatingEl) {
          this.floatingEl.remove();
          this.floatingEl = null;
        }
        return;
      }

      if (!this.floatingEl) {
        this.renderFloatingWidget();
        return;
      }

      const btn = this.floatingEl.querySelector('#ds-rtl-floating-btn');
      if (btn) btn.classList.toggle('is-off', !this.settings.enabled);

      const en = this.floatingEl.querySelector('#ds-rtl-fw-enabled');
      const mode = this.floatingEl.querySelector('#ds-rtl-fw-mode');
      const font = this.floatingEl.querySelector('#ds-rtl-fw-font');
      const size = this.floatingEl.querySelector('#ds-rtl-fw-size');
      const sizeVal = this.floatingEl.querySelector('#ds-rtl-fw-size-val');
      const lh = this.floatingEl.querySelector('#ds-rtl-fw-lh');
      const lhVal = this.floatingEl.querySelector('#ds-rtl-fw-lh-val');

      if (en) en.checked = Boolean(this.settings.enabled);
      if (mode) mode.value = this.settings.mode || 'auto';
      if (font) font.value = this.settings.fontFamily || 'vazirmatn';
      if (size) size.value = String(this.settings.fontSize || 15);
      if (sizeVal) sizeVal.textContent = `${this.settings.fontSize || 15}px`;
      if (lh) lh.value = String(this.settings.lineHeight || 1.85);
      if (lhVal) lhVal.textContent = Number(this.settings.lineHeight || 1.85).toFixed(2);
    }

    destroy() {
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.floatingEl) {
        this.floatingEl.remove();
        this.floatingEl = null;
      }
      this.clearAnnotations();
      this.started = false;
    }
  }

  root.DeepSeekRTLEngine = DeepSeekRTLEngine;
})(typeof window !== 'undefined' ? window : globalThis);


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
