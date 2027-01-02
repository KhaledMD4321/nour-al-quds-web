/**
 * Wave 4.3 — Playwright Chromium-1223 3-Viewport Website QA Gate (nour-al-quds-web)
 * Viewports: 1440x900 (desktop), 1280x800 (laptop), 390x844 (mobile RTL)
 *
 * Verifies: all 14 engineering system pages, core pages, 301/410 redirects (طماطم -> 410),
 * 0px horizontal overflow, >=44px mobile tap targets, 0 broken images/console errors,
 * security headers, JSON-LD validity, sitemap.xml hygiene, and interactive B2B WhatsApp RFQ Tray.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const require = createRequire(import.meta.url);
const PW_PATH = process.env.PLAYWRIGHT_CORE_PATH
  || 'C:/Users/ahmad/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core';
const { chromium } = require(PW_PATH);

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = resolve(HERE, '../..');
const ERP_EVIDENCE = resolve(WEB_ROOT, '..', 'nour-al-quds', 'upgrade-kit', 'qa-evidence');
const WEB_OUT = join(WEB_ROOT, 'upgrade-kit', 'qa-evidence', 'web');
const ERP_WEB_OUT = join(ERP_EVIDENCE, 'web');
mkdirSync(WEB_OUT, { recursive: true });
mkdirSync(ERP_WEB_OUT, { recursive: true });

const CHROME = process.env.CHROME_PATH || 'C:/Users/ahmad/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
const PORT = Number(process.env.QA_WEB_PORT || 3099);
const BASE = (process.env.QA_WEB_BASE_URL || `http://127.0.0.1:${PORT}`).replace(/\/$/, '');

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const SYSTEM_SLUGS = [
  'nassar-ppr',
  'nassar-ppr-insulated',
  'nassar-drainage-white',
  'nassar-drainage-gasket',
  'nassar-pressure-pipes',
  'egic-banninger-ppr',
  'egic-smarthome-pvc',
  'egic-kessel-drainage',
  'egic-pumps-connectors',
  'egic-adhesives-waterproofing',
  'egic-concealed-mixers',
  'egic-flush-plates',
  'dimatherm-ppr-green',
  'dimatherm-drainage-pvc',
];

const ROUTES = [
  { path: '/', shot: 'home' },
  { path: '/about', shot: null },
  { path: '/brands', shot: 'brands' },
  { path: '/brands/nsar', shot: null },
  { path: '/showroom', shot: null },
  { path: '/distribution', shot: null },
  { path: '/systems', shot: 'systems-directory' },
  { path: '/blog', shot: null },
  { path: '/blog/feeding-vs-drainage-pipes', shot: null },
  { path: '/faq', shot: null },
  { path: '/contact', shot: null },
  ...SYSTEM_SLUGS.map((s) => ({
    path: `/systems/${s}`,
    shot: (s === 'nassar-ppr' || s === 'egic-concealed-mixers') ? `system-${s}` : null,
  })),
];

function waitPort(port, ms = 30000) {
  const deadline = Date.now() + ms;
  return new Promise((ok, fail) => {
    const probe = () => {
      const s = net.connect(port, '127.0.0.1', () => { s.end(); ok(); });
      s.on('error', () => (Date.now() > deadline ? fail(new Error(`Timeout on port ${port}`)) : setTimeout(probe, 250)));
    };
    probe();
  });
}

let server = null;
if (!process.env.QA_WEB_BASE_URL) {
  server = spawn(process.execPath, [join(WEB_ROOT, 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(PORT)], {
    cwd: WEB_ROOT, stdio: 'ignore', env: { ...process.env, NODE_ENV: 'production' },
  });
  await waitPort(PORT);
}

const report = { startedAt: new Date().toISOString(), base: BASE, checks: [], failures: [] };
let browser = null;

try {
  browser = await chromium.launch({ executablePath: CHROME, headless: true });

  // 1) Security headers & 301/410 redirect checks (via direct fetch, zero browser auto-follow)
  const homeHeadersRes = await fetch(`${BASE}/`);
  const requiredHeaders = ['strict-transport-security', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'content-security-policy'];
  const missingHeaders = requiredHeaders.filter((h) => !homeHeadersRes.headers.get(h));
  const poweredBy = homeHeadersRes.headers.get('x-powered-by');
  const secOk = missingHeaders.length === 0 && !poweredBy;
  const secEntry = { viewport: 'http', route: 'security-headers', pass: secOk, missingHeaders, poweredBy, issues: secOk ? [] : [`missing=${missingHeaders.join(',')}, x-powered-by=${poweredBy}`] };
  report.checks.push(secEntry);
  if (!secEntry.pass) report.failures.push(secEntry);
  console.log(`${secEntry.pass ? '✔' : '✘'} [HTTP] security-headers`);

  const redirectChecks = [
    { path: '/products/1612-tmatm-prd-01612', expectedStatus: 410 },
    { path: `/products/${encodeURIComponent('1612-طماطم-prd-01612')}`, expectedStatus: 410 },
    { path: '/products/1611-snf-tgrb-algod-prd-01611', expectedStatus: 410 },
    { path: '/products/100-alboly-broblyn-20', expectedStatus: 301, expectedLocation: '/systems/nassar-ppr' },
    { path: '/categories/6-alboly-broblyn', expectedStatus: 301, expectedLocation: '/systems/nassar-ppr' },
    { path: '/categories/23-mx', expectedStatus: 301, expectedLocation: '/systems/egic-concealed-mixers' },
    { path: '/best-sellers', expectedStatus: 301, expectedLocation: '/systems' },
    { path: '/search', expectedStatus: 301, expectedLocation: '/systems' },
    { path: '/img/nsar/..%2F..%2Fpackage.json', expectedStatus: [400, 403, 404] },
  ];
  for (const rc of redirectChecks) {
    const r = await fetch(`${BASE}${rc.path}`, { redirect: 'manual' });
    const okStatus = Array.isArray(rc.expectedStatus) ? rc.expectedStatus.includes(r.status) : r.status === rc.expectedStatus;
    const loc = r.headers.get('location') || '';
    const okLoc = !rc.expectedLocation || loc.endsWith(rc.expectedLocation);
    const ok = okStatus && okLoc;
    const entry = { viewport: 'http', route: rc.path, pass: ok, status: r.status, location: loc, issues: ok ? [] : [`status=${r.status}, location=${loc}`] };
    report.checks.push(entry);
    if (!entry.pass) report.failures.push(entry);
    console.log(`${entry.pass ? '✔' : '✘'} [HTTP] ${rc.path} -> ${r.status}${loc ? ' ' + loc : ''}`);
  }

  // Sitemap hygiene check
  const smRes = await fetch(`${BASE}/sitemap.xml`);
  const smXml = await smRes.text();
  const smUrls = (smXml.match(/<loc>/g) || []).length;
  const smOk = smRes.status === 200 && smUrls >= 25 && !smXml.includes('/products/') && !smXml.includes('tmatm');
  const smEntry = { viewport: 'http', route: '/sitemap.xml', pass: smOk, urlCount: smUrls, bytes: smXml.length, issues: smOk ? [] : [`status=${smRes.status}, urls=${smUrls}`] };
  report.checks.push(smEntry);
  if (!smEntry.pass) report.failures.push(smEntry);
  console.log(`${smEntry.pass ? '✔' : '✘'} [HTTP] /sitemap.xml (${smUrls} URLs, ${smXml.length}B)`);

  // 2) Full 3-Viewport Route Matrix
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: 'ar-EG' });
    const page = await context.newPage();

    const consoleErrors = [];
    const httpErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const t = m.text();
        if (!t.includes('fonts.googleapis') && !t.includes('fonts.gstatic')) consoleErrors.push(t);
      }
    });
    page.on('response', (r) => { if (r.status() >= 400) httpErrors.push(`${r.status()} ${r.url()}`); });

    for (const r of ROUTES) {
      consoleErrors.length = 0;
      httpErrors.length = 0;
      const t0 = Date.now();
      const resp = await page.goto(`${BASE}${r.path}`, { waitUntil: 'networkidle', timeout: 30000 });
      const loadMs = Date.now() - t0;

      const audit = await page.evaluate((isMobile) => {
        const doc = document.documentElement;
        const overflowPx = Math.round(doc.scrollWidth - doc.clientWidth);
        const brokenImages = Array.from(document.querySelectorAll('img'))
          .filter((img) => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
          .map((img) => img.getAttribute('src'));
        const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const h1Count = document.querySelectorAll('h1').length;

        // Validate every JSON-LD script block parses cleanly
        const jsonLdErrors = [];
        document.querySelectorAll('script[type="application/ld+json"]').forEach((sc, idx) => {
          try { JSON.parse(sc.textContent || ''); } catch (e) { jsonLdErrors.push(`LD#${idx}: ${e.message}`); }
        });

        // Mobile tap target audit (>=44px on primary visible interactive buttons/links inside header/nav/main actions)
        const smallTargets = [];
        if (isMobile) {
          document.querySelectorAll('header a, header button, nav a, nav button, [data-rfq-toggle]').forEach((el) => {
            if (el.offsetParent === null) return;
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && (rect.width < 43.5 || rect.height < 43.5)) {
              smallTargets.push(`${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 15)}(${Math.round(rect.width)}x${Math.round(rect.height)})`);
            }
          });
        }

        const badWaLinks = Array.from(document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp"]'))
          .filter((a) => !/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(a.href))
          .map((a) => a.href);

        return {
          dir: doc.getAttribute('dir'),
          lang: doc.getAttribute('lang'),
          title: document.title.trim(),
          metaDescLen: metaDesc.trim().length,
          h1Count,
          overflowPx,
          brokenImages,
          jsonLdErrors,
          smallTargets,
          badWaLinks,
        };
      }, vp.name === 'mobile-390');

      const issues = [];
      if (!resp || resp.status() >= 400) issues.push(`HTTP ${resp?.status()}`);
      if (httpErrors.length) issues.push(`HTTP errors: ${httpErrors.slice(0, 5).join(' | ')}`);
      if (consoleErrors.length) issues.push(`Console errors: ${consoleErrors.slice(0, 5).join(' | ')}`);
      if (audit.dir !== 'rtl') issues.push(`dir="${audit.dir}"`);
      if (audit.overflowPx > 1) issues.push(`overflow=+${audit.overflowPx}px`);
      if (audit.brokenImages.length) issues.push(`brokenImgs=${audit.brokenImages.join(',')}`);
      if (audit.title.length < 5) issues.push('short <title>');
      if (audit.metaDescLen < 20) issues.push('short meta description');
      if (audit.h1Count !== 1) issues.push(`h1Count=${audit.h1Count}`);
      if (audit.jsonLdErrors.length) issues.push(`JSON-LD: ${audit.jsonLdErrors.join('; ')}`);
      if (audit.smallTargets.length) issues.push(`smallTapTargets: ${audit.smallTargets.slice(0, 5).join(', ')}`);
      if (audit.badWaLinks.length) issues.push(`badWa=${audit.badWaLinks.join(',')}`);

      let shotFile = null;
      if (r.shot) {
        shotFile = `${vp.name}__${r.shot}.png`;
        await page.screenshot({ path: join(WEB_OUT, shotFile), fullPage: true });
        copyFileSync(join(WEB_OUT, shotFile), join(ERP_WEB_OUT, shotFile));
      }

      const entry = { viewport: vp.name, route: r.path, loadMs, pass: issues.length === 0, issues, screenshot: shotFile };
      report.checks.push(entry);
      if (!entry.pass) report.failures.push(entry);
      console.log(`${entry.pass ? '✔' : '✘'} [${vp.name}] ${r.path} (${loadMs}ms)${entry.pass ? '' : ' => ' + issues.join(' ; ')}`);
    }

    // 3) Interactive B2B WhatsApp RFQ Tray check on desktop-1440
    if (vp.name === 'desktop-1440') {
      await page.goto(`${BASE}/systems/nassar-ppr`, { waitUntil: 'networkidle' });
      const sizeBtn = page.getByRole('button', { name: /أضف|طلب تسعير|32 مم/ }).first();
      if (await sizeBtn.count() > 0) {
        await sizeBtn.click();
        await page.waitForTimeout(400);
      }
      // Expand RFQ tray if floating toggle present
      const rfqToggle = page.locator('[data-rfq-toggle], button:has-text("قائمة الطلب"), button:has-text("طلب تسعير")').first();
      if (await rfqToggle.count() > 0) {
        await rfqToggle.click();
        await page.waitForTimeout(300);
      }
      const waHref = await page.evaluate(() => {
        const a = Array.from(document.querySelectorAll('a[href^="https://wa.me/"]')).find((el) => el.href.includes('text='));
        return a ? a.href : '';
      });
      const rfqOk = waHref.startsWith('https://wa.me/') && waHref.includes('text=');
      const rfqEntry = { viewport: vp.name, route: 'interactive-whatsapp-rfq-tray', pass: rfqOk, waHref: waHref.slice(0, 120), issues: rfqOk ? [] : ['No valid wa.me RFQ quote link found'] };
      report.checks.push(rfqEntry);
      if (!rfqEntry.pass) report.failures.push(rfqEntry);
      console.log(`${rfqEntry.pass ? '✔' : '✘'} [${vp.name}] interactive-whatsapp-rfq-tray`);
    }

    await context.close();
  }
} finally {
  if (browser) await browser.close();
  if (server) server.kill('SIGTERM');
  report.finishedAt = new Date().toISOString();
  report.summary = { total: report.checks.length, passed: report.checks.length - report.failures.length, failed: report.failures.length };
  const json = JSON.stringify(report, null, 2);
  writeFileSync(join(WEB_OUT, 'qa-web-results.json'), json);
  writeFileSync(join(ERP_EVIDENCE, 'qa-web-results.json'), json);
  console.log(`\nWEB QA GATE: ${report.summary.passed}/${report.summary.total} PASSED (${report.summary.failed} failed)`);
  process.exitCode = report.failures.length > 0 ? 1 : 0;
}
