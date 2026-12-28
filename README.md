# DeepSeek RTL

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Manifest V3](https://img.shields.io/badge/Extension-Manifest%20V3-4f46e5.svg)
![Electron](https://img.shields.io/badge/Desktop-Electron-0ea5e9.svg)
![Languages](https://img.shields.io/badge/RTL-Persian%20%7C%20Arabic%20%7C%20Hebrew-22c55e.svg)

Smart Right-to-Left (RTL), BiDi, and **Vazirmatn** typography for **DeepSeek** — works on both **Web (`chat.deepseek.com`)** and **Desktop (Electron / App Launcher)**, inspired by [`mmnaderi/antigravity-rtl`](https://github.com/mmnaderi/antigravity-rtl).

---

## فارسی (Persian Guide)

راست‌چین هوشمند (Smart RTL / BiDi) و تایپوگرافی استاندارد فارسی، عربی و عبری برای **DeepSeek** با حفظ کامل حالت چپ‌چین (LTR) برای بلوک‌های کد و فرمول‌های ریاضی.

### ویژگی‌ها
- **تشخیص هوشمند جهت متن (Auto BiDi):** پاراگراف‌ها، لیست‌ها، تیترها، نقل‌قول‌ها، جدول‌ها و بخش reasoning فارسی/عربی/عبری را راست‌چین می‌کند و متن‌های انگلیسی را چپ‌چین نگه می‌دارد.
- **ایزوله‌سازی کامل کد و فرمول (Strict LTR):** بلوک‌های `pre` و `code`، ویرایشگرها، فرمول‌های KaTeX/MathJax و نمودارهای SVG/Mermaid همیشه چپ‌چین باقی می‌مانند.
- **پشتیبانی از استریم زنده پاسخ‌ها:** با `MutationObserver` و `requestAnimationFrame` بدون افت سرعت در حین تولید پاسخ کار می‌کند.
- **تایپوگرافی قابل شخصی‌سازی:** انتخاب فونت (`Vazirmatn`، سیستم، `Tahoma`، `Segoe UI`)، اندازه فونت و فاصله خطوط.
- **راست‌چین هوشمند کادر تایپ (Input):** با شروع تایپ فارسی، جهت ورودی به‌طور خودکار RTL می‌شود.
- **سه روش استفاده از یک هسته مشترک (`src/core/`):**
  1. اکستنشن مرورگر (Chrome / Edge / Brave)
  2. Userscript (Tampermonkey / Violentmonkey روی دسکتاپ و موبایل)
  3. اپلیکیشن دسکتاپ (لانچر سریع `Start-DeepSeek-RTL.bat` و نسخه Electron)

### ۱. نصب اکستنشن مرورگر (Chrome / Edge / Brave) — روش اصلی و پیشنهادی
> **مهم:** برای اینکه راست‌چین و فونت فارسی در **نسخه وب** و همچنین در **پنجره اپ دسکتاپ (`Start-DeepSeek-RTL.bat`)** فعال شود، حتماً یک‌بار اکستنشن را به روش زیر نصب کنید (کروم جدید فلگ `--load-extension` را در لانچرها نادیده می‌گیرد):

1. یک تب جدید در **Chrome** یا **Edge** باز کنید و به آدرس `chrome://extensions` (یا `edge://extensions`) بروید.
2. گوشه بالا سمت راست، گزینه **Developer mode** را روشن کنید.
3. گوشه بالا سمت چپ، روی دکمه **Load unpacked** کلیک کنید.
4. پوشه `extension/` داخل این پروژه را انتخاب کنید (مثلاً `C:\Users\Mahdi\Desktop\DeepSeek-RTL\extension`).
5. وارد [chat.deepseek.com](https://chat.deepseek.com) شوید و صفحه را یک‌بار **Refresh (`Ctrl+R` یا `F5`)** کنید.

> پس از این یک‌بار نصب، اکستنشن به‌صورت دائمی هم در **مرورگر عادی** و هم در **پنجره اپ دسکتاپ (`Start-DeepSeek-RTL.bat`)** فعال می‌ماند.

### رفع مشکل احتمالی (Troubleshooting)
- **متن‌ها هنوز چپ‌چین هستند یا فونت تغییر نکرده؟** مطمئن شوید اکستنشن از مسیر `chrome://extensions` ← **Developer mode** ← **Load unpacked** نصب و روشن شده باشد و صفحه دیپ‌سیک را رفرش (`F5`) کنید.
- **خطای `ERR_TIMED_OUT` در صفحه دیپ‌سیک:** مربوط به اتصال اینترنت / VPN / پروکسی است. مطمئن شوید VPN سیستمی یا اکستنشن VPN مرورگر روشن است. `Start-DeepSeek-RTL.bat` از پروفایل پیش‌فرض مرورگر شما استفاده می‌کند تا لاگین‌ها و VPN شما حفظ شوند.

### ۲. نصب Userscript (وب و موبایل)
فایل [`userscript/deepseek-rtl.user.js`](userscript/deepseek-rtl.user.js) را در **Tampermonkey** یا **Violentmonkey** ایمپورت کنید.

### ۳. اجرای نسخه دسکتاپ (ویندوز)
- **اجرای سریع (بدون نیاز به نصب):** فایل `Start-DeepSeek-RTL.bat` را اجرا کنید.
- **ساخت فایل اجرایی مستقل Electron (`.exe`):**
  ```powershell
  .\Build-Desktop-Exe.bat
  ```
  یا دستی:
  ```bash
  npm install --prefix desktop
  npm --prefix desktop start
  npm --prefix desktop run dist
  ```

---

## English Quick Start

### Browser Extension (Manifest V3)
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.
4. Visit [chat.deepseek.com](https://chat.deepseek.com).

### Userscript (Tampermonkey / Violentmonkey)
Install [`userscript/deepseek-rtl.user.js`](userscript/deepseek-rtl.user.js) in your userscript manager.

### Desktop App (Electron)
```bash
npm install --prefix desktop
npm --prefix desktop start
# Build installer / portable executable:
npm --prefix desktop run dist
```

Shortcut: `Ctrl+Shift+R` toggles RTL on/off in the Electron desktop app.

---

## Project Structure

```text
deepseek-rtl/
├── src/core/               # Shared RTL/BiDi engine (config.js, engine.js, rtl.css)
├── extension/              # Manifest V3 browser extension + popup UI
├── userscript/             # Standalone Tampermonkey / Violentmonkey userscript
├── desktop/                # Electron desktop wrapper for chat.deepseek.com
├── scripts/                # Build & pure-Node PNG icon generator
├── Start-DeepSeek-RTL.bat  # One-click standalone desktop window launcher (Windows)
├── Build-Desktop-Exe.bat   # One-click Electron .exe builder (Windows)
├── .gitignore
├── LICENSE
└── README.md
```

## Rebuild Shared Core

Whenever you edit files in `src/core/`, rebuild all targets (extension, userscript, and desktop core) with:

```bash
npm run build
```

## Credits
- Inspired by [`mmnaderi/antigravity-rtl`](https://github.com/mmnaderi/antigravity-rtl)
- Font: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar

## License
[MIT](LICENSE)
