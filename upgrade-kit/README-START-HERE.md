# START HERE — Nour Al Quds Corporate Website Luxury Upgrade Kit (`nour-al-quds-web`)

> **Any AI Agent starting or resuming Website work MUST read this file and `C:\Projects\nour-al-quds\upgrade-kit\WAVE_TRACKER.md` first.**

1. **LOCAL & GITHUB ONLY — DO NOT DEPLOY TO LIVE SERVER (`157.173.111.0`):**
   - Work strictly on branch **`upgrade/luxury-corporate-v2`** in `C:\Projects\nour-al-quds-web`. Keep `main` untouched until Ahmed approves final publishing after Wave 4.
2. **Master Tracker & Prompts:**
   - Master Progress Tracker: `C:\Projects\nour-al-quds\upgrade-kit\WAVE_TRACKER.md` (**Wave 3: `W3.1` → `W3.3`**).
   - Ready Prompt: `C:\Projects\nour-al-quds\upgrade-kit\SESSION_PROMPTS.md` (`[NQ-Wave-3]`).
3. **Specs Included in `./specs/` & `./screenshots/website/`:**
   - `specs/04-تدقيق-الموقع-بالاختبار-الحي-وخطة-الترقية-Luxury-Website-Spec.md` — Full 63-run Playwright live audit + exact file-by-file blueprint to replace the 1,612 noisy imageless SKU pages (and leaked `طماطم` test items) with **14 Prestigious Arabic Engineering System Pages (`/systems/[slug]`)**, Collapsible Engineering Size Matrices, `301`/`410` SEO rules, and deterministic zero-ERP-throttle `next build`.
   - `specs/05-تدقيق-الكود-الأمني-والصلاحيات-Whitebox-Security-Spec.md` (§2.C) — Fixes for the 6 JSON-LD Stored XSS vectors, `/img/[brand]/[file]/route.ts` path containment, CMS URL sanitization, and `next.config.ts` security headers.
   - `specs/06-خطة-الاختبار-الآلي-والجودة-QA-Playwright-and-PHPUnit-Harness.md` (`qa-gate-web.mjs`) — Automated Playwright Chromium-1223 (`C:\Users\ahmad\AppData\Local\ms-playwright\chromium-1223\chrome-win64\chrome.exe`) 3-viewport (`1440×900`, `1280×800`, `390×844`) acceptance gate.
