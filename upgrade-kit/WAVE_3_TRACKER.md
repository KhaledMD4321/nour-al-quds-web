# Wave 3 Tracker — Luxury Corporate B2B Website (`nour-al-quds-web`)

- **Branch:** `upgrade/luxury-corporate-v2` (local + GitHub only — **never** deployed to `157.173.111.0`)
- **Constraint:** Active ERP wave is committing in `C:\Projects\nour-al-quds`; Wave 3 status and commit SHAs are tracked strictly here.

| Task | Status | Commit SHA | Verification Summary |
|---|---|---|---|
| **W3.1 — Security & Hygiene Hardening** (`specs/05` §2.C + `specs/04`) | ✅ Complete | `1fd4aac` | `safeJsonLd()` on all 6 JSON-LD blocks; `/img/[brand]/[file]/route.ts` allowlist + `path.resolve`/`realpath` containment + `nosniff`; `safeExternalUrl()` (`https:`/`mailto:`/`tel:`) on CMS URLs; HTTP security headers in `next.config.ts`; `SiteContactProvider` + `getSiteConfig()` wired through `blog/[slug]`, `not-found.tsx`, `error.tsx`, `Header`, `Footer`, `contact`, `WhatsAppFab` with `<bdi dir="ltr">`. `npx tsc --noEmit`: 0 errors · `npm run lint`: 0 errors. |
| **W3.2 — 14 Luxury Arabic Engineering System Pages & Collapsible Size Matrices** (`specs/04`) | 🔄 In Progress | — | Pending implementation & verification |
| **W3.3 — Retire Noisy SKU Grids, 301/410 SEO, UI/CLS/Tap Targets & Deterministic Build** (`specs/04`) | ⏳ Pending | — | Pending implementation, `npm run build`, and Playwright 3-viewport verification |
