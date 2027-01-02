# Wave 3 Tracker — Luxury Corporate B2B Website (`nour-al-quds-web`)

- **Branch:** `upgrade/luxury-corporate-v2` (local + GitHub only — **never** deployed to `157.173.111.0`)
- **Constraint:** Active ERP wave is committing in `C:\Projects\nour-al-quds`; Wave 3 status and commit SHAs are tracked strictly here.
- **Overall Status:** ✅ **100% Complete (`W3.1` → `W3.3` verified & pushed)**

| Task | Status | Commit SHA | Verification Summary |
|---|---|---|---|
| **W3.1 — Security & Hygiene Hardening** (`specs/05` §2.C + `specs/04`) | ✅ Complete | `1fd4aac` | `safeJsonLd()` on all 6 JSON-LD blocks; `/img/[brand]/[file]/route.ts` strict `.webp`/`.png`/`.jpg`/`.jpeg` allowlist + `path.resolve`/`realpath` containment + `nosniff`; `safeExternalUrl()` (`https:`/`mailto:`/`tel:`) on CMS URLs; HTTP security headers (`HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `CSP`) + `poweredByHeader: false` in `next.config.ts`; `SiteContactProvider` + `getSiteConfig()` wired through `blog/[slug]`, `not-found.tsx`, `error.tsx`, `Header`, `Footer`, `contact`, `WhatsAppFab` with `<bdi dir="ltr">`. `npx tsc --noEmit`: 0 errors · `npm run lint`: 0 errors. |
| **W3.2 — 14 Luxury Arabic Engineering System Pages & Collapsible Size Matrices** (`specs/04`) | ✅ Complete | `4249ee6` | Built `/systems` & `/systems/[slug]` SSG catalog (5 Nassar Group exclusive, 5 EGIC rough-in, 2 EGIC finishing eliminating `"تشطيب قريباً"`, 2 Dima Therm), `EGIC_CODE_MAP` decoding all 10 cryptic EGIC codes (`BR/SM/KS/MP/NC/SG/SL/BU/MX/FT`), architectural blueprint SVGs (`SystemDiagram`), collapsible `EngineeringMatrix` with selectable diameters, downloadable PDF pricelist CTA, instant multi-token Arabic search (`SystemsDirectory`), and persistent B2B WhatsApp RFQ Tray (`RfqContext` + `RfqTray`). `npx tsc --noEmit`: 0 errors · `npm run lint`: 0 errors. |
| **W3.3 — Retire Noisy SKU Grids, 301/410 SEO, UI/CLS/Tap Targets & Deterministic Build** (`specs/04`) | ✅ Complete | `8d030ff` | Retired 13 noisy SKU files (`/products/[slug]/page.tsx`, `/categories/[slug]/page.tsx`, `/best-sellers`, `/search`, `ProductCard`, `ProductImage`, `ProductTypeArt`, `CategoryBrowser`, `CategoryTile`, `categoryIcons`, `categoryNames`, `content`, `productType`). Added exact `301` redirects in `next.config.ts` & `src/app/products/[slug]/route.ts`, plus `410 Gone` for leaked test/QA items (`1612-tmatm-*`, `1611-*`). Fixed header search input (`41px` → `239px`), mobile header height (`103px` → `63px`), mobile tap targets (`>= 44×44px`), Nassar `"nsar"` → `"نصار جروب — وكيل حصري"` (first card on `/brands`), editorial layout alignment, Arabic unit BiDi chips (`20 مم`, `32 مم`), `RfqTray`/`WhatsAppFab` coexistence, Home canonical + `Organization`/`WebSite` JSON-LD, dynamic CMS sitemap (`39` URLs / `6,828` bytes), and deterministic zero-ERP-throttle build (`45/45` static pages in `694ms`). |

## Final Acceptance Verification (`W3.3`)

- `npx next typegen` + `npx tsc --noEmit` → **0 errors**
- `npm run lint` → **0 errors, 0 warnings**
- `npm run build` (with local ERP offline at `127.0.0.1:8001`) → **PASS** (`45/45` pages compiled in `2.4s`, generated in `694ms`, 0 retries / 0 `429` throttles)
- Playwright Chromium `chromium-1223` across `1440×900`, `1280×800`, `390×844` (18 routes × 3 viewports) → **54/54 PASSED (`0` failures)**
  - Horizontal overflow: **0px** across all 54 checks
  - Broken images / console errors / page errors / HTTP `>=400`: **0**
  - CLS on `/`, `/systems`, `/blog/feeding-vs-drainage-pipes`, `/about`: **`0.000`** on all 3 viewports
  - Desktop header search `<input>` width: **`239px`** (`1440×900` & `1280×800`)
  - Mobile sticky header height: **`63px`** (`390×844`)
  - Mobile tap targets `< 44px`: **0**
  - Redirects / `410 Gone` / `/img` path-traversal checks: **17/17 PASSED**
  - Interactive `"ماسورة نصار"` search on `/systems`: **4** Nassar pipe systems returned
  - Interactive RFQ Tray (`32 مم` on `/systems/nassar-ppr`): **visible & generated valid `https://wa.me/...` quote**
  - `/sitemap.xml`: **`200 OK` · `39` URLs · `6,828` bytes · 0 `/products/` · 0 `tmatm`**
  - Security headers verified: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`; `X-Powered-By` stripped.

## Owner Pre-Launch Reminders (Not Changed in Repo)
- Replace placeholder phone/WhatsApp (`+201000000000` / `٠١٠٠ ٠٠٠ ٠٠٠٠`) and generic Maps URL inside ERP CMS + `src/lib/site.ts` before live deployment.
- Point `NEXT_PUBLIC_SITE_URL` to the production domain (replacing temporary `sslip.io` / `.example`) and upload real system photography + official manufacturer PDF catalogs.
