---
created: 2026-12-28
type: master-upgrade-orchestrator
scope: "Complete Agent Execution Kit — Nour Al Quds ERP (Laravel 12 / Filament 5 / Multi-Branch / Apple UX) + Corporate Website (Next.js 16 Luxury B2B Upgrade)"
status: ready-for-execution
---

# 00 — دليل تشغيل الوكلاء الرئيسي وخارطة الترقية الشاملة (Master Agent Dispatch & Execution Orchestrator)

> **لأي وكيل برمجي (Antigravity / Claude Code / Codex) يبدأ العمل على الترقية:**  
> **اقرأ هذا الملف أولاً.** هذه الحزمة (`خطة الترقية الشاملة - Agent Execution Kit\`) هي **مرجع التنفيذ الكامل صفر الافتراضات (Zero-Assumption Execution Kit)**، مبنيةً على:
> - **٤٨٨ خطوة اختبار متصفح حيّ** على السيرفر الفعلي للـ ERP (`18` مستندًا مترابطًا `[QA-TEST]`).
> - **١,٤٥٩ اختبار `PHPUnit` فعلي** على `PostgreSQL 16.13` المعزولة (`main: 512/512`, `ws-b: 479/479`, `ws-d: 468/468`) + فحص `git merge-tree --write-tree` على جميع الـ ١٣ فرعًا/worktree.
> - **٦٣ جولة اختبار متصفح حقيقي (`Playwright Chromium-1223`)** و**٢٩ لقطة شاشة فعلية** للموقع الحي (`https://site.157.173.111.0.sslip.io`) عبر `1440×900` و`1280×800` و`390×844`.
> - **تدقيق كود الصندوق الأبيض الكامل (`file:line`)** لمستودعَي `C:\Projects\nour-al-quds` و`C:\Projects\nour-al-quds-web`.

---

## ١. فهرس مستندات الوكلاء (The 7 Specialist Specs)

| # | ملف المواصفة الهندسية | الحجم | الوكيل المسؤول عن تنفيذه لاحقًا |
|---|---|---|---|
| **00** | **`00-دليل-تشغيل-الوكلاء-Master-Upgrade-Orchestrator.md`** *(هذا الملف)* + `00-خطة-التحليل-والاختبار-والوكلاء.md` | — | **Lead Orchestrator** (توجيه الموجات ومنع التعارضات) |
| **01** | `01-خطة-وفحص-الباك-إند-والفروع-المعلقة-ERP-Backend-and-Branch-Audit.md` | 84 KB | **Backend & Merge Agent:** إنقاذ `ws-c`، دمج `ws-b`+`ws-d`+`ws-e`، وإصلاح `BE-01..BE-16` (P&L، الكاش، `5295`، الائتمان و`1130`، الشحن، `500`/`404`، أعمار الديون، دفتر المصنّع، `optionsLimit(500)`، `$isLazy=false`) |
| **02** | `02-مخطط-تعدد-الفروع-Multi-Branch-N-Units-Spec.md` | 129 KB | **Multi-Branch Agent:** تحويل الـ 27 سطرًا الثنائيًا إلى `BranchAccountResolver` + `BranchProvisioningService` + `journal_entry_lines.business_unit_id` + تسوية الفروع عبر `1160` + `ThreeBranchAccountingTest` |
| **03** | `03-مواصفة-الترقية-البريميوم-للـERP-Apple-Grade-UI-UX-Spec.md` | 87 KB | **Apple ERP UI/UX Agent:** فهرس أصناف محلي `<2ms` (`Alpine.store`)، شبكة باني فاتورة بلا سكرول على `1280px`، حل تداخل `ماسورة (×6)`، القضاء على `408+` N+1 في المواسير وبطء الأصناف، ٤ واجهات بالدور، تقليم القوائم لـ٢٨ وجهة، الكبسولات ٣٦٠°، و`Ctrl+K` |
| **04** | `04-تدقيق-الموقع-بالاختبار-الحي-وخطة-الترقية-Luxury-Website-Spec.md` (+ `screenshots/website/` 29 PNG) | 72 KB | **Luxury Website Agent:** تنظيف `npm ci`، إزالة `طماطم`/`صنف تجربة الجودة` والـ ١,٦١٢ صفحة مفردة بلا صور، بناء **١٤ صفحة نظام هندسي فخمة (`/systems/[slug]`)** + جداول مقاسات مطوية + `301`/`410` SEO + سلة مقايسات واتساب + فك ارتباط البناء بـ `120 req/min` + ترويسات الأمان |
| **05** | `05-تدقيق-الكود-الأمني-والصلاحيات-Whitebox-Security-Spec.md` | 111 KB | **Security & RBAC Agent:** بناء `T-010` كاملًا (إغلاق الـ 8 Resources و6 Widgets، استبدال الـ 28 `hasRole` وخطأ `storekeeper`، سدّ الـ 25 تسريب تكلفة، قفل IDOR `PurchaseBuilder` و`#[Locked]` ورفع SVG و`ImportPriceListPage` و6 ثغرات JSON-LD XSS وPath Traversal و`sudoers` ونسخ Cloudflare R2 الخارجي) |
| **06** | `06-خطة-الاختبار-الآلي-والجودة-QA-Playwright-and-PHPUnit-Harness.md` | 131 KB | **QA & Print/PDF Agent:** إصلاح نص المبلغ المختفي أبيض-على-أبيض في PDF السندات، إصلاح تباين كشوف الحساب، منع تقريب كسور الأمتار `number_format(..., 0)`، تعقيم `Formula Injection`، وبناء وتشغيل حزمة **10 اختبارات `PHPUnit` الثابتة** + **بوابة Playwright 3 مقاسات** |

---

## ٢. ترتيب التنفيذ الحتمي للوكلاء (Dependency-Safe Execution Waves)

```mermaid
flowchart TD
    W0["الموجة 0: الإنقاذ والدمج وتصليح بيئة الجهاز\n1) Rescue uncommitted ws-c templates\n2) Merge ws-b -> ws-d -> ws-e + resolve 6 conflicts\n3) composer install (ERP) + npm ci (Web)\n4) PHPUnit 0 failures baseline"] --> W1A
    W0 --> W1B
    W0 --> W3W

    subgraph ERP_TRACK["مسار ترقية الـ ERP (C:\\Projects\\nour-al-quds)"]
        W1A["الموجة 1A: القلب المحاسبي وتعدد الفروع (Agent 1 + 2)\n• BE-01..09 (P&L=GL, Cash->Treasury, Freight 4-case,\n  Credit/1130, FIFO Aging, 500/404, 5290, Lazy)\n• N-Branch Dimension + BranchAccountResolver + 1160"] --> W2A
        W1B["الموجة 1B: الأمن والصلاحيات والطباعة (Agent 5 + 6)\n• T-010 RBAC + CostVisibility (25 fixes)\n• Livewire #[Locked] + PurchaseBuilder IDOR + SVG\n• PDF White-on-White + Qty Decimals + Formula Inj\n• Off-Site R2 Backup + Disable DataCleanup in Prod"] --> W2A
        W2A["الموجة 2: ترقية تجربة Apple والسرعة (Agent 3)\n• <2ms Alpine Catalog Index + بحث نصار 20\n• Zero-Scroll 1280px Builder + +صنف جديد\n• Fix 408+ N+1 PipeLengths & Products (<200ms)\n• Top-Bar N-Branch Switcher + 4 Role Homes\n• 360 Smart Pills + Quick-Peek GL + Ctrl+K"] --> W4
    end

    subgraph WEB_TRACK["مسار ترقية الموقع الفخم (C:\\Projects\\nour-al-quds-web) — متوازٍ بالكامل!"]
        W3W["الموجة 3: الموقع التسويقي البريميوم (Agent 4 + 5)\n• Remove 1,612 imageless SKUs & test items (طماطم)\n• Build 14 Engineering System Pages + Size Matrices\n• Fix Header 41px Search + 10 EGIC Labels + Finishing\n• Fix 6 JSON-LD XSS + /img Traversal + Headers\n• Zero-ERP-Call Deterministic Build + 301/410 SEO"] --> W4
    end

    W4["الموجة 4: بوابة القبول والاعتماد الآلي قبل النشر (Agent 6)\n• 10 PHPUnit Financial/Security/3-Branch Invariants\n• Playwright 3-Viewport Gate (1440 / 1280 / 390)\n• Owner Approval -> Backup -> Deploy -> Reset Drift"]
```

---

## ٣. قواعد التشغيل الصارمة على جهاز أحمد (PC Execution Protocol)

1. **البيئة المثبّتة والمتحقّق منها على هذا الجهاز:**
   - **PHP 8.5.5:** `$env:PHPRC="C:\php"; & "C:\Users\ahmad\Downloads\php-8.5.5-Win32-vs17-x64\php.exe" -c C:\php\php.ini`
   - **Composer:** `php C:\ProgramData\ComposerSetup\bin\composer.phar`
   - **PostgreSQL 16.13:** الاختبارات على قاعدة معزولة فقط (`DB_DATABASE=nour_al_quds_test` أو نسخة لكل وكيل لمنع Deadlock).
   - **Playwright Chromium-1223:** `playwright-core` في `C:\Users\ahmad\AppData\Roaming\npm\node_modules\rea-agents\node_modules\playwright-core` مع المتصفح `C:\Users\ahmad\AppData\Local\ms-playwright\chromium-1223\chrome-win64\chrome.exe`.
2. **التزامن الآمن للوكلاء:**
   - يمكن تشغيل **مسار الـ ERP (`C:\Projects\nour-al-quds`)** و**مسار الموقع (`C:\Projects\nour-al-quds-web`)** في وقت واحد بدون أي تعارض!
   - داخل مستودع الـ ERP، يُمنع تشغيل وكيلين يعدّلان نفس ملفات `LedgerPostingService`/`InvoiceBuilder` أو يشغّلان `PHPUnit` على نفس القاعدة في نفس اللحظة — يُنفّذ الدمج في الموجة 0 أولاً ثم تُوزَّع الفروع النظيفة بـ `phpunit.<agent>.xml` منفصل.
3. **حفظ الأعمال غير الملتزمة قبل أي تنظيف:**
   - **تنبيه حرج من الوكيل 1:** لا تحذف `.claude\worktrees\ws-c-selling-d328b9` قبل حفظ ملفات قوالب طباعة التحصيل اليومي وتوريد الموردين غير الملتزمة (`daily-collection`, `supplier-remittance`, `SampleDocumentController`) في فرع إنقاذ `rescue/ws-c-document-templates`.
4. **بوابة النشر على السيرفر (`157.173.111.0`):**
   - نسخة احتياطية مشفّرة إلزامية + نسخة خارجية Cloudflare R2 قبل أي `migrate`.
   - ممنوع لمس `zz-clarimeta` أو `mailcow` أو إعادة تعيين `ufw`.
   - تعطيل الحسابات الاختبارية (`QA Apple Review`, `qa_all_perms`) وتدوير كلمات السر قبل دخول المستخدمين الأربعة.
   - مسح بقايا البيانات التجريبية (`[QA-TEST]` وانحراف `-111,888.49 ج.م` و`طماطم`) **بموافقة صريحة بنعم/لأ من أحمد فقط**.
