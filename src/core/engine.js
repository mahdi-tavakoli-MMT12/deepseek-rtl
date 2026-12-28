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
