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
