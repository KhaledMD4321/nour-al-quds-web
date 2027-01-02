# Wave 3 Tracker — Luxury Corporate B2B Website (`nour-al-quds-web`)

- **Branch:** `upgrade/luxury-corporate-v2` (local + GitHub only — **never** deployed to `157.173.111.0`)
- **Constraint:** Active ERP wave is committing in `C:\Projects\nour-al-quds`; Wave 3 status and commit SHAs are tracked strictly here.

| Task | Status | Commit SHA | Verification Summary |
|---|---|---|---|
| **W3.1 — Security & Hygiene Hardening** (`specs/05` §2.C + `specs/04`) | ✅ Complete | `1fd4aac` | `safeJsonLd()` on all 6 JSON-LD blocks; `/img/[brand]/[file]/route.ts` allowlist + `path.resolve`/`realpath` containment + `nosniff`; `safeExternalUrl()` (`https:`/`mailto:`/`tel:`) on CMS URLs; HTTP security headers in `next.config.ts`; `SiteContactProvider` + `getSiteConfig()` wired through `blog/[slug]`, `not-found.tsx`, `error.tsx`, `Header`, `Footer`, `contact`, `WhatsAppFab` with `<bdi dir="ltr">`. `npx tsc --noEmit`: 0 errors · `npm run lint`: 0 errors. |
| **W3.2 — 14 Luxury Arabic Engineering System Pages & Collapsible Size Matrices** (`specs/04`) | ✅ Complete | `4249ee6` | Built `/systems` & `/systems/[slug]` SSG catalog (5 Nassar Group exclusive, 5 EGIC rough-in, 2 EGIC finishing eliminating `"تشطيب قريباً"`, 2 Dima Therm), `EGIC_CODE_MAP` decoding all 10 cryptic EGIC codes (`BR/SM/KS/MP/NC/SG/SL/BU/MX/FT`), architectural blueprint SVGs (`SystemDiagram`), collapsible `EngineeringMatrix` with selectable diameters, downloadable PDF pricelist CTA, instant multi-token Arabic search (`SystemsDirectory`), and persistent B2B WhatsApp RFQ Tray (`RfqContext` + `RfqTray`). `npx tsc --noEmit`: 0 errors · `npm run lint`: 0 errors. |
| **W3.3 — Retire Noisy SKU Grids, 301/410 SEO, UI/CLS/Tap Targets & Deterministic Build** (`specs/04`) | 🔄 In Progress | — | Pending implementation, `npm run build`, and Playwright 3-viewport verification |
