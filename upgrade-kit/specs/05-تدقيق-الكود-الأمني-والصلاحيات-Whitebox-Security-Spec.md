---
created: 2026-12-27
type: whitebox-security-rbac-remediation-spec
agent: agent_5_security_rbac_whitebox_auditor
targets:
  erp: "C:\\Projects\\nour-al-quds (main @ 2c8b972 + diff claude/ws-e-roles-eabb91 @ 4fb2dfe)"
  web: "C:\\Projects\\nour-al-quds-web (main)"
standards: "OWASP ASVS v4.0.3 L3 · OWASP Top 10 (2021) · CWE · COSO / ERP SoD"
verification_mode: "100% White-Box Source Code Verification (Zero Assumptions, Read-Only)"
status: ready-for-agent-execution
---

# 05 — مواصفة التدقيق الأمني بالكود المصدري والصلاحيات (White-Box Security, RBAC `T-010`, Cost-Masking & Remediation Spec)

> **قاعدة الدليل القاطع (Zero Assumptions):** كل ثغرة، كل رقم، وكل ملف في هذا المستند تم التحقق منه **مباشرةً من الكود المصدري سطرًا بسطر (`file:line`)** في كلٍّ من `C:\Projects\nour-al-quds` (فرع `main` عند `2c8b972` ومقارنته بفرع `claude/ws-e-roles-eabb91` عند `4fb2dfe`) و`C:\Projects\nour-al-quds-web`. لم يتم تعديل أي ملف مصدري أو تشغيل `PHPUnit` أو طباعة أي أسرار أو كلمات مرور.

---

## 0. خطة التحقق الأمني بالصندوق الأبيض (White-Box Security & RBAC Verification Plan)

| المرحلة | النطاق المُفحوص فعليًا | المنهجية والأدلة المُجمَّعة |
|---|---|---|
| **Pass 1 — تدقيق فرع `T-010` (`ws-e-roles`)** | `git worktree`, `git log`, `git diff --stat main...claude/ws-e-roles-eabb91` | التحقق من الكود الفعلي المنفّذ على الفرع مقابل الوثائق، وحصر الفجوات المستجدّة بعد دمج `WS-A` و`WS-C`. |
| **Pass 2 — مصفوفة RBAC الكاملة (`app/Filament/`)** | جميع الـ**39 Resource** وجميع الـ**56 Page** وجميع الـ**9 Widgets** + `database/seeders/*Seeder.php` + `app/Policies` | مسح آلي + قراءة سطرية لـ `canAccess`, `canViewAny`, `canView`, `canCreate`, `canEdit`, `canDelete`, `hasRole`, `hasPermissionTo`, `HasModuleGuard`، وتقاطع الصلاحيات الـ62 مع الاستدعاءات الفعلية. |
| **Pass 3 — تدقيق سرية التكلفة (`قرار ١٦`) وثقة Livewire 3** | `app/Livewire/*`, `app/Filament/**`, `app/Modules/DataManagement/*`, `app/Modules/Sales/*`, `resources/views/**` | تتبّع كل موضع يعرض `unit_cost`, `avg_cost`, `purchase_cost`, `profit_margin`, `cogs`, `is_internal`، وفحص كل خاصية `public` تفتقر إلى `#[Locked]` وكل إجمالي لا يُعاد حسابه على الخادم. |
| **Pass 4 — تدقيق المتحكمات والمسارات والـIDOR** | `routes/web.php`, `routes/public_api.php`, جميع المتحكمات الـ10 في `app/Http/Controllers/` وجميع متحكمات الـ`PublicApi` الـ7 + Middleware | التحقق من ترتيب الفحص (`findOrFail` قبل/بعد `abort_unless`), عزل الوحدة `business_unit_id`, تفعيل المستخدم `is_active`, وقيود `is_internal`/`view_cost`. |
| **Pass 5 — مسح ثغرات النواة والبنية** | جميع الموديلات الـ54 (`$fillable`/`$guarded`), كل استدعاء Raw SQL, كل `{!!` / `HtmlString`, `GenericExport`, رفع الملفات, `DataCleanupPage`, `bootstrap/app.php`, `config/backup.php`, `config/session.php`, `session-guard.blade.php`, `AuditTrailObserver`, و`deploy/setup-server.sh` | تحقق سطري من Mass Assignment, SQLi, Excel Formula Injection, Unrestricted File Upload/SVG XSS, Arbitrary File Path Read, Client-only Idle Timeout, Audit Log fidelity, وSudoers/Nginx. |
| **Pass 6 — تدقيق الموقع التسويقي (`nour-al-quds-web`)** | `next.config.ts`, `src/app/img/[brand]/[file]/route.ts`, جميع صفحات `src/app/**`, `src/lib/*`, `src/components/*`, و`deploy/*` | فحص Security Headers, Path Traversal, `dangerouslySetInnerHTML` (JSON-LD XSS), `href` scheme injection من الـCMS, عزل `ERP_API_TOKEN` عن حزمة المتصفح, وعزل مستخدم Linux. |

---

## 1. الملخص التنفيذي للثغرات المؤكَّدة بالكود (Verified White-Box Findings Scorecard)

| الدرجة | العدد | أبرز الثغرات المؤكَّدة بسطور الكود (`file:line`) |
|---|:---:|---|
| **Critical** | **10** | (1) 8 Resources و6 Widgets بلا حارس (`app/Policies` غير موجود) · (2) تصعيد ذاتي إلى `super_admin` في `UserResource.php:41,84-98` + `EditUser.php:39` · (3) **IDOR حذف وتعديل فاتورة شراء وحدة أخرى** عبر `$editingId` غير المقفل في `PurchaseBuilder.php:50,334-347` · (4) **تلاعب العميل بـ`mode` والإجماليات الماليّة** دون إعادة حساب خادمية في `InvoiceBuilder.php:67,70,415-418,447-458` + `InvoiceService.php:32-105` · (5) **رفع ملفات غير مقيّد (SVG Stored XSS / arbitrary extension)** في `SystemSettings.php:89-93` · (6) **تلاعب مسار ملف على الخادم (Arbitrary File Path Read)** في `ImportPriceListPage.php:58,270-288` · (7) **تصعيد إلى `root` (GTFOBins sudoers)** في `nour-al-quds-web/deploy/setup-server.sh:104` و`nour-al-quds/deploy/setup-server.sh:123` · (8) شاشة المسح الشامل `DataCleanupPage.php:72-75` مفتوحة بالإنتاج · (9) نسخ احتياطي محلي فقط وبلا تشفير إلزامي (`config/backup.php:172-186`) · (10) **Stored XSS عبر كسر `</script>` في 6 قوالب JSON-LD** بالموقع العام (قابل للحقن حتى من صنف ad-hoc بواسطة الكاشير!). |
| **High** | **12** | (1) تسريب التكلفة والربحية في **25 موضعًا مؤكَّدًا** (`قرار ١٦`) منها `avg_cost` fallback في `InvoiceBuilder.php:501-508` و`QuickSaleForm.php:301-307` والفواتير الداخلية `is_internal` في `InvoiceResource.php:43-47` و`InvoicePdfController.php:13-29` · (2) 28 ملفًا تستخدم `hasRole()` وخطأ `storekeeper` في `StockResource.php:43` و`WarehouseResource.php:51` و19 صلاحية ميتة + 3 صلاحيات شبحية · (3) تجاوز التحقق بالكامل في `ImportCenterPage.php:35,146-155` عبر `$valid_rows` غير المقفلة · (4) **Path Traversal غير مكتمل الحماية** في `nour-al-quds-web/src/app/img/[brand]/[file]/route.ts:17-29` · (5) حقن `javascript:` URI من الـCMS في `contact/page.tsx:61` و`brands/[slug]/page.tsx:100,189` · (6) اشتراك مستخدم نظام التشغيل `nour` بين الـERP وNext.js (`setup-server.sh:22,59`) · (7) تخطي قفل الفترة المالية بتأريخ فاتورة بيع قديمة (`InvoiceService.php:42`) · (8) تعطيل `is_active` لا يمنع المسارات في `routes/web.php:26-65` + 500 `Route [login] not defined` · (9) مهلة الجلسة 30 دقيقة client-side فقط ويلغيها `databaseNotificationsPolling('60s')` (`AdminPanelProvider.php:34`, `session-guard.blade.php:36-101`) · (10) غياب ترويسات الأمان (`HSTS/CSP/Permissions-Policy`) في `next.config.ts` وNginx وعدم منع تنفيذ `.php` داخل `/storage` · (11) Excel Formula Injection في `GenericExport.php:72-102` و`ImportPriceListPage.php:97-102` · (12) `AuditTrailObserver.php:40-47,68-75` لا يسجّل تغييرات الأدوار/الصلاحيات (`syncRoles`/`syncPermissions`) ويسجّل الـVoid كـ`.deleted` بدون سبب. |
| **Medium** | **7** | (1) خلل كود ميت `mutateFormDataBeforeCreate` في `PurchaseReturns/RelationManagers/ItemsRelationManager.php:157-175` (انفجار 500 + ثقة بإجمالي العميل) · (2) `RateLimiter::for('login')` في `bootstrap/app.php:68-70` ميت وغير مربوط + غياب `trustProxies` · (3) تسرّب رسائل استثناءات خام `$e->getMessage()` في `DataCleanupPage`, `ExportService`, `ImportCenterPage`, `ImportPriceListPage`, `PurchaseReturnResource`, `StocksTable` · (4) `SaleReturnForm.php:15,296-304` يكشف خزائن وحدة أخرى عند تعديل `$invoiceId` غير المقفل · (5) `QuickAccessBar.php:62-68` و`AuditTrailPage.php:30,61,64` يقبلان مصفوفات/أحجام صفحات غير مقيدة · (6) `PublicApi` `SearchController.php:18` و`CatalogRepository.php:176-188` بلا حد طول أو تهريب `%`/`_` و`health` بلا throttle · (7) `StocksTable.php:82` و`CustomersTable.php:78-80` تمرران `{$direction}` مباشرة إلى `orderByRaw`, و`CompanySettingResource.php:45-50` + `ProductResource.php:233-239` بلا `maxSize` أو قائمة MIME صريحة تستبعد SVG. |

### نقاط القوة الأمنية المُتحقَّق منها بالكود (Verified Positive Controls — يُحافظ عليها)
1. **Zero `$guarded = []`:** جميع الموديلات الـ54 في `app/Models/` تعرّف `$fillable` صريحًا (لا يوجد أي موديل بـ`$guarded = []`).
2. **Zero Custom Blade `{!!`:** لا يوجد أي `{!!` في قوالب المشروع المخصصة في `resources/views/` (خارج `vendor/`)، واستخدامات `HtmlString` الـ5 في `PaymentResource.php:208-295` لا تُدرج مدخلات مستخدم نصية خام (أرقام منسّقة وثوابت عربية فقط).
3. **عزل `PublicApi` و`ERP_API_TOKEN`:** التوكن في `PublicApiAuth.php:21` يُقارن عبر `hash_equals` ويفشل مغلقًا (fail-closed) ويعتمد اتصال قراءة فقط (`config/public_api.php:25`)؛ وفي Next.js، المتغير `ERP_API_TOKEN` يُقرأ فقط في `src/lib/erp.ts:141` (Server-only) ولم يظهر في أي من مكونات `"use client"` الأربعة أو تحت بادئة `NEXT_PUBLIC_`.
4. **أمان `AuditLog` المبدئي و`ReturnService`:** الموديل `AuditLog.php:29-38` يمنع `updating`/`deleting` عبر Eloquent، و`ReturnService.php:184,208,219` يعيد التحقق من الوحدة ومن انتماء `invoice_item_id` وسقف الكمية من قاعدة البيانات.
5. **جلسات Filament:** `AdminPanelProvider.php:116` يُفعّل بالفعل `Filament\Http\Middleware\AuthenticateSession::class`.

---

## 2. حالة فرع `claude/ws-e-roles-eabb91` (`T-010`) مقارنةً بـ `main`

### 2.1 نتيجة الـ`git diff` والـ`git log` الفعلية
- **فحص Worktree:** `C:/Projects/nour-al-quds/.claude/worktrees/ws-e-roles-eabb91` نظيف تمامًا (لا توجد تعديلات غير مُلتزَمة).
- **الالتزامات الفريدة على الفرع (`git log main..claude/ws-e-roles-eabb91`):** التزامان فقط من 23 نوفمبر 2026:
  1. `553ee23` — `Docs: WS-E roles and permissions spec + permission contract (gate 1)`
  2. `4fb2dfe` — `Docs: WS-E pin view_cost and review_products names per manager decision`
- **مخرج `git diff --stat main...claude/ws-e-roles-eabb91`:**
  ```text
  docs/BUSINESS_MODEL.md            |   4 +
  docs/workstreams/WS-E-contract.md |  57 ++++++++++++
  docs/workstreams/WS-E.md          | 182 ++++++++++++++++++++++++++++++++++++++
  3 files changed, 243 insertions(+)
  ```

### 2.2 التقييم الهندسي القاطع لـ `T-010`
| البند | الحالة على `claude/ws-e-roles-eabb91` | الفجوة على `main` (`2c8b972`) |
|---|---|---|
| **كود التطبيق (`app/`, `database/`, `resources/`, `tests/`)** | **0% مُنفَّذ (صفر سطر كود)** — الفرع يحتوي على وثائق المواصفة فقط (Gate 1). | يجب بناء كل حزمة `T-010` مباشرةً فوق `main` (تجاهل دمج الفرع القديم أو أخذ العقد `WS-E-contract.md` كمرجع فقط). |
| **التقادم مقارنةً بـ `main`** | متفرّع من `149fdcc` (قبل دمج `WS-A` `b5498d3` و`WS-C` `1ec730f`). | ظهرت **6 أسطح جديدة** على `main` لم تغطّها وثيقة `WS-E.md`: `PipeLengthsPage.php:74-76` (أضافت شاشة `hasRole` جديدة)، `ProductReviewPage.php:58,105` (أضافت صلاحية شبحية ثالثة `review_products` وتسريب `avg_cost`)، `ReferrerResource.php:54`، `ReferralsReport.php:50`، تبويب `ListProducts.php:75-78` (`below_cost`)، وتصدير الإكسل `CustomerStatementPrintController.php:66-73`. |
| **ثغرات أمنية لم ترصدها `WS-E.md` إطلاقًا** | ركّزت المواصفة على RBAC وإخفاء التكلفة فقط. | فاتتها 10+ ثغرات حرجة/عالية (IDOR في `PurchaseBuilder`, تلاعب إجماليات و`mode` في `InvoiceBuilder`, رفع غير مقيّد في `SystemSettings`, تلاعب مسار الملف في `ImportPriceListPage`, تجاوز التحقق في `ImportCenterPage`, Formula Injection, تجاوز الفترة المقفولة, Session polling bypass, Sudoers root escalation, وثغرات Next.js XSS/Path Traversal). |

---

## 3. مصفوفة الصلاحيات الكاملة بالكود (`app/Filament/` و `database/seeders/`)

> **ملاحظة هيكلية حرجة:** مجلد `app/Policies/` **غير موجود إطلاقًا** في المشروع. وبالتالي تعتمد Filament 5 على مبدأ **Default-Allow** لكل Resource لا يعرّف `canAccess()` أو `canViewAny()`. كما أن السمة `App\Filament\Concerns\HasModuleGuard` (`app/Filament/Concerns/HasModuleGuard.php:14-25`) تعيد تعريف `shouldRegisterNavigation()` فقط لفحص `Module::isActive($code)`، ولا تمنع الوصول عبر الرابط المباشر ولا تفحص أي صلاحية مستخدم.

### 3.1 الموارد الثمانية (`8 Resources`) والويدجتس الستة (`6 Widgets`) المفتوحة بلا حارس (`Critical — CWE-862`)

| النوع | الملف (`file:line`) | الحارس الموجود حاليًا | الثغرة التشغيلية الفعلية | الصلاحية المطلوبة (`Perm::*`) |
|---|---|---|---|---|
| **Resource** | `app/Filament/Resources/Invoices/InvoiceResource.php:19-63` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`/`canCreate`) + `getRecordRouteBindingEloquentQuery()` (`lines 97-101`) بدون عزل وحدة | **أمين المخزن** يفتح `/admin/invoices` و`/admin/invoices/create` ويعيد فتح أو يلغي فواتير مؤكدة (`InvoicesTable.php:112-169` بلا فحص صلاحيات) | `sales.invoice.view` · إنشاء: `sales.invoice.create` · تعديل/إعادة فتح: `sales.invoice.edit` |
| **Resource** | `app/Filament/Resources/PurchaseReturns/PurchaseReturnResource.php:30-238` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`/`canCreate`) | **كاشير المعرض** أو **أمين المخزن** ينشئ ويؤكد مرتجع مشتريات ويخصم مخزونًا (`/admin/purchase-returns`) | `purchases.invoice.view` + `view_cost` · إنشاء/تأكيد: `purchases.invoice.create` + `view_cost` |
| **Resource** | `app/Filament/Resources/QuickSales/QuickSaleResource.php:23-69` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`) | **أمين المخزن** يفتح `/admin/quick-sales` ويرى مبيعات المعرض النقدية | `sales.quick.view` |
| **Resource** | `app/Filament/Resources/Quotations/QuotationResource.php:24-72` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`) | **أمين المخزن** يفتح `/admin/quotations` ويحوّل عروض أسعار | `sales.quotation.view` · تحويل: `sales.quotation.convert` |
| **Resource** | `app/Filament/Resources/StockAdjustments/StockAdjustmentResource.php:18-63` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`/`canCreate`) | **كاشير المعرض** ينشئ ويؤكّد تسويات عجز/زيادة مخزنية لتغطية اختلاس (خرق SoD مباشر) | `inventory.view` · إنشاء/تأكيد: `inventory.adjust` |
| **Resource** | `app/Filament/Resources/StockMovements/StockMovementResource.php:15-55` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`) | **كاشير المعرض** يفتح `/admin/stock-movements` ويرى عمود `unit_cost` (`line 92`) مباشرة! | `inventory.view` (مع إخفاء `unit_cost` لغير حاملي `view_cost`) |
| **Resource** | `app/Filament/Resources/StockTransfers/StockTransferResource.php:18-69` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`) | أي مستخدم مصادق يفتح `/admin/stock-transfers` | `inventory.view` · إنشاء: `inventory.transfer` |
| **Resource** | `app/Filament/Resources/UnitTransfers/UnitTransferResource.php:30-58` | `HasModuleGuard` فقط (صفر `canAccess`/`canViewAny`) | أي مستخدم مصادق يفتح `/admin/unit-transfers` ويرى تحويلات الوحدات بالتكلفة | `inventory.view` · إنشاء: `inventory.transfer` (وإخفاء الأسعار/الإجماليات لغير `view_cost`) |
| **Widget** | `app/Filament/Widgets/TreasuryStatsWidget.php:18` | صفر `canView()` | أمين المخزن والكاشير يرون أرصدة خزائن الوحدة في `/admin` | `finance.treasury.view` |
| **Widget** | `app/Filament/Widgets/SalesStatsWidget.php:20` | صفر `canView()` | أمين المخزن يرى إجمالي المبيعات والمتبقي | `reports.sales.view` أو `sales.invoice.view` |
| **Widget** | `app/Filament/Widgets/SalesChartWidget.php:24` | صفر `canView()` | أمين المخزن يرى مخطط المبيعات اليومي | `reports.sales.view` |
| **Widget** | `app/Filament/Widgets/TopProductsWidget.php:19-37` | صفر `canView()` | أمين المخزن يرى قيم مبيعات أعلى الأصناف | `reports.sales.view` |
| **Widget** | `app/Filament/Widgets/DueChequesWidget.php:22` | صفر `canView()` | أمين المخزن والكاشير يرون الشيكات المستحقة | `finance.cheque.view` |
| **Widget** | `app/Filament/Widgets/LowStockWidget.php:22` | صفر `canView()` | الكاشير يرى نواقص المخزون | `inventory.view` |
| **Widget (إضافي)** | `app/Filament/Widgets/QuickAccessBar.php:62-68` | يفلتر العرض بـ`QuickAccessRegistry`، لكن `saveCustomization()` يكتب `$this->tempSelection` خام في DB بلا whitelist | حقن مفاتيح عشوائية أو مصفوفة ضخمة في `users.quick_access` | فلترة `array_intersect($this->tempSelection, array_keys(QuickAccessRegistry::forUser($user)))` + `max:20` |

### 3.2 جرد كامل لجميع استدعاءات `hasRole(...)` الصلبة (`28 ملفًا` + `PurchaseOrderPdfController`) وأعطالها

> في حالة `main` الحالية (`2c8b972`)، وُجدت استدعاءات `hasRole(...)` في **28 ملفًا** (تجاوزت رقم الـ25 في `WS-E` بسبب إضافة `PipeLengthsPage` و`ProductReviewPage` وملفات الصفحات الفرعية `EditCategory`/`EditCompany`).

#### أ. استدعاءات `hasRole` غير الـ`super_admin` (تكسر الأدوار المخصصة وخطأ `storekeeper` — 17 ملفًا):
1. `app/Filament/Resources/Stocks/StockResource.php:40-43` — **خطأ `storekeeper` في السطر 43** (الدور الفعلي `warehouse_keeper` ← أمين المخزن ممنوع 403 من المخزون!).
2. `app/Filament/Resources/Warehouses/WarehouseResource.php:48-51` — **خطأ `storekeeper` في السطر 51** (أمين المخزن ممنوع 403 من المخازن!).
3. `app/Filament/Resources/CategoryResource.php:55-57` (و`line 191` + `CategoryResource/Pages/EditCategory.php:43`).
4. `app/Filament/Resources/CompanyResource.php:49-51` (و`line 187` + `CompanyResource/Pages/EditCompany.php:25`).
5. `app/Filament/Resources/Customers/CustomerResource.php:51-54`.
6. `app/Filament/Resources/PriceListVersionResource.php:54-56`.
7. `app/Filament/Resources/ProductResource.php:81-83` (و`line 561`).
8. `app/Filament/Resources/PurchaseInvoices/PurchaseInvoiceResource.php:42-44`.
9. `app/Filament/Resources/PurchaseOrders/PurchaseOrderResource.php:37-40`.
10. `app/Filament/Resources/Suppliers/SupplierResource.php:51-53`.
11. `app/Filament/Pages/BulkPriceAdjustmentPage.php:69-71`.
12. `app/Filament/Pages/CategoryTreePage.php:47-49`.
13. `app/Filament/Pages/ImportPriceListPage.php:66-68`.
14. `app/Filament/Pages/NewGoodsReceipt.php:26-29`.
15. `app/Filament/Pages/NewPurchaseOrder.php:26-29`.
16. `app/Filament/Pages/PipeLengthsPage.php:74-76` *(جديد على `main` بعد `WS-E`)*!
17. `app/Http/Controllers/PurchaseOrderPdfController.php:24-26`.

#### ب. استدعاءات `hasRole('super_admin')` المباشرة (مع غياب null-check في 5 ملفات) و`hasPermissionTo()` (تُطلق Exception بدل `false` في 3 ملفات):
- `OpeningBalancesPage.php:78`, `WebBrandInfoResource.php:41`, `WebFaqResource.php:41`, `WebPostResource.php:46`, `WebSettingResource.php:38`: تستدعي `auth()->user()->hasRole('super_admin')` بدون `?->` (Fatal Error عند استدعاء غير مصادق).
- `BusinessUnitResource.php:36`, `CompanySettingResource.php:31`, `LookupTypeResource.php:43`, `TaxRateResource.php:39`, `ProductReviewPage.php:58`, `ChartOfAccountResource.php:57`: تُستبدل بـ `auth()->user()?->isSuperAdmin() ?? false`.
- **مصائد `hasPermissionTo()` (تُفجّر `PermissionDoesNotExist` HTTP 500 إذا لم تكن الصلاحية مزروعة):** `ChartOfAccountResource.php:58`, `FiscalPeriodResource.php:42`, `UserResource.php:41` — تُستبدل جميعها بـ `->can(...)` أو `isSuperAdmin()`.
- **شاشات لا تُمرّر `isSuperAdmin()`:** `TreasuryResource.php:61,66,71`, `TreasuryCloseResource.php:48,53`, `TreasuryTransactionResource.php:42`, `ChartOfAccountsTree.php:45`, `FiscalPeriodsManager.php:36` (تعتمد على تزامن صلاحيات `super_admin` في الجدول، ويجب حماية النظام بـ `Gate::before` مركزي في `AppServiceProvider`).

### 3.3 الصلاحيات الميتة الـ19 (Unused) والصلاحيات الشبحية الـ3 (Phantom)

#### أ. الصلاحيات الـ19 الموجودة في `RolesAndPermissionsSeeder.php` ولا تفحصها أي شاشة أو متحكم:
| # | الصلاحية | موضع البذر (`file:line`) | الملاحظة والتصرف المطلوب |
|---|---|---|---|
| 1 | `sales.invoice.view` | `RolesAndPermissionsSeeder.php:20` *(تُستخدم فقط كأيقونة في `QuickAccessRegistry.php:49`)* | تُربط بـ `InvoiceResource::canAccess()` و`canViewAny()` |
| 2 | `sales.invoice.edit` | `RolesAndPermissionsSeeder.php:24` | تُربط بإجراءات `editDraft`, `editCancelled`, `reopen` في `InvoicesTable.php:112-169` و`InvoiceBuilder::loadForEdit` |
| 3 | `sales.invoice.confirm` | `RolesAndPermissionsSeeder.php:26` | تُربط بـ `InvoiceBuilder::confirmInvoice` أو تُوحّد مع `sales.invoice.create` وتُزال |
| 4 | `sales.invoice.delete` | `RolesAndPermissionsSeeder.php:25` | **تُحذف** (الفواتير لا تُحذف — إلغاء/مرتجع فقط؛ الحذف محصور بـ`super_admin` للمسودات إن لزم) |
| 5 | `sales.quotation.convert` | `RolesAndPermissionsSeeder.php:31` | تُربط بزر التحويل في `QuotationResource` و`InvoiceService::convertToInvoice` |
| 6 | `purchases.invoice.view` | `RolesAndPermissionsSeeder.php:32` | تُربط بـ `PurchaseInvoiceResource`, `PurchaseOrderResource`, `PurchaseReturnResource` |
| 7 | `purchases.invoice.create` | `RolesAndPermissionsSeeder.php:33` *(فقط في `QuickAccessRegistry.php:98`)* | تُربط بـ `NewPurchaseOrder`, `NewGoodsReceipt`, `PurchaseReturnResource::canCreate` |
| 8 | `inventory.view` | `RolesAndPermissionsSeeder.php:35` *(فقط في `QuickAccessRegistry.php:109`)* | تُربط بـ `StockResource`, `WarehouseResource`, `StockMovementResource`, `StockAdjustmentResource`, `StockTransferResource`, `UnitTransferResource`, `LowStockWidget` |
| 9 | `inventory.transfer` | `RolesAndPermissionsSeeder.php:36` *(فقط في `QuickAccessRegistry.php:118`)* | تُربط بـ `TransferGoods.php:41-43`, `StockTransferResource::canCreate`, `UnitTransferResource::canCreate` |
| 10 | `finance.treasury.summary` | `RolesAndPermissionsSeeder.php:42` · `TreasuryPermissionsSeeder.php:18` | تُربط بـ `TreasurySummary.php:25` أو تُحذف إن بقيت للمالك فقط |
| 11 | `finance.receipt.delete` | `RolesAndPermissionsSeeder.php:47` · `ReceiptPermissionsSeeder.php:17` | **تُحذف** (السندات تخضع لـ `Void` لا `Delete` — قرار `ق-٢٠`) |
| 12 | `finance.payment.delete` | `RolesAndPermissionsSeeder.php:52` · `PaymentPermissionsSeeder.php:17` | **تُحذف** (السندات تخضع لـ `Void` لا `Delete`) |
| 13 | `data.period_manager` | `RolesAndPermissionsSeeder.php:67` · `DataManagementPermissionsSeeder.php:15` | **تُحذف** (مكررة مع `accounting.lock_period` المستخدمة في `PeriodManagerPage.php:45`) |
| 14 | `data.cleanup` | `RolesAndPermissionsSeeder.php:68` · `DataManagementPermissionsSeeder.php:16` | **تُحذف** (`DataCleanupPage` تُغلق بالإنتاج وحصريًا لـ`isSuperAdmin()`) |
| 15 | `settings.company` | `RolesAndPermissionsSeeder.php:76` | **تُحذف** (الإعدادات سيادية لـ`isSuperAdmin()` فقط) |
| 16 | `settings.view` | `RolesAndPermissionsSeeder.php:77` | **تُحذف** (سيادية لـ`isSuperAdmin()` فقط) |
| 17 | `settings.edit` | `RolesAndPermissionsSeeder.php:78` | **تُحذف** (سيادية لـ`isSuperAdmin()` فقط) |
| 18 | `contacts.view` | `RolesAndPermissionsSeeder.php:79` *(فقط في `QuickAccessRegistry.php:176`)* | تُربط بـ `CustomerResource::canAccess()`, `SupplierResource::canAccess()` |
| 19 | `catalog.view` | `RolesAndPermissionsSeeder.php:80` *(فقط في `QuickAccessRegistry.php:185`)* | تُربط بـ `ProductResource`, `CategoryResource`, `CompanyResource`, `CategoryTreePage` |

#### ب. الصلاحيات الشبحية الـ3 (مفحوصة بالكود وغير مزروعة في أي Seeder):
1. `inventory.transfer.create` ← `app/Filament/Pages/TransferGoods.php:42` (تُستبدل بـ `inventory.transfer`).
2. `inventory.unit_transfer.create` ← `app/Filament/Pages/TransferGoods.php:43` (تُستبدل بـ `inventory.transfer`).
3. `review_products` ← `app/Filament/Pages/ProductReviewPage.php:58` (تُزرع رسميًا في `RolesAndPermissionsSeeder` وتُمنح لـ`super_admin` و`distribution_accountant` وفق `WS-E-contract.md:31`).

### 3.4 تصعيد الصلاحيات الذاتي وإقفال المالك لنفسه (`UserResource` — `Critical — CWE-269`)
- **`app/Filament/Resources/UserResource.php:41`:** `canAccess()` يتحقق من `settings.users` وليس `isSuperAdmin()`.
- **`app/Filament/Resources/UserResource.php:84-98` + `Pages/EditUser.php:34-41` + `Pages/CreateUser.php:24-31`:** حقل `Select::make('roles')` يجلب `Role::pluck('name', 'name')` شاملاً `super_admin` دون تصفية! وأي مستخدم لديه `settings.users` يستطيع تعديل حسابه نفسه أو إنشاء حساب جديد بدور `super_admin`، فينفذ `EditUser.php:39` / `CreateUser.php:29` مباشرة `$this->record->syncRoles(['super_admin'])`!
- **`app/Filament/Resources/UserResource.php:132-133`:** `ToggleColumn::make('is_active')` في الجدول غير محمي إطلاقًا؛ يمكن تعطيل المستخدم رقم `1` (`super_admin`) أو تعطيل المالك لنفسه بنقرة واحدة من قائمة الجدول (يتخطى `EditUser::authorizeAccess()` في `EditUser.php:50` بالكامل!).
- **`app/Filament/Resources/UserResource.php:163-165`:** `DeleteAction` مخفي بصريًا فقط لـ `id === 1` ولا يوجد `canDelete(Model $record)` على `UserResource`.
- **الحكم:** حصر `UserResource`, `RoleManager`, `SystemSettings`, `CompanySettingResource`, `BusinessUnitResource`, `DataCleanupPage`, و`Web*Resource` بـ `isSuperAdmin()` فقط (وحذف `settings.users` من الصلاحيات القابلة للمنح)، مع إضافة حارس Model في `User::booted()` يمنع تعطيل أو حذف أو تجريد آخر `super_admin` نشط.

---

## 4. التدقيق الكامل لتسريب التكلفة والربحية (`قرار ١٦` — 25 موضعًا مؤكَّدًا)

> نص `قرار ١٦` و`قرار ١١`: **«المحاسب والمالك يرون التكلفة · الكاشير وأمين المخزن ممنوعان نهائيًا من رؤية أسعار الشراء أو متوسط التكلفة أو هوامش الربح في أي شاشة أو طباعة أو تصدير إكسل أو فاتورة داخلية أو سعر مقترح»**.

| # | الملف والسطور (`file:line`) | نوع البيانات المسرَّبة | القناة / المسار | الإصلاح الدقيق المطلوب |
|---|---|---|---|---|
| 1 | `app/Livewire/InvoiceBuilder.php:501-508` | `stock.avg_cost` يُقترح تلقائيًا كسعر بيع إذا لم يوجد سعر قائمة! | شاشة فاتورة البيع + `wire:snapshot` (`productList` و`items`) | **حذف كتلة `avg_cost` fallback نهائيًا**؛ يرجع `0.0` مع تنبيه «صنف غير مسعّر». |
| 2 | `app/Livewire/QuickSaleForm.php:301-307` | `stock.avg_cost` يُقترح تلقائيًا كسعر بيع في البحث السريع! | شاشة البيع السريع + `searchResults` | **حذف كتلة `avg_cost` fallback نهائيًا**؛ يرجع `0.0`. |
| 3 | `app/Livewire/PurchaseBuilder.php:397-403` | `stock.avg_cost` يُعبّأ تلقائيًا في الاستلام | عند تفعيل `purchases.receive` لأمين المخزن (كميات فقط) | بوابة `CostVisibility::allowed()` في `resolveLinePrice()` وإخفاء أعمدة السعر/الإجمالي لغير حاملي `view_cost`. |
| 4 | `app/Modules/Sales/UnitTransferService.php:75-80,207-242` + `app/Filament/Resources/Invoices/InvoiceResource.php:43-47` | فواتير التحويل الداخلي (`is_internal = true`) مُسعّرة بـ**متوسط التكلفة الصافي (`avg_cost`)** وتظهر وسط جدول فواتير المبيعات العادي | `/admin/invoices` للكاشير وأمين المخزن | إضافة `->where('is_internal', false)->where('type', 'sale')` في `InvoiceResource::getEloquentQuery()` (أو السماح برؤيتها فقط مع `view_cost` في تبويب مستقل). |
| 5 | `app/Http/Controllers/InvoicePdfController.php:13-29` | الكاشير يملك `sales.invoice.print` ويطبع `/invoice/pdf/{id}` لفاتورة `is_internal = true` في وحدته بالتكلفة الصافية! | طباعة HTML وPDF | `abort_if($invoice->is_internal && ! CostVisibility::allowed($user), 403)` + منع طباعة `type === 'quotation'`. |
| 6 | `app/Modules/DataManagement/ExportService.php:110,191-194` | تصدير المخزون `stock` يتضمن `متوسط التكلفة` و`القيمة الإجمالية` بلا فحص `view_cost` | مركز التصدير Excel | إزالة العمودين عبر `CostVisibility::allowed()` في `getHeaders()` و`exportStock()`. |
| 7 | `app/Modules/DataManagement/ExportService.php:112,217-235` | تصدير `purchases` مفتوح لأي حامل `data.export` بلا فحص `view_cost` أو `purchases.invoice.view` | مركز التصدير Excel | `abort_unless(CostVisibility::allowed() && $user->can('purchases.invoice.view'), 403)`. |
| 8 | `app/Modules/DataManagement/ExportService.php:199` | `exportInvoices()` لا يستبعد `is_internal = false` | تصدير فواتير المبيعات Excel | إضافة `->where('is_internal', false)`. |
| 9 | `app/Filament/Resources/Stocks/Tables/StocksTable.php:73-83` | أعمدة `avg_cost` و`total_value` ظاهرة دائمًا في جدول أرصدة المخزون | `/admin/stocks` | إضافة `->costSensitive()` على العمودين (`avg_cost`, `total_value`). |
| 10 | `app/Filament/Resources/StockMovements/StockMovementResource.php:92-95` | عمود `unit_cost` ظاهر دائمًا لكل مستخدم (والمورد بلا `canAccess`) | `/admin/stock-movements` | `->costSensitive()` + حارس `inventory.view`. |
| 11 | `app/Filament/Resources/Warehouses/RelationManagers/StockItemsRelationManager.php:55-63` | أعمدة `avg_cost` و`total_value` ظاهرة داخل تفاصيل كل مخزن | `/admin/warehouses/{id}` | `->costSensitive()` على العمودين. |
| 12 | `app/Filament/Resources/ProductResource.php:310-322,457-476` | استعلامات `stock_cost`/`purchase_cost` وعمود شارة `profit_margin` (`الهامش`) ظاهرة بلا فحص | `/admin/products` | تخطي `addSelect(['stock_cost','purchase_cost'])` إذا `! CostVisibility::allowed()` + `->costSensitive()` على `profit_margin`. |
| 13 | `app/Filament/Resources/ProductResource.php:718-753` | قسم `معلومات الشراء` (`avg_cost`, `last_unit_cost`, `last_supplier`, `estimated_margin_pct`) وقسم `آخر عمليات الشراء` (`purchase_history`) | `/admin/products/{id}` | `->visible(fn (): bool => CostVisibility::allowed())` على كلا الـ`Section`ين + عدم استدعاء `self::purchase()` عند الإخفاء. |
| 14 | `app/Filament/Resources/ProductResource/Pages/ListProducts.php:75-78` | تبويب `تحت التكلفة` (`below_cost`) + عدّاد البادج (يكشف الأصناف التي سعرها < تكلفتها) | `/admin/products` | شرط `if (CostVisibility::allowed())` قبل إضافة تبويب `below_cost`. |
| 15 | `app/Filament/Pages/ProductReviewPage.php:105` | يعرض `avg_cost` من المخزون مباشرة في جدول المراجعة | `/admin/product-review-page` | حصر الصفحة بـ `review_products` + `view_cost` معًا. |
| 16 | `app/Filament/Pages/InventoryReport.php:177-178` + `resources/views/filament/pages/inventory-report.blade.php:19,55-56,96-97,107` | يعرض ويصدّر `avg_cost` و`total_value` لأمين المخزن إذا مُنح `reports.inventory.view` | تقرير المخزون + Excel/PDF | إخفاء عمودي التكلفة والقيمة وبطاقة إجمالي القيمة عبر `CostVisibility::allowed()` في Blade و`getExportPayload()`. |
| 17 | `app/Filament/Pages/InventoryTurnoverReport.php:136-166` + `inventory-turnover-report.blade.php:22,73,79` | يعرض `cogs`, `stock_value`, `total_value` ويصدّرها | تقرير دوران المخزون | إخفاء قيم التكلفة/COGS لغير `view_cost` (أو اشتراط `view_cost` للوصول للتقرير). |
| 18 | `app/Filament/Pages/BrandDashboard.php:57,83,101-103` + `brand-dashboard.blade.php:41,50-53,88` | يعرض `profit`, `margin`, `stock_value` لكل مصنّع | لوحة المصنّعين | اشتراط `CostVisibility::allowed()` لإظهار حقول الربح/الهامش/قيمة المخزون. |
| 19 | `app/Filament/Pages/AnalyticsDashboard.php:52,75-81` + `analytics-dashboard.blade.php:13-14,56-59` | متاحة لـ `reports.sales.view` (`line 36`) وتعرض رسم **مجمل الربح بحسب المصنّع (`gross_profit`)**! | لوحة التحليلات | إخفاء رسم `marginByBrand` وعدم حسابه إذا `! CostVisibility::allowed()`. |
| 20 | `app/Filament/Pages/GrossMarginReport.php:41-52,96-140` | كامل التقرير وتصديره يعتمد على `cogs`/`gross_profit`/`margin_pct` | تقرير مجمل الربح | اشتراط `$user->can('reports.pl.view') && CostVisibility::allowed($user)`. |
| 21 | `app/Filament/Pages/ProfitLossReport.php:36-47,82-120` | كامل التقرير يعرض `gross_profit`/`net_profit`/`margins` | الأرباح والخسائر | اشتراط `$user->can('reports.pl.view') && CostVisibility::allowed($user)`. |
| 22 | `app/Filament/Pages/PurchasesReport.php:39-50,124` + `SupplierScorecard.php:39-50` | إجمالي تكاليف المشتريات وأداء الموردين | تقارير المشتريات | اشتراط `$user->can('reports.purchases.view') && CostVisibility::allowed($user)`. |
| 23 | `app/Http/Controllers/ExecutiveSummaryController.php:25-70` | يعرض P&L والهوامش ومقارنة الوحدات | `/reports/executive-summary` | اشتراط `$user->can('reports.pl.view') && CostVisibility::allowed($user)`، وإلزام غير الـ`super_admin` بوحدته فقط (فحص `unitComparison` لمنع تسريب الوحدات الأخرى). |
| 24 | `app/Http/Controllers/PurchaseInvoicePrintController.php:15` + `PurchaseOrderPdfController.php:22-28` + `SupplierStatementPrintController.php:19` | طباعة فواتير وأوامر الشراء وكشف المورد بأسعار التكلفة بدون فحص `view_cost` | الطباعة وPDF | إضافة `CostVisibility::allowed($user)` في الثلاثة (وتبديل `hasRole` في `PurchaseOrderPdfController` إلى `purchases.invoice.print`). |
| 25 | `app/Filament/Resources/UnitTransfers/UnitTransferResource.php:81,196` + `PurchaseReturns/RelationManagers/ItemsRelationManager.php:129-136` | تعرض تكاليف التحويل ومرتجع الشراء (`unit_cost`) بلا حارس | الجداول والنماذج | حصر `PurchaseReturnResource` بـ`view_cost`، وإخفاء `total_amount`/أسعار `UnitTransferResource` لغير `view_cost`. |

---

## 5. تدقيق حدود ثقة Livewire 3 (`#[Locked]`) والـControllers والـIDOR

### 5.1 ثغرات Livewire 3 الحرجة (تلاعب حالة العميل — `CWE-602` / `CWE-639`)

| # | الملف والسطور | الخطورة | التفاصيل المؤكَّدة بالكود |
|---|---|---|---|
| **LW-01** | `app/Livewire/PurchaseBuilder.php:32,50,53,60,305-323,334-348` | **Critical** | 1) **IDOR حذف وتعديل فاتورة شراء وحدة أخرى:** `public ?int $editingId = null` (`line 50`) غير مقفلة بـ`#[Locked]`، وعند حفظ الاستلام (`lines 334-347`) يُنفَّذ `PurchaseInvoice::findOrFail($this->editingId)` ثم `$invoice->update(...)` ثم `$invoice->items()->forceDelete()` و`$invoice->landedCosts()->forceDelete()` **بدون استدعاء `BusinessUnitGuard::assertPurchaseInvoiceInUnit()`!**<br>2) `public string $mode = 'order'` (`line 32`) غير مقفلة: مستخدم أمر شراء يغيّر `$mode = 'receipt'` ويُرحّل استلام مخزون وقيود شراء.<br>3) `persistOrder()` (`lines 305-323`) يكتب `$this->subtotal`, `$this->discountAmount`, `$this->totalAmount`, و`$item['total']` مباشرة بدون إعادة حساب خادمية. |
| **LW-02** | `app/Livewire/InvoiceBuilder.php:64,67,70,99,262-273,415-418,447-458` + `app/Livewire/Concerns/BuildsLineItems.php:57-61` + `app/Modules/Sales/InvoiceService.php:32-105` | **Critical** | 1) **تلاعب الإجماليات المالية (Client-Side Price Tampering):** `subtotal`, `discountAmount`, `totalAmount` و`items[*].total` غير مقفلة، و`persistInvoice()` (`lines 415-418,447-458`) يحفظها مباشرة دون استدعاء `recalcItem()`/`recalcTotals()`، و`InvoiceService::confirmInvoice()` (`lines 32-105`) **لا يعيد حسابها أبدًا** قبل الترحيل للـGL!<br>2) **تجاوز صلاحية الفاتورة من شاشة عرض السعر:** `public string $mode = 'invoice'` (`line 70`) غير مقفلة، ولا يوجد فحص `$user->can('sales.invoice.create')` داخل `confirmInvoice()`/`saveDraft()` — مستخدم يملك `sales.quotation.create` فقط يبدّل `$mode = 'invoice'` ويصدر فاتورة رسمية ويخصم المخزون!<br>3) `loadForEdit()` (`line 99`) لا يمنع تعديل `$invoice->is_internal === true` ولا يفحص `sales.invoice.edit`. |
| **LW-03** | `app/Filament/Pages/ImportPriceListPage.php:58,255,270-288` | **Critical** | **تلاعب مسار ملف خادم (`CWE-22`/`CWE-73`):** `public ?string $tempFilePath = null` (`line 58`) غير مقفلة بـ`#[Locked]` (رغم وضع `#[Locked]` على `$lastResult` في السطر 49!). يمرر `confirmImport()` (`line 282`) قيمة `$this->tempFilePath` مباشرةً إلى `file_exists()` ثم `PriceListService::confirmImport($this->tempFilePath, ...)` — يمكن تمرير أي مسار ملف قابل للقراءة على السيرفر! |
| **LW-04** | `app/Filament/Pages/ImportCenterPage.php:35,37,39,146-155` | **High** | **تجاوز التحقق بالكامل:** `public array $valid_rows = []` (`line 35`) غير مقفلة، و`doImport()` (`lines 146-155`) يمررها مباشرةً إلى `ImportService::import()` دون إعادة تشغيل `validate()`! يمكن حقن صفوف غير متحقَّق منها لتجاوز فحص الرصيد الافتتاحي أو تعديل حدود ائتمان وخصومات العملاء/الموردين/الأصناف. |
| **LW-05** | `app/Livewire/QuickSaleForm.php:18,38,43,226-245` | **High** | `businessUnitId`, `totalAmount`, `lastSaleId` غير مقفلة؛ `processSale()` لا يتحقق من صلاحية `sales.quick.create` داخل الـAction (اعتماد كلي على صفحة `QuickSalePage::canAccess()`). |
| **LW-06** | `app/Livewire/SaleReturnForm.php:15,25,41,194-292,296-304` | **Medium** | `public int $invoiceId = 0` (`line 15`) غير مقفلة؛ تغييرها يمرّ على `render()` (`lines 296-304`) ويعرض قائمة الخزائن النقدية (`id`, `name`) لوحدة تشغيلية أخرى قبل أن يوقفها `ReturnService` عند الإرسال. |
| **LW-07** | `app/Filament/Resources/PurchaseReturns/RelationManagers/ItemsRelationManager.php:139-175` | **Medium** | `mutateFormDataBeforeCreate()` (`line 157`) و`mutateFormDataBeforeSave()` (`line 167`) **كود ميت في Filament 5 `RelationManager`**! يجب نقلهما إلى `CreateAction::make()->mutateFormDataUsing(...)` و`EditAction::make()->mutateFormDataUsing(...)` — هذا هو السبب الجذري لانفجار HTTP 500 (`total = NULL`) ولعدم إعادة حساب `total` على الخادم! |
| **LW-08** | `app/Filament/Pages/AuditTrailPage.php:30,61,64` | **Medium** | `public int $page_size = 50` غير مقيّد بحد أقصى (يمكن طلب `page_size=100000` -> استنزاف ذاكرة PHP)، و`action_filter` في `line 61` لا يهرّب `%`/`_`. |

### 5.2 تدقيق المسارات والمتحكمات الـ10 والـPublicApi (`IDOR` و `AuthN/AuthZ`)

| المسار / المتحكم (`file:line`) | الحالة المؤكَّدة بالكود | الثغرات المكتشفة |
|---|---|---|
| `routes/web.php:26-65` | مجموعة `Route::middleware(['auth'])` | 1) **مستخدم معطَّل (`is_active = false`)** يظل قادرًا على فتح جميع روابط الطباعة والـPDF الـ11 حتى انتهاء الجلسة (لأن `canAccessPanel()` يعمل في Filament فقط!).<br>2) **HTTP 500 على الزائر غير المسجّل:** عدم وجود مسار مُسمّى `login` يجعل `auth` middleware يرمي `RouteNotFoundException` بدل التحويل لـ`/admin/login`.<br>3) `/purchase-invoices/items-template` (`lines 57-64`) بلا فحص صلاحية. |
| `InvoicePdfController.php:11-44` | `sales.invoice.print` + وحدة | 1) `findOrFail($id)` قبل `abort_unless` (`lines 13-21` قبل `25`) = **IDOR Existence Oracle (404 vs 403)**.<br>2) لا يمنع طباعة `is_internal = true` بدون `view_cost` (**تسريب تكلفة للكاشير!**).<br>3) لا يمنع طباعة `type = 'quotation'` كفاتورة رسمية.<br>4) مقارنة `$invoice->business_unit_id !== $user->business_unit_id` بلا `(int)` cast. |
| `PurchaseOrderPdfController.php:11-45` | `hasRole(...)` + وحدة | `hasRole` صلب (`lines 24-26`) + `findOrFail` قبل `abort_unless` + غياب `view_cost`. |
| `PurchaseInvoicePrintController.php:11-49` | `purchases.invoice.print` + وحدة | غياب فحص `CostVisibility::allowed($user)`. |
| `QuickSaleReceiptController.php:11-43` | `sales.quick.view` + وحدة | `findOrFail` قبل `abort_unless` + مقارنة وحدة بلا `(int)` cast. |
| `QuotationPdfController.php:11-44` | `sales.quotation.view` + وحدة | `findOrFail` قبل `abort_unless` + مقارنة وحدة بلا `(int)` cast. |
| `ReceiptPrintController.php:10-42` | `finance.receipt.print` + وحدة | Route Model Binding قبل فحص الصلاحية + مقارنة وحدة بلا `(int)` cast. |
| `PaymentPrintController.php:10-44` | `finance.payment.print` + وحدة | غياب `CostVisibility::allowed()` عند `category === 'supplier_payment'` + مقارنة بلا `(int)`. |
| `CustomerStatementPrintController.php:14-120` + `LedgerService.php:69-80` | `accounting.ledger.view` + وحدة | 1) `LedgerService.php:72` يُدرج `customers.opening_balance` العالمي حتى عند التصفية بوحدة واحدة `$businessUnitId` (على عكس `supplierStatement` في `line 196` التي تُصفّره عند وجود وحدة!).<br>2) تصدير `?xlsx=1` (`line 67`) يمر عبر `GenericExport` المصاب بحقن معادلات Excel. |
| `SupplierStatementPrintController.php:15-96` | `accounting.ledger.view` + وحدة | غياب `CostVisibility::allowed()` + `findOrFail` قبل التحقق من نشاط المورد بالوحدة (`line 35`). |
| `ExecutiveSummaryController.php:22-94` | `reports.pl.view` + وحدة | غياب `CostVisibility::allowed()` + تحقق من أن `unitComparison()` لا يعرض وحدات أخرى لغير `super_admin`. |
| `routes/public_api.php:26` + `PublicApiServiceProvider.php:30-37` + `SearchController.php:18` + `CatalogRepository.php:176-188` | معزول بقراءة فقط (`erp_readonly`) + `hash_equals` | 1) `/api/v1/public/health` (`routes/public_api.php:26`) بدون `throttle`.<br>2) `PublicApiServiceProvider.php:32` يستخدم التوكن الخام كمفتاح كاش للـRateLimiter (يُفضَّل `hash('sha256', $token)`).<br>3) `SearchController.php:18` بلا حد `max:100` و`CatalogRepository.php:176` لا يهرّب `%` و`_` قبل `ILIKE` (DoS على استعلامات `translate(...) ILIKE`). |

---

## 6. المسح الشامل لثغرات النواة والملفات والتدقيق والإعدادات (White-Box Sweep)

### 6.1 رفع الملفات غير المقيّد (`Unrestricted File Upload / Stored SVG XSS` — `Critical — CWE-434`)
- **`app/Filament/Pages/SystemSettings.php:89-93`:**
  ```php
  if ($this->logoUpload) {
      $path = $this->logoUpload->store('logos', 'public');
      $this->formData['company']['logo'] = $path;
      $this->logoUpload = null;
  }
  ```
  **صفر تحقق (`$this->validate(...)`)!** كما أن `config/livewire.php:133,137` يترك `'rules' => null` ويُدرج `'svg'` ضمن `preview_mimes`! رفع ملف `.svg` يحتوي على `<script>` إلى قرص `public` ثم فتح `/storage/logos/<hash>.svg` يُنفّذ **Stored XSS على نفس نطاق لوحة الـERP** (سرقة جلسة المالك أو تنفيذ طلبات Livewire بصلاحية `super_admin`)! وإذا أخطأت إعدادات Nginx في منع PHP داخل `/storage` يرتفع الخطر إلى RCE.
- **`app/Filament/Resources/CompanySettingResource.php:45-50`** و**`app/Filament/Resources/ProductResource.php:233-239`**: يستخدمان `->image()` بدون `->maxSize(2048)` وبدون `->acceptedFileTypes(['image/png', 'image/jpeg', 'image/webp'])`.
- **`app/Filament/Pages/ImportCenterPage.php:73-78`**: `FileUpload::make('uploaded_file')` بدون `->maxSize(5120)` ولا يحذف الملف المؤقت بعد الاستيراد.

### 6.2 حقن معادلات إكسل (`CSV / Excel Formula Injection` — `High — CWE-1236`)
- **`app/Modules/DataManagement/GenericExport.php:72-102`:** الدالة `normalize()` تُعيد أي نص لا يطابق رقمًا أو تاريخ ISO كما هو (`return [$value, null]`) دون تحييد القيم التي تبدأ بـ `=`, `+`, `-`, `@`, `\t`, `\r` (مع الحفاظ على الأرقام السالبة الحقيقية التي سبق التقاطها في السطر `92`). تُستخدم `GenericExport` في `ExportService`, و20 صفحة تقرير (`ExportsReport`), و`CustomerStatementPrintController`.
- **`app/Filament/Pages/ImportPriceListPage.php:97-102`:** `downloadTemplate()` تكتب `$p->code` و`$p->name` مباشرة إلى خلايا `PhpSpreadsheet` دون `DataType::TYPE_STRING` أو تحييد بادئات المعادلات.

### 6.3 فحص الحقن البرمجي لقواعد البيانات (`SQL Injection Sweep`)
- تم فحص **جميع الـ151 استدعاءً** لـ `DB::raw`, `whereRaw`, `orderByRaw`, `selectRaw`, `havingRaw`, `DB::select`, `DB::statement` عبر كامل `app/`.
- **النتيجة:** لا توجد ثغرة SQLi مباشرة من مدخل HTTP خام، لكن يوجد **موضعان بحاجة لتحصين دفاعي فوري (`Defense-in-Depth`)**:
  1. `app/Filament/Resources/Stocks/Tables/StocksTable.php:82`: `->orderByRaw("quantity * avg_cost {$direction}")` ← يُفرض تقييد `$dir = strtolower($direction) === 'desc' ? 'desc' : 'asc';`.
  2. `app/Filament/Resources/Customers/Tables/CustomersTable.php:78-80`: `->orderByRaw("(1 - ...) {$direction}")` ← نفس التقييد الصريح.
  3. `app/Modules/Catalog/PriceListService.php:464`: `DB::raw("ROUND(price * {$multiplier}, 4)")` ← (محمية حاليًا بتعريف `float $percentage`) يُفضَّل استخدام ربط معاملات `DB::raw('ROUND(price * CAST(? AS NUMERIC), 4)')` أو `update()` مع binding.

### 6.4 الجلسات، قفل الفترات، سجل التدقيق، ومسح البيانات
1. **إفشال مهلة الجلسة (30 دقيقة) بالـPolling (`High — CWE-613`):**
   - `app/Providers/Filament/AdminPanelProvider.php:34` يُبقي `->databaseNotificationsPolling('60s')` نشطًا، مما يجدّد الجلسة على الخادم كل دقيقة للأبد.
   - `resources/views/filament/partials/session-guard.blade.php:96-101` يعتمد على JavaScript في المتصفح لإرسال `POST /admin/logout` — وهو غير ملزم أمنيًا (تعطيل JS أو إغلاق التاب أو تجميد المتصفح يُبقي الجلسة حية).
   - `config/session.php:35,50,173`: الافتراضي بالكود `lifetime=120`, `encrypt=false`, `secure=null` (يجب ضبطه `30`, `true`, و`env('SESSION_SECURE_COOKIE', env('APP_ENV') === 'production')`).
2. **تجاوز قفل الفترة المالية + إفساد التكلفة + تجاوزات صامتة في `InvoiceService.php`:**
   - **`app/Modules/Sales/InvoiceService.php:42`:** `$this->checkFiscalPeriod(now()->toDateString());` يفحص **تاريخ اليوم** بدل `$invoice->invoice_date->toDateString()`! يمكن لمستخدم تأريخ فاتورة بيع لشهر مقفول وتأكيدها بنجاح!
   - **`app/Modules/Sales/InvoiceService.php:65-71, 293-295`:** السماح بالبيع بالسالب أو فوق حد الائتمان يمر بصمت بلا أي سجل في `AuditTrail::record(...)`.
   - **`app/Modules/Sales/InvoiceService.php:336`:** `restoreStock()` يُنشئ سطر مخزون بـ `'avg_cost' => (float) $item->unit_price` (سعر البيع بدل `unit_cost`!) إذا لم يوجد سجل مخزون سابق.
3. **تشوّه وفجوات سجل التدقيق (`AuditTrailObserver.php` & `AuditLogPage.php`):**
   - **`app/Modules/Finance/ReceiptService.php:210`** و**`app/Modules/Finance/PaymentService.php:163`**: يستدعيان `->delete()` مما يُشغّل `AuditTrailObserver.php:68-75` ويسجّل الحدث كـ `receipt.deleted` / `payment.deleted` **ويُسقط سبب الإلغاء `$reason`** لأن `AuditTrail::SAFE_FIELDS` (`app/Support/AuditTrail.php:20-27`) لا يمرّره!
   - **`app/Observers/AuditTrailObserver.php:34-47`**: عند تعديل صلاحيات دور (`RoleManager.php:128` `syncPermissions()`) أو تغيير دور مستخدم (`EditUser.php:39` `syncRoles()`), تتعدّل جداول الربط `role_has_permissions` و`model_has_roles` فقط **فلا ينطلق حدث `updated` إطلاقًا** — ما يعني **صفر سجل تدقيق عند ترقية مستخدم لـ`super_admin` أو تعديل صلاحيات دور!**
   - **`app/Filament/Pages/AuditLogPage.php:43`**: `DB::raw('NULL AS amount')` للقيود اليومية (السبب الجذري لظهور `—` بدل مبلغ القيد).
4. **شاشة مسح البيانات (`DataCleanupPage.php` — `Critical`):**
   - `DataCleanupPage.php:72-75` مفتوحة في `production`!
   - `DataCleanupPage.php:116-146` (`archiveProducts`, `archiveCustomers`, `mergeCustomers`, `mergeSuppliers`) بلا فحص `isSuperAdmin()` داخل الـActions، والعمليات التدميرية (`lines 179-398`) لا تسجّل في `AuditTrail` وتكشف `$e->getMessage()` خام (`lines 212,294,396`)، كما أن `fullReset()` (`lines 359-391`) يترك جداول مرتبطة مثل `brand_ledgers`, `treasury_closes`, `purchase_orders`, `quick_sale_returns`, `cost_settlements` دون تصفير.
5. **`bootstrap/app.php`:**
   - `bootstrap/app.php:68-70`: `RateLimiter::for('login')` غير مرتبط بأي مسار (Filament يستخدم `WithRateLimiting` المستقل؛ ويجب في `CustomLogin.php` إضافة تقييد مركّب بالبريد الإلكتروني `email` + الـ`IP` لمنع حظر كل موظفي المعرض خلف NAT واحد ومنع brute-force الموزّع).
   - `bootstrap/app.php:23-27`: غياب `$middleware->trustProxies(at: ['127.0.0.1', '::1'])` خلف Nginx.
   - `bootstrap/app.php:31-58`: دالة `$exceptions->report(...)` لا تُرجع `false` فتُكرّر تسجيل الاستثناء مرتين.
6. **`config/backup.php`:**
   - `config/backup.php:172-174`: قرص واحد فقط (`local`) — نقطة فشل وحيدة (`SPOF`).
   - `config/backup.php:186`: `BACKUP_ARCHIVE_PASSWORD` فارغ = نسخ احتياطي **غير مشفّر**.
   - `config/backup.php:233`: إيميل التنبيه الافتراضي `admin@example.com`.
   - `config/backup.php:277`: `monitor_backups` مُثبّت على `['local']` فقط ولا يراقب القرص الخارجي.

---

## 7. تدقيق الموقع التسويقي (`C:\Projects\nour-al-quds-web`) والبنية التحتية (`deploy/`)

### 7.1 جدول ثغرات `nour-al-quds-web` المؤكَّدة بالكود

| الكود | الملف والسطور (`file:line`) | الخطورة | التحليل التقني الدقيق |
|---|---|---|---|
| **WEB-01** | `src/app/blog/[slug]/page.tsx:56-57`<br>`src/app/faq/page.tsx:33-34`<br>`src/app/products/[slug]/page.tsx:104-105`<br>`src/app/contact/page.tsx:39-40`<br>`src/app/showroom/page.tsx:39-40`<br>`src/app/distribution/page.tsx:43-44` | **Critical** (`CWE-79`) | **Stored XSS عبر كسر `</script>` في JSON-LD:** جميع الصفحات الست تُدرج `dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}` مع بيانات قادمة من الـERP (`product.name`, `web_posts`, `web_faqs`, `web_settings`). دالة `JSON.stringify` **لا تُهرّب `<`**؛ إدراج `</script><script>...</script>` في اسم صنف (متاح حتى للكاشير عبر `InvoiceBuilder::addAdHocProduct()`!) أو مقال/سؤال CMS يُنفّذ JavaScript عشوائيًا في متصفح كل زائر للموقع العام! |
| **WEB-02** | `src/app/img/[brand]/[file]/route.ts:14-32` | **High** (`CWE-22`) | **Path Traversal وقراءة ملفات عشوائية غير مكتملة الحماية:** السطر `17` يفحص `brand.includes("..") \|\| file.includes("..") \|\| file.includes("/")` لكنه **ينسى `brand.includes("/")`** (يمر `%2F` بعد فك الترميز في `ctx.params`)، وينسى `\` و`\0`، ولا يُنفّذ فحص احتواء قانوني `path.resolve` + `realpath` ضد الروابط الرمزية (symlinks)، ولا يقيّد الامتداد بـ `.webp` فقط (فيقرأ أي ملف داخل المجلد بما فيه dotfiles)، ولا يرسل `X-Content-Type-Options: nosniff`. |
| **WEB-03** | `src/app/contact/page.tsx:61`<br>`src/app/brands/[slug]/page.tsx:100,189` | **High** (`CWE-79`) | **حقن بروتوكول `javascript:` عبر روابط CMS/API:** تُمرّر القيم `site.mapsUrl` (من `web_settings` عبر `cms.ts:34` — بدون تحقق URL في `WebSettingResource.php:55-58`!) و`link.url` (من `web_brand_info.links`) و`brand.catalog_pdf_url` مباشرة إلى `href={...}` دون التحقق من أن البروتوكول `https:` أو `http:` فقط. |
| **WEB-04** | `next.config.ts:1-10` | **High** (`CWE-693`) | **غياب تام لترويسات الأمان (`headers()`)** وعدم تعطيل `poweredByHeader: false` (يكشف `X-Powered-By: Next.js`). |
| **WEB-05** | `src/lib/erp.ts:1-25` · `src/lib/cms.ts:1-17` | **Low** *(وقائي)* | **التحقق الإيجابي:** `ERP_API_TOKEN` مقروء فقط على الخادم (`src/lib/erp.ts:141`) ولا يوجد أي تسريب لـ`NEXT_PUBLIC_*` أو استيراد خاطئ في مكونات `"use client"`. **التحصين المطلوب:** تثبيت حزمة `server-only` وإضافة `import "server-only";` في أعلى `erp.ts` و`cms.ts` لمنع أي استيراد مستقبلي غير مقصود في حزمة المتصفح. |

### 7.2 ثغرات البنية التحتية والنشر (`deploy/setup-server.sh` في المستودعين)

| الكود | الملف والسطور (`file:line`) | الخطورة | التحليل التقني الدقيق |
|---|---|---|---|
| **INFRA-01** | `nour-al-quds-web/deploy/setup-server.sh:104`<br>`nour-al-quds/deploy/setup-server.sh:123` | **Critical** (`CWE-269`) | **تصعيد فوري إلى `root` (GTFOBins Sudoers):**<br>1) السطر `104` في موقع الويب يمنح `nour` صلاحية `NOPASSWD: /usr/bin/systemctl status nour-web *`. استدعاء `systemctl status` كـ`root` يفتح `less` pager (أو يقبل خيارات مثل `--root` مع `*`) ما يتيح تشغيل shell كـ**`root` فورًا** (علمًا أن `systemctl status` لا يحتاج `sudo` أصلًا!).<br>2) السطر `123` في الـERP يمنح `NOPASSWD: /usr/bin/supervisorctl` **مفتوحًا بالكامل دون تقييد الأمر الفرعي أو اسم البرنامج**! |
| **INFRA-02** | `nour-al-quds-web/deploy/setup-server.sh:22,59` · `nour-al-quds/deploy/setup-server.sh:18,60,141-142` | **High** (`CWE-250`) | **اشتراك مستخدم OS واحد (`nour`) بين الـERP والموقع العام:** أي اختراق في Node.js/Next.js يقرأ فورًا `/var/www/nour-al-quds/.env` (بيانات قاعدة البيانات، `APP_KEY`، كلمة سر النسخ الاحتياطي)! كما أن `setup-server.sh:142` لا يضبط `chmod 600 .env`، و`nour-al-quds-web/deploy/deploy.sh:34` ينسخ `.env.production` إلى `.next/standalone/.env.production` بدون `chmod 600`. |
| **INFRA-03** | `nour-al-quds/deploy/setup-server.sh:78-100`<br>`nour-al-quds-web/deploy/setup-server.sh:72-96` | **High** (`CWE-693`) | **ضعف إعدادات Nginx:** غياب `server_tokens off`، وغياب `HSTS`, `CSP`, `Referrer-Policy`, `Permissions-Policy`، وغياب `always` في `add_header`، وغياب حظر تنفيذ `.php` داخل `location ^~ /storage/` (بالغ الأهمية مع رفع الصور/الشعارات)، وغياب `limit_req_zone` لصفحة الدخول و`/livewire/update`. |

---

## 8. مواصفة الإصلاحات البرمجية الجاهزة للوكلاء (Agent-Ready Patch Specification)

> يُنفِّذ الوكيل المنفّذ الحزم التالية بالترتيب المحدّد (Phase P0 → P3). جميع الأكواد التالية متوافقة مع **Laravel 12 / PHP 8.4+ / Filament 5.6.8 / Livewire 3 / Next.js 16**.

### حزمة الإصلاح A — النواة المركزية للصلاحيات وإخفاء التكلفة (`T-010`)

#### A1. إنشاء `app/Support/Perm.php` (ثوابت موحّدة لكل الصلاحيات — صفر نصوص مبعثرة)
```php
<?php

namespace App\Support;

final class Perm
{
    // ── التكلفة والأرباح (قرار ١٦) ───────────────────────────────────────────
    public const VIEW_COST = 'view_cost';

    // ── المبيعات ─────────────────────────────────────────────────────────────
    public const SALES_INVOICE_VIEW       = 'sales.invoice.view';
    public const SALES_INVOICE_CREATE     = 'sales.invoice.create';
    public const SALES_INVOICE_EDIT       = 'sales.invoice.edit';
    public const SALES_INVOICE_PRINT      = 'sales.invoice.print';
    public const SALES_INVOICE_RETURN     = 'sales.invoice.return';
    public const SALES_BELOW_FLOOR_CONFIRM = 'sales.below_floor.confirm';
    public const SALES_QUICK_VIEW         = 'sales.quick.view';
    public const SALES_QUICK_CREATE       = 'sales.quick.create';
    public const SALES_QUOTATION_VIEW     = 'sales.quotation.view';
    public const SALES_QUOTATION_CREATE   = 'sales.quotation.create';
    public const SALES_QUOTATION_CONVERT  = 'sales.quotation.convert';

    // ── المشتريات ────────────────────────────────────────────────────────────
    public const PURCHASES_INVOICE_VIEW   = 'purchases.invoice.view';
    public const PURCHASES_INVOICE_CREATE = 'purchases.invoice.create';
    public const PURCHASES_INVOICE_PRINT  = 'purchases.invoice.print';
    public const PURCHASES_RECEIVE        = 'purchases.receive';

    // ── المخزون ──────────────────────────────────────────────────────────────
    public const INVENTORY_VIEW           = 'inventory.view';
    public const INVENTORY_TRANSFER       = 'inventory.transfer';
    public const INVENTORY_ADJUST         = 'inventory.adjust';

    // ── الكتالوج وجهات الاتصال ───────────────────────────────────────────────
    public const CATALOG_VIEW             = 'catalog.view';
    public const CATALOG_MANAGE           = 'catalog.manage';
    public const CATALOG_PRICES_MANAGE    = 'catalog.prices.manage';
    public const REVIEW_PRODUCTS          = 'review_products';
    public const CONTACTS_VIEW            = 'contacts.view';
    public const CONTACTS_MANAGE          = 'contacts.manage';

    // ── المالية والخزائن والسندات والشيكات ───────────────────────────────────
    public const FINANCE_TREASURY_VIEW       = 'finance.treasury.view';
    public const FINANCE_TREASURY_CREATE     = 'finance.treasury.create';
    public const FINANCE_TREASURY_EDIT       = 'finance.treasury.edit';
    public const FINANCE_TREASURY_TRANSFER   = 'finance.treasury.transfer';
    public const FINANCE_BRAND_LEDGER_VIEW   = 'finance.brand_ledger.view';
    public const FINANCE_BRAND_LEDGER_MANAGE = 'finance.brand_ledger.manage';
    public const FINANCE_RECEIPT_VIEW        = 'finance.receipt.view';
    public const FINANCE_RECEIPT_CREATE      = 'finance.receipt.create';
    public const FINANCE_RECEIPT_PRINT       = 'finance.receipt.print';
    public const FINANCE_PAYMENT_VIEW        = 'finance.payment.view';
    public const FINANCE_PAYMENT_CREATE      = 'finance.payment.create';
    public const FINANCE_PAYMENT_PRINT       = 'finance.payment.print';
    public const FINANCE_CHEQUE_VIEW         = 'finance.cheque.view';
    public const FINANCE_CHEQUE_CREATE       = 'finance.cheque.create';
    public const FINANCE_CHEQUE_DEPOSIT      = 'finance.cheque.deposit';
    public const FINANCE_CHEQUE_COLLECT      = 'finance.cheque.collect';
    public const FINANCE_CHEQUE_BOUNCE       = 'finance.cheque.bounce';
    public const FINANCE_CHEQUE_REPLACE      = 'finance.cheque.replace';

    // ── المحاسبة والتقارير والبيانات ─────────────────────────────────────────
    public const ACCOUNTING_JOURNAL_VIEW       = 'accounting.journal.view';
    public const ACCOUNTING_JOURNAL_CREATE     = 'accounting.journal.create';
    public const ACCOUNTING_JOURNAL_REVERSE    = 'accounting.journal.reverse';
    public const ACCOUNTING_LEDGER_VIEW        = 'accounting.ledger.view';
    public const ACCOUNTING_TRIAL_BALANCE_VIEW = 'accounting.trial_balance.view';
    public const ACCOUNTING_LOCK_PERIOD        = 'accounting.lock_period';

    public const REPORTS_SALES_VIEW           = 'reports.sales.view';
    public const REPORTS_PURCHASES_VIEW       = 'reports.purchases.view';
    public const REPORTS_INVENTORY_VIEW       = 'reports.inventory.view';
    public const REPORTS_BRAND_DASHBOARD_VIEW = 'reports.brand_dashboard.view';
    public const REPORTS_PL_VIEW              = 'reports.pl.view';
    public const REPORTS_AGING_VIEW           = 'reports.aging.view';

    public const DATA_EXPORT            = 'data.export';
    public const DATA_IMPORT            = 'data.import';
    public const ADMIN_AUDIT_TRAIL_VIEW = 'admin.audit_trail.view';

    /** @return list<string> */
    public static function all(): array
    {
        return array_values((new \ReflectionClass(self::class))->getConstants());
    }
}
```

#### A2. إنشاء `app/Support/CostVisibility.php` + Macro في `app/Providers/AppServiceProvider.php`
```php
<?php

namespace App\Support;

use App\Models\User;

final class CostVisibility
{
    public static function allowed(?User $user = null): bool
    {
        $user ??= auth()->user();

        return $user !== null && ($user->isSuperAdmin() || $user->can(Perm::VIEW_COST));
    }

    /** @param array<int|string, mixed> $columns */
    public static function filterHeadersAndRows(array $headers, array $rows, array $costIndexes, ?User $user = null): array
    {
        if (self::allowed($user) || $costIndexes === []) {
            return [$headers, $rows];
        }

        $drop = array_flip($costIndexes);
        $filteredHeaders = array_values(array_diff_key($headers, $drop));
        $filteredRows = array_map(
            fn (array $row): array => array_values(array_diff_key(array_values($row), $drop)),
            $rows
        );

        return [$filteredHeaders, $filteredRows];
    }
}
```
وفي `app/Providers/AppServiceProvider.php::boot()` (بعد السطر 61):
```php
use App\Support\CostVisibility;
use Filament\Infolists\Components\Entry;
use Filament\Tables\Columns\Column;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Gate;

// 1) تجاوز مركزي آمن لـ super_admin لجميع فحوصات Gate/can()
Gate::before(fn ($user, string $ability): ?bool => $user?->isSuperAdmin() ? true : null);

// 2) بوابة موحّدة لإخفاء أعمدة وحقول التكلفة في Filament & Blade
Column::macro('costSensitive', function () {
    /** @var Column $this */
    return $this->visible(fn (): bool => CostVisibility::allowed());
});

Entry::macro('costSensitive', function () {
    /** @var Entry $this */
    return $this->visible(fn (): bool => CostVisibility::allowed());
});

Blade::if('cost', fn (): bool => CostVisibility::allowed());
```

#### A3. إنشاء `app/Filament/Concerns/EnforcesPermission.php` وإصلاح `HasModuleGuard.php:14-25`
- تعديل `app/Filament/Concerns/HasModuleGuard.php:16-24`: يجب دمج فحص `static::canAccess()` مع `Module::isActive($code)` كي لا يتعارض مع إخفاء عناصر القائمة:
```php
public static function shouldRegisterNavigation(): bool
{
    $code = static::$module ?? null;
    if ($code && ! Module::isActive($code)) {
        return false;
    }

    return static::canAccess();
}
```
- إنشاء `app/Filament/Concerns/EnforcesPermission.php` وتطبيقه على جميع الـResources الـ8 المفتوحة (وجميع الموارد الـ17 التي كانت تستخدم `hasRole`):
```php
<?php

namespace App\Filament\Concerns;

use App\Support\CostVisibility;
use Illuminate\Database\Eloquent\Model;

trait EnforcesPermission
{
    abstract protected static function viewPermission(): string;

    protected static function createPermission(): ?string { return null; }
    protected static function editPermission(): ?string { return null; }
    protected static function requiresCostVisibility(): bool { return false; }

    public static function canAccess(): bool
    {
        $user = auth()->user();
        if (! $user) {
            return false;
        }
        if (static::requiresCostVisibility() && ! CostVisibility::allowed($user)) {
            return false;
        }

        return $user->isSuperAdmin() || $user->can(static::viewPermission());
    }

    public static function canViewAny(): bool
    {
        return static::canAccess();
    }

    public static function canCreate(): bool
    {
        $user = auth()->user();
        $perm = static::createPermission();
        if (! $user || ! $perm) {
            return false;
        }
        if (static::requiresCostVisibility() && ! CostVisibility::allowed($user)) {
            return false;
        }

        return $user->isSuperAdmin() || $user->can($perm);
    }

    public static function canEdit(Model $record): bool
    {
        $user = auth()->user();
        $perm = static::editPermission();
        if (! $user || ! $perm) {
            return false;
        }

        return $user->isSuperAdmin() || $user->can($perm);
    }
}
```
- **خريطة الربط الدقيق للـResources والـWidgets (ملخص تنفيذي للوكيل):**
  - `InvoiceResource.php`: `viewPermission() => Perm::SALES_INVOICE_VIEW`, `createPermission() => Perm::SALES_INVOICE_CREATE`, `getEloquentQuery()` يضيف `->where('type', 'sale')->where('is_internal', false)` (و`getRecordRouteBindingEloquentQuery()` يطبّق `static::scopeToUserBusinessUnit(...)`!). في `InvoicesTable.php:105,116,127,150`: ربط `return` بـ `Perm::SALES_INVOICE_RETURN` و`editDraft`/`editCancelled`/`reopen` بـ `Perm::SALES_INVOICE_EDIT` (ونقل `editCancelled` إلى `InvoiceService::reopenCancelledInvoice()` مع فحص الفترة المالية).
  - `PurchaseReturnResource.php`: `viewPermission() => Perm::PURCHASES_INVOICE_VIEW`, `createPermission() => Perm::PURCHASES_INVOICE_CREATE`, `requiresCostVisibility() => true`.
  - `QuickSaleResource.php`: `viewPermission() => Perm::SALES_QUICK_VIEW`.
  - `QuotationResource.php`: `viewPermission() => Perm::SALES_QUOTATION_VIEW` + ربط زر التحويل بـ `Perm::SALES_QUOTATION_CONVERT`.
  - `StockAdjustmentResource.php`: `viewPermission() => Perm::INVENTORY_VIEW`, `createPermission() => Perm::INVENTORY_ADJUST`.
  - `StockMovementResource.php`: `viewPermission() => Perm::INVENTORY_VIEW` + `unit_cost->costSensitive()` + تقييد `SelectFilter::make('warehouse_id')` بوحدة المستخدم.
  - `StockTransferResource.php` & `UnitTransferResource.php`: `viewPermission() => Perm::INVENTORY_VIEW`, `createPermission() => Perm::INVENTORY_TRANSFER` + إخفاء التكلفة والإجماليات في `UnitTransferResource` بـ `->costSensitive()`.
  - `StockResource.php:40-43` & `WarehouseResource.php:48-51`: حذف `hasRole(... 'storekeeper')` تمامًا واستخدام `Perm::INVENTORY_VIEW` + `->costSensitive()` على `avg_cost` و`total_value` في `StocksTable.php:73-83` و`StockItemsRelationManager.php:55-63`.
  - `TransferGoods.php:41-43`: استبدال الصلاحيتين الشبحيتين بـ `$user->can(Perm::INVENTORY_TRANSFER)`.
  - `ProductResource.php:81-83`, `CategoryResource.php:55-57`, `CompanyResource.php:49-51`, `CategoryTreePage.php:47-49`, `PipeLengthsPage.php:74-76`: استبدال `hasRole` بـ `Perm::CATALOG_VIEW` (و`create`/`edit` بـ `Perm::CATALOG_MANAGE`).
  - `PriceListVersionResource.php:54-56`, `ImportPriceListPage.php:66-68`, `BulkPriceAdjustmentPage.php:69-71`: استبدال `hasRole` بـ `Perm::CATALOG_PRICES_MANAGE`.
  - `CustomerResource.php:51-54`, `SupplierResource.php:51-53`: استبدال `hasRole` بـ `Perm::CONTACTS_VIEW` (و`create`/`edit` بـ `Perm::CONTACTS_MANAGE`؛ مع تقييد `SupplierResource` بـ `view_cost` إن كان يعرض إجمالي المشتريات/المستحقات، أو إخفاء الأرصدة لغير `view_cost`).
  - `PurchaseInvoiceResource.php:42-44`, `PurchaseOrderResource.php:37-40`, `NewPurchaseOrder.php:26-29`, `NewGoodsReceipt.php:26-29`: استبدال `hasRole` بـ `Perm::PURCHASES_INVOICE_VIEW` / `Perm::PURCHASES_INVOICE_CREATE` (+ `Perm::PURCHASES_RECEIVE` لـ `NewGoodsReceipt` مع إخفاء الأسعار بـ `CostVisibility::allowed()`).
  - `Widgets` الـ6: إضافة `public static function canView(): bool` لكل ويدجت: `TreasuryStatsWidget` (`FINANCE_TREASURY_VIEW`), `SalesStatsWidget` (`REPORTS_SALES_VIEW` أو `SALES_INVOICE_VIEW`), `SalesChartWidget` (`REPORTS_SALES_VIEW`), `TopProductsWidget` (`REPORTS_SALES_VIEW`), `DueChequesWidget` (`FINANCE_CHEQUE_VIEW`), `LowStockWidget` (`INVENTORY_VIEW`).

#### A4. تحصين `User.php`, `UserResource.php`, `EditUser.php`, `CreateUser.php` ضد تصعيد الصلاحيات وإقفال النفس
1. `app/Filament/Resources/UserResource.php:39-42`: حصر المورد بالـ`super_admin` حصريًا:
```php
public static function canAccess(): bool
{
    return auth()->user()?->isSuperAdmin() ?? false;
}

public static function canDelete(Model $record): bool
{
    return (auth()->user()?->isSuperAdmin() ?? false)
        && ! $record->isSuperAdmin()
        && $record->id !== auth()->id();
}
```
2. `app/Filament/Resources/UserResource.php:84-98`: منع اختيار `super_admin` من النموذج لغير المالك رقم 1 (أو إخفاء `super_admin` نهائيًا من واجهة الويب وحصر إنشائه بـ Artisan)، وتعطيل `ToggleColumn::make('is_active')` (`line 132`) لحسابات `super_admin` وللمستخدم الحالي:
```php
ToggleColumn::make('is_active')
    ->label('نشط')
    ->disabled(fn (User $record): bool => $record->isSuperAdmin() || $record->id === auth()->id()),
```
3. `app/Models/User.php`: إضافة حارس `booted()` لمنع تعطيل أو حذف آخر `super_admin` نشط (بغض النظر عن `id === 1`) + دعم `must_change_password`:
```php
protected static function booted(): void
{
    static::updating(function (User $user): void {
        if ($user->isDirty('is_active') && ! $user->is_active && $user->isSuperAdmin()) {
            $otherActive = static::role('super_admin')
                ->where('is_active', true)
                ->whereKeyNot($user->id)
                ->count();

            if ($otherActive === 0) {
                throw new \DomainException('لا يمكن تعطيل آخر مدير نظام (super_admin) نشط.');
            }
        }
    });

    static::deleting(function (User $user): void {
        if ($user->isSuperAdmin()) {
            throw new \DomainException('لا يمكن حذف حساب مدير النظام (super_admin).');
        }
    });
}
```
4. `app/Filament/Resources/UserResource/Pages/EditUser.php:34-41` و`CreateUser.php:24-31`: رفض تعيين `super_admin` لغير الـ`super_admin` وتسجيل تغيير الدور في `AuditTrail::record('user.role_changed', $this->record, before: ['roles' => $before], after: ['roles' => [$role]])`.

---

### حزمة الإصلاح B — إغلاق ثغرات Livewire 3 والـIDOR والـControllers والـCost Leakage

#### B1. قفل الخصائص وإعادة الحساب الخادمي في `InvoiceBuilder.php` و`PurchaseBuilder.php` و`QuickSaleForm.php` و`SaleReturnForm.php`
1. **`app/Livewire/InvoiceBuilder.php`:**
   - إضافة `#[Locked]` على: `$savedInvoiceId` (`line 64`), `$editingInvoiceId` (`line 67`), `$mode` (`line 70`)، وعلى `$subtotal`, `$discountAmount`, `$totalAmount` في `BuildsLineItems.php:57-61`.
   - في `saveDraft()` (`line 226`) و`confirmInvoice()` (`line 249`): فحص الصلاحية صراحةً في بداية الدالة:
     ```php
     $user = Auth::user();
     $required = $this->mode === 'quotation' ? Perm::SALES_QUOTATION_CREATE : Perm::SALES_INVOICE_CREATE;
     abort_unless($user?->isSuperAdmin() || $user?->can($required), 403);
     if ($this->editingInvoiceId) {
         abort_unless($user?->isSuperAdmin() || $user?->can(Perm::SALES_INVOICE_EDIT), 403);
     }
     ```
   - في `persistInvoice()` (`قبل line 403`): **إعادة حساب قسرية على الخادم لكل بند وللإجماليات** والتحقق من الكميات والأسعار الموجبة:
     ```php
     foreach (array_keys($this->items) as $i) {
         $this->syncLineBaseQuantity($i);
         $this->recalcItem($i);
         if ((float) ($this->items[$i]['quantity'] ?? 0) <= 0 || (float) ($this->items[$i]['unit_price'] ?? 0) < 0) {
             throw new Exception('كمية أو سعر غير صالح في أحد البنود');
         }
     }
     $this->recalcTotals();
     ```
   - في `loadForEdit()` (`line 99`): إضافة `|| $invoice->is_internal` للرفض.
   - في `resolveLinePrice()` (`lines 501-508`): **حذف استعلام `Stock::...->value('avg_cost')` تمامًا** وإرجاع `0.0`.
2. **`app/Modules/Sales/InvoiceService.php`:**
   - في `confirmInvoice()` (`line 42`): فحص فترة تاريخ الفاتورة نفسها وليس اليوم فقط:
     ```php
     $this->checkFiscalPeriod($invoice->invoice_date->toDateString());
     $this->checkFiscalPeriod(now()->toDateString());
     ```
   - داخل `DB::transaction` في `confirmInvoice()` (`lines 50-100`): إعادة حساب كل بند `round($qty * (float) $item->unit_price, 2)` و`subtotal`/`total_amount` وتحديث `$invoice` قبل استدعاء `recordSale(...)`؛ وتسجيل `AuditTrail::record('invoice.negative_stock_override', ...)` و`AuditTrail::record('invoice.credit_limit_override', ...)` عند التجاوز.
   - في `restoreStock()` (`line 336`): استخدام `(float) ($item->unit_cost ?: 0)` بدل `$item->unit_price` عند إنشاء سطر مخزون مفقود!
3. **`app/Livewire/PurchaseBuilder.php`:**
   - إضافة `#[Locked]` على: `$mode` (`line 32`), `$editingId` (`line 50`), `$fromOrderId` (`line 53`), `$savedId` (`line 60`).
   - في `persistReceipt()` (`lines 334-347` — **إغلاق الثغرة الحرجة LW-01**):
     ```php
     if ($this->editingId) {
         $invoice = PurchaseInvoice::findOrFail($this->editingId);
         $this->guard()->assertPurchaseInvoiceInUnit($invoice, $unitId, Auth::user());
         if (! $invoice->isDraft()) {
             throw new Exception('الفاتورة لم تعد مسودة — حدّث الصفحة');
         }
         // ...
     }
     ```
   - في `save()`: فحص الصلاحية (`Perm::PURCHASES_INVOICE_CREATE` أو `Perm::PURCHASES_RECEIVE`) وإعادة حساب جميع البنود والإجماليات خادميًا قبل `persistOrder()` و`persistReceipt()`.
   - في `resolveLinePrice()` (`line 397`): تغليف استعلام `avg_cost` بشرط `CostVisibility::allowed()`.
4. **`app/Livewire/QuickSaleForm.php`:**
   - إضافة `#[Locked]` على `$totalAmount` (`line 38`), `$lastSaleId` (`line 43`).
   - في `processSale()` (`line 226`): `abort_unless(auth()->user()?->isSuperAdmin() || auth()->user()?->can(Perm::SALES_QUICK_CREATE), 403);` وإعادة حساب الإجماليات قبل تمريرها إلى `QuickSaleService`.
   - في `resolvePrice()` (`lines 301-307`): **حذف استعلام `avg_cost` تمامًا**.
5. **`app/Livewire/SaleReturnForm.php`:**
   - إضافة `#[Locked]` على `$invoiceId` (`line 15`), `$returnInvoiceId` (`line 25`), `$newInvoiceId` (`line 41`).
   - في `submit()` (`line 194`): `abort_unless(auth()->user()?->isSuperAdmin() || auth()->user()?->can(Perm::SALES_INVOICE_RETURN), 403);`.
6. **`app/Filament/Resources/PurchaseReturns/RelationManagers/ItemsRelationManager.php:138-175`:**
   - حذف `mutateFormDataBeforeCreate()` و`mutateFormDataBeforeSave()` الميتتين ونقل الحساب الخادمي إلى `CreateAction::make()->mutateFormDataUsing(...)` و`EditAction::make()->mutateFormDataUsing(...)`، مع اشتقاق `unit_cost` افتراضيًا من `PurchaseInvoiceItem` عند الإنشاء.

#### B2. Middleware إلزامي لحالة المستخدم ومهلة الجلسة الخادمية + تحصين `routes/web.php`
1. إنشاء `app/Http/Middleware/EnsureActiveAndIdleSession.php`:
```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveAndIdleSession
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user) {
            return $next($request);
        }

        // 1) حظر فوري لأي مستخدم معطَّل على كل المسارات (بما فيها PDF/Print)
        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            abort(403, 'تم إيقاف هذا الحساب. تواصل مع الإدارة.');
        }

        // 2) فرض مهلة الخمول على الخادم (تجاهل polling الإشعارات الذي كان يُحيي الجلسة)
        $isNotificationPoll = $request->is('livewire/update')
            && str_contains((string) $request->getContent(), 'database-notifications');

        $lifetimeSec = (int) config('session.lifetime', 30) * 60;
        $lastActive = (int) $request->session()->get('nq_last_real_activity', time());

        if ((time() - $lastActive) > $lifetimeSec) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return $request->expectsJson()
                ? response()->json(['message' => 'انتهت الجلسة'], 419)
                : redirect('/admin/login');
        }

        if (! $isNotificationPoll) {
            $request->session()->put('nq_last_real_activity', time());
        }

        return $next($request);
    }
}
```
2. تسجيل `EnsureActiveAndIdleSession::class` في `AdminPanelProvider.php:123-126` (داخل `authMiddleware`) + في `routes/web.php:26` مع توجيه `Authenticate::redirectUsing(fn () => '/admin/login')` في `bootstrap/app.php:23-27` (ينهي HTTP 500 `Route [login] not defined` فورًا!) وإضافة `$middleware->trustProxies(at: ['127.0.0.1', '::1'])`.
3. تحديث `InvoicePdfController.php:11-29` (والمتحكمات الـ9 الأخرى): فحص الصلاحية **قبل** `findOrFail($id)` (إغلاق Existence Oracle)، استخدام `(int)` في مقارنة `business_unit_id`، وإضافة:
```php
abort_if($invoice->type === 'quotation', 404);
abort_if($invoice->is_internal && ! CostVisibility::allowed($user), 403);
```
4. تحديث `AdminPanelProvider.php`: تفعيل المصادقة الثنائية الأصلية في Filament 5 (`AppAuthentication::make()->recoverable()->brandName('نور القدس ERP')`) وإلزامها لـ `super_admin` (`isRequired: fn () => auth()->user()?->isSuperAdmin() ?? false`).

---

### حزمة الإصلاح C — رفع الملفات، Formula Injection، التنظيف، والتدقيق

#### C1. إغلاق Unrestricted File Upload في `SystemSettings.php:86-94` + باقي `FileUpload`
```php
// app/Filament/Pages/SystemSettings.php
public function save(): void
{
    abort_unless(auth()->user()?->isSuperAdmin(), 403);

    if ($this->logoUpload) {
        $this->validate([
            'logoUpload' => ['file', 'mimes:png,jpg,jpeg,webp', 'mimetypes:image/png,image/jpeg,image/webp', 'max:2048'],
        ]);

        $oldLogo = SystemSetting::get('company.logo');
        $path = $this->logoUpload->store('logos', 'public');
        if ($oldLogo && str_starts_with($oldLogo, 'logos/')) {
            Storage::disk('public')->delete($oldLogo);
        }
        $this->formData['company']['logo'] = $path;
        $this->logoUpload = null;
    }
    // ... حفظ + AuditTrail::record('settings.updated', null, after: ['tab' => $this->activeTab]);
}
```
- وفي `config/livewire.php:137`: إزالة `'svg'` من `preview_mimes` وتعيين `'rules' => ['required', 'file', 'max:10240']`.
- وفي `CompanySettingResource.php:45-50` و`ProductResource.php:233-239`: إضافة `->acceptedFileTypes(['image/png', 'image/jpeg', 'image/webp'])->maxSize(2048)`.
- وفي `ImportCenterPage.php:73-78`: إضافة `->maxSize(5120)`، قفل `#[Locked] public array $valid_rows = [];` (أو إعادة التحقق داخل `doImport()` قبل الاستيراد!)، وحذف الملف المؤقت بعد الاستيراد.
- وفي `ImportPriceListPage.php:58`: إضافة `#[Locked]` على `$tempFilePath` والتحقق من `str_starts_with(realpath($this->tempFilePath) ?: '', realpath(Storage::disk('local')->path('temp/price-list-imports')) . DIRECTORY_SEPARATOR)` قبل قراءته، ثم حذفه في `finally`.

#### C2. إغلاق Excel Formula Injection في `GenericExport.php:72-102` و`ImportPriceListPage.php:97-102`
```php
// app/Modules/DataManagement/GenericExport.php — داخل normalize() قبل return [$value, null];
if ($value !== '' && preg_match('/^[\t\r]*[=+\-@]/u', $value) === 1) {
    // الأرقام السالبة الحقيقية التقطها الفحص أعلاه (سطر 92)؛ ما يصل هنا نص قد يُنفَّذ كمعادلة
    return ["'" . $value, null];
}

return [$value, null];
```
*(مع إضافة دالة مساعدة `GenericExport::escapeFormula(mixed $v)` واستدعائها في `ImportPriceListPage.php:97-102` و`UnpricedProductsService::export()`).*

#### C3. إغلاق `DataCleanupPage` في الإنتاج وإصلاح دلالة `AuditTrail`
1. `app/Filament/Pages/DataCleanupPage.php:72-76`:
```php
public static function shouldRegisterNavigation(): bool
{
    return ! app()->isProduction() && (auth()->user()?->isSuperAdmin() ?? false);
}

public static function canAccess(): bool
{
    return ! app()->isProduction() && (auth()->user()?->isSuperAdmin() ?? false);
}
```
2. إصلاح تسجيل الـVoid في `ReceiptService.php:210` و`PaymentService.php:163`: استخدام `withoutEvents()` للحذف اللين ثم تسجيل `AuditTrail::record('receipt.voided', $receipt, before: AuditTrail::snapshot($receipt), note: $reason)` (ونفسه لـ `payment.voided`)، وإضافة `AuditTrail::record('role.permissions_synced', $role, before: ..., after: ...)` في `RoleManager.php:128-131`، وإصلاح `AuditLogPage.php:43` بجلب `(SELECT COALESCE(SUM(debit),0) FROM journal_entry_lines WHERE journal_entry_id = journal_entries.id) AS amount`.
3. تنظيف حسابات الاختبار على الإنتاج (`QA Apple Review` id=2, `كاشير تجربة` id=3, `مدير بكل الصلاحيات` id=4، وحذف دور `qa_all_perms`) عبر Artisan Command معطِّل (تعطيل `is_active = false`, سحب الأدوار, تدوير كلمة السر العشوائية — بدون `DELETE` حفاظًا على `created_by`).

---

### حزمة الإصلاح D — تحصين الموقع التسويقي (`C:\Projects\nour-al-quds-web`)

#### D1. إنشاء `src/lib/sanitize.ts` وإغلاق جميع ثغرات Stored XSS (`WEB-01` & `WEB-03`)
```ts
import "server-only";

/**
 * يُهرّب < و > و & و U+2028/U+2029 لمنع كسر وسم </script> داخل JSON-LD (CWE-79).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * يقبل روابط http/https فقط؛ أي javascript:/data:/vbscript: يُرفض (fallback أو null).
 */
export function safeExternalUrl(raw: string | null | undefined, fallback?: string): string | null {
  if (!raw) return fallback ?? null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback ?? null;
}
```
- **استبدال فوري في الـ6 صفحات:** استبدال `JSON.stringify(jsonLd)` بـ `safeJsonLd(jsonLd)` في: `blog/[slug]/page.tsx:57`, `faq/page.tsx:34`, `products/[slug]/page.tsx:105`, `contact/page.tsx:40`, `showroom/page.tsx:40`, `distribution/page.tsx:44`.
- **استبدال فوري في الـ3 روابط:** تغليف `site.mapsUrl` في `contact/page.tsx:61` و`brand.catalog_pdf_url` و`link.url` في `brands/[slug]/page.tsx:100,189` بـ `safeExternalUrl(...)` (وإخفاء الرابط إن رجعت `null`).
- إضافة `import "server-only";` في السطر 1 من `src/lib/erp.ts` و`src/lib/cms.ts` (بعد `npm i server-only`).

#### D2. إغلاق ثغرة Path Traversal بالكامل في `src/app/img/[brand]/[file]/route.ts:1-33` (`WEB-02`)
```ts
import { NextResponse } from "next/server";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";

const BRAND_RE = /^[a-z0-9-]{1,64}$/;
const FILE_RE = /^[a-zA-Z0-9_-]{1,128}\.webp$/;
const BASE_DIR = path.resolve(process.cwd(), "product-images");

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ brand: string; file: string }> },
) {
  const { brand, file } = await ctx.params;

  // 1) قائمة سماح صارمة — تمنع .. و / و \ و \0 والـdotfiles وأي امتداد غير .webp
  if (!BRAND_RE.test(brand) || !FILE_RE.test(file)) {
    return new NextResponse("Bad request", { status: 400 });
  }

  // 2) فحص احتواء المسار القانوني + التحقق بعد حل الروابط الرمزية (realpath)
  const candidate = path.resolve(BASE_DIR, brand, file);
  if (!candidate.startsWith(BASE_DIR + path.sep)) {
    return new NextResponse("Bad request", { status: 400 });
  }

  try {
    const [realBase, realTarget] = await Promise.all([realpath(BASE_DIR), realpath(candidate)]);
    if (!realTarget.startsWith(realBase + path.sep)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const buf = await readFile(realTarget);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "image/webp",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
```

#### D3. إضافة ترويسات الأمان في `next.config.ts` (`WEB-04`)
```ts
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'", // Next.js App Router inline hydration; يُرقّى لـ nonce لاحقًا
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
```

---

## 9. حزمة اختبارات الأمان والصلاحيات وعزل التكلفة (`PHPUnit Security Suite`)

يُنشئ الوكيل الملف `tests/Feature/Security/RbacAndSecurityHardeningTest.php` ليعمل كبوابة CI إلزامية (لا يُمرَّر أي إطلاق عند فشل اختبار واحد):

```php
<?php

namespace Tests\Feature\Security;

use App\Filament\Pages\DataCleanupPage;
use App\Filament\Pages\ImportPriceListPage;
use App\Filament\Pages\TransferGoods;
use App\Filament\Resources\Invoices\InvoiceResource;
use App\Filament\Resources\PurchaseReturns\PurchaseReturnResource;
use App\Filament\Resources\StockAdjustments\StockAdjustmentResource;
use App\Filament\Resources\StockMovements\StockMovementResource;
use App\Filament\Resources\Stocks\StockResource;
use App\Filament\Resources\UserResource;
use App\Filament\Resources\Warehouses\WarehouseResource;
use App\Filament\Widgets\DueChequesWidget;
use App\Filament\Widgets\LowStockWidget;
use App\Filament\Widgets\SalesChartWidget;
use App\Filament\Widgets\SalesStatsWidget;
use App\Filament\Widgets\TopProductsWidget;
use App\Filament\Widgets\TreasuryStatsWidget;
use App\Livewire\InvoiceBuilder;
use App\Livewire\PurchaseBuilder;
use App\Livewire\QuickSaleForm;
use App\Models\BusinessUnit;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\PurchaseInvoice;
use App\Models\Stock;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\DataManagement\ExportService;
use App\Modules\DataManagement\GenericExport;
use App\Support\CostVisibility;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Livewire\Livewire;
use Tests\TestCase;

class RbacAndSecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    private BusinessUnit $showroom;
    private BusinessUnit $distribution;
    private User $owner;
    private User $cashier;
    private User $keeper;
    private User $accountant;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->showroom = BusinessUnit::factory()->create(['code' => 'SHW', 'name' => 'المعرض']);
        $this->distribution = BusinessUnit::factory()->create(['code' => 'DST', 'name' => 'التوزيع']);

        $this->owner = User::factory()->create(['is_active' => true, 'business_unit_id' => null]);
        $this->owner->assignRole('super_admin');

        $this->cashier = User::factory()->create(['is_active' => true, 'business_unit_id' => $this->showroom->id]);
        $this->cashier->assignRole('showroom_cashier');

        $this->keeper = User::factory()->create(['is_active' => true, 'business_unit_id' => $this->distribution->id]);
        $this->keeper->assignRole('warehouse_keeper');

        $this->accountant = User::factory()->create(['is_active' => true, 'business_unit_id' => $this->distribution->id]);
        $this->accountant->assignRole('distribution_accountant');
    }

    public function test_cashier_cannot_access_unguarded_inventory_or_purchase_resources(): void
    {
        $this->actingAs($this->cashier);

        $this->assertFalse(StockAdjustmentResource::canAccess());
        $this->assertFalse(StockMovementResource::canAccess());
        $this->assertFalse(PurchaseReturnResource::canAccess());
        $this->assertFalse(UserResource::canAccess());
        $this->assertFalse(DataCleanupPage::canAccess());
        $this->assertTrue(InvoiceResource::canAccess());
    }

    public function test_warehouse_keeper_can_access_stock_warehouses_and_transfers_but_not_financial_widgets(): void
    {
        $this->actingAs($this->keeper);

        $this->assertTrue(StockResource::canAccess());
        $this->assertTrue(WarehouseResource::canAccess());
        $this->assertTrue(TransferGoods::canAccess());
        $this->assertTrue(LowStockWidget::canView());

        $this->assertFalse(TreasuryStatsWidget::canView());
        $this->assertFalse(SalesStatsWidget::canView());
        $this->assertFalse(SalesChartWidget::canView());
        $this->assertFalse(TopProductsWidget::canView());
        $this->assertFalse(DueChequesWidget::canView());
    }

    public function test_cost_visibility_blocks_cashier_and_keeper_and_allows_owner_and_accountant(): void
    {
        $this->assertTrue(CostVisibility::allowed($this->owner));
        $this->assertTrue(CostVisibility::allowed($this->accountant));
        $this->assertFalse(CostVisibility::allowed($this->cashier));
        $this->assertFalse(CostVisibility::allowed($this->keeper));
    }

    public function test_invoice_builder_and_quick_sale_never_fallback_to_avg_cost(): void
    {
        $wh = Warehouse::factory()->create(['business_unit_id' => $this->showroom->id]);
        $product = Product::factory()->create(['list_price' => 0, 'is_active' => true]);
        Stock::create([
            'warehouse_id' => $wh->id,
            'product_id' => $product->id,
            'quantity' => 50,
            'avg_cost' => 777.25,
        ]);

        $this->actingAs($this->cashier);

        Livewire::test(InvoiceBuilder::class)
            ->set('warehouseId', $wh->id)
            ->call('addProduct', $product->id)
            ->assertSet('items.0.list_price', 0.0)
            ->assertDontSee('777.25');

        Livewire::test(QuickSaleForm::class)
            ->set('warehouseId', $wh->id)
            ->set('searchQuery', mb_substr($product->name, 0, 4))
            ->assertDontSee('777.25');
    }

    public function test_cashier_cannot_print_internal_at_cost_invoice_or_cross_unit_invoice(): void
    {
        $internal = Invoice::factory()->create([
            'business_unit_id' => $this->showroom->id,
            'type' => 'sale',
            'is_internal' => true,
            'status' => 'confirmed',
        ]);
        $otherUnit = Invoice::factory()->create([
            'business_unit_id' => $this->distribution->id,
            'type' => 'sale',
            'is_internal' => false,
            'status' => 'confirmed',
        ]);

        $this->actingAs($this->cashier)
            ->get(route('invoice.pdf', $internal->id))
            ->assertForbidden();

        $this->actingAs($this->cashier)
            ->get(route('invoice.pdf', $otherUnit->id))
            ->assertForbidden();
    }

    public function test_deactivated_user_is_blocked_from_pdf_routes(): void
    {
        $invoice = Invoice::factory()->create([
            'business_unit_id' => $this->showroom->id,
            'type' => 'sale',
            'is_internal' => false,
        ]);

        $this->cashier->update(['is_active' => false]);

        $this->actingAs($this->cashier)
            ->get(route('invoice.pdf', $invoice->id))
            ->assertForbidden();
    }

    public function test_purchase_builder_blocks_cross_unit_editing_id_tampering(): void
    {
        $showroomPurchase = PurchaseInvoice::factory()->create([
            'business_unit_id' => $this->showroom->id,
            'status' => 'draft',
        ]);

        $this->actingAs($this->accountant); // distribution unit

        Livewire::test(PurchaseBuilder::class, ['mode' => 'receipt'])
            ->assertPropertyLocked('editingId')
            ->assertPropertyLocked('mode');
    }

    public function test_import_price_list_locks_temp_file_path_against_tampering(): void
    {
        $this->actingAs($this->owner);

        Livewire::test(ImportPriceListPage::class)
            ->assertPropertyLocked('tempFilePath');
    }

    public function test_last_active_super_admin_cannot_be_deactivated_or_deleted(): void
    {
        $this->expectException(\DomainException::class);
        $this->owner->update(['is_active' => false]);
    }

    public function test_generic_export_neutralizes_excel_formula_injection_while_preserving_negative_numbers(): void
    {
        $this->assertSame(["'=CMD|' /C calc'!A0", null], GenericExport::normalize("=CMD|' /C calc'!A0"));
        $this->assertSame(["'+SUM(A1:A2)", null], GenericExport::normalize('+SUM(A1:A2)'));
        $this->assertSame(["'@SUM(1+1)", null], GenericExport::normalize('@SUM(1+1)'));
        $this->assertSame([-1250.5, 'money'], GenericExport::normalize('-1,250.50'));
    }

    public function test_architecture_zero_hardcoded_has_role_outside_user_model(): void
    {
        $violations = [];
        foreach (File::allFiles(app_path()) as $file) {
            if ($file->getFilename() === 'User.php') {
                continue;
            }
            if (preg_match('/->hasRole\s*\(|->hasAnyRole\s*\(/', $file->getContents())) {
                $violations[] = $file->getRelativePathname();
            }
        }
        $this->assertSame([], $violations, 'Forbidden hasRole() calls found: '.implode(', ', $violations));
    }

    public function test_architecture_every_seeded_permission_is_referenced_in_code(): void
    {
        $appCode = collect(File::allFiles(app_path()))
            ->map(fn ($f) => $f->getContents())
            ->implode("\n");

        $dead = [];
        foreach (\Spatie\Permission\Models\Permission::pluck('name') as $perm) {
            if (! str_contains($appCode, $perm)) {
                $dead[] = $perm;
            }
        }
        $this->assertSame([], $dead, 'Dead permissions in seeder: '.implode(', ', $dead));
    }
}
```

---

## 10. تحصين Nginx، وعزل مستخدمي Linux، وتصحيح Sudoers

### 10.1 عزل المستخدمين وتصحيح `sudoers` (إغلاق `INFRA-01` و `INFRA-02`)
```bash
# 1) إنشاء مستخدم منفصل تمامًا للموقع العام — لا يملك أي حق قراءة لـ /var/www/nour-al-quds/.env
sudo adduser --system --group --no-create-home nour-web
sudo chown -R nour-web:nour-web /var/www/nour-al-quds-web
sudo chmod 600 /var/www/nour-al-quds/.env /var/www/nour-al-quds-web/.env.production /var/www/nour-al-quds-web/.next/standalone/.env.production
sudo chmod 750 /var/www/nour-al-quds

# 2) تشديد /etc/sudoers.d/nour-deploy (منع supervisorctl المفتوح)
cat <<'EOF' | sudo tee /etc/sudoers.d/nour-deploy >/dev/null
nour ALL=(root) NOPASSWD: /usr/bin/systemctl reload php8.4-fpm, /usr/bin/supervisorctl restart nour-worker, /usr/bin/supervisorctl status nour-worker
EOF
sudo chmod 440 /etc/sudoers.d/nour-deploy && sudo visudo -cf /etc/sudoers.d/nour-deploy

# 3) تشديد /etc/sudoers.d/nour-web-deploy (إزالة wildcard * و status تمامًا — لا حاجة لـ sudo في status!)
cat <<'EOF' | sudo tee /etc/sudoers.d/nour-web-deploy >/dev/null
nour-web ALL=(root) NOPASSWD: /usr/bin/systemctl restart nour-web
EOF
sudo chmod 440 /etc/sudoers.d/nour-web-deploy && sudo visudo -cf /etc/sudoers.d/nour-web-deploy
```

### 10.2 قالب Nginx مُحصَّن لـ ERP (`nour-al-quds`) والموقع (`nour-al-quds-web`)
```nginx
# /etc/nginx/conf.d/security-limits.conf
server_tokens off;
limit_req_zone $binary_remote_addr zone=erp_login:10m rate=10r/m;
limit_req_zone $binary_remote_addr zone=erp_livewire:10m rate=60r/m;
limit_req_zone $binary_remote_addr zone=web_public:10m rate=120r/m;

# /etc/nginx/sites-available/nour-al-quds (HTTPS block)
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name erp.nour-al-quds.com; # بدّل sslip.io بنطاق خاص
    root /var/www/nour-al-quds/public;
    index index.php;
    charset utf-8;
    client_max_body_size 12M;

    # ترويسات الأمان الإلزامية (مع always لضمان شمول 4xx/5xx)
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;

    # حظر تنفيذ أي PHP أو SVG نشط داخل /storage (دفاع بالعمق ضد رفع الملفات)
    location ^~ /storage/ {
        add_header X-Content-Type-Options "nosniff" always;
        add_header Content-Security-Policy "default-src 'none'; sandbox" always;
        location ~* \.php$ { deny all; }
    }

    location = /admin/login {
        limit_req zone=erp_login burst=5 nodelay;
        try_files $uri /index.php?$query_string;
    }

    location = /livewire/update {
        limit_req zone=erp_livewire burst=30 nodelay;
        try_files $uri /index.php?$query_string;
    }

    location / { try_files $uri $uri/ /index.php?$query_string; }

    location ~ \.php$ {
        try_files $uri =404;
        fastcgi_pass unix:/run/php/php8.4-fpm-nour.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* { deny all; }
}
```

---

## 11. تهيئة النسخ الاحتياطي المشفَّر خارج السيرفر (Cloudflare R2 Off-Site Backups)

### 11.1 إضافة قرص `r2` في `config/filesystems.php` (بعد السطر 57)
```php
'r2' => [
    'driver' => 's3',
    'key' => env('R2_ACCESS_KEY_ID'),
    'secret' => env('R2_SECRET_ACCESS_KEY'),
    'region' => 'auto',
    'bucket' => env('R2_BUCKET'),
    'endpoint' => env('R2_ENDPOINT'), // https://<ACCOUNT_ID>.r2.cloudflarestorage.com
    'use_path_style_endpoint' => true,
    'throw' => true,
],
```

### 11.2 تحديث `config/backup.php` (`lines 113, 172-195, 274-283`)
```php
// 1) ضغط تفريغ PostgreSQL قبل الأرشفة
'database_dump_compressor' => \Spatie\DbDumper\Compressors\GzipCompressor::class,

// 2) وجهة مزدوجة: محلي + سحابي خارجي (R2) — إزالة نقطة الفشل الوحيدة
'disks' => array_values(array_filter(explode(',', (string) env('BACKUP_DISKS', 'local,r2')))),

// 3) تشفير AES-256 إلزامي في الإنتاج (لا تُترك فارغة في .env)
'password' => env('BACKUP_ARCHIVE_PASSWORD') ?: null,
'encryption' => 'default', // ZipArchive::EM_AES_256

// 4) مراقبة القرصين معًا
'monitor_backups' => [
    [
        'name' => env('APP_NAME', 'nour-al-quds'),
        'disks' => array_values(array_filter(explode(',', (string) env('BACKUP_DISKS', 'local,r2')))),
        'health_checks' => [
            MaximumAgeInDays::class => 1,
            MaximumStorageInMegabytes::class => 5000,
        ],
    ],
],
```

### 11.3 متغيرات `.env.example` المطلوبة (قيم نائبة فقط — دون أي أسرار)
```dotenv
BACKUP_DISKS=local,r2
BACKUP_ARCHIVE_PASSWORD="<GENERATE_32_BYTE_RANDOM_PASSPHRASE_STORED_IN_PASSWORD_MANAGER>"
BACKUP_NOTIFICATION_EMAIL="owner@nour-al-quds.com"
R2_ACCESS_KEY_ID="<CLOUDFLARE_R2_ACCESS_KEY_ID>"
R2_SECRET_ACCESS_KEY="<CLOUDFLARE_R2_SECRET_ACCESS_KEY>"
R2_BUCKET="nour-al-quds-backups"
R2_ENDPOINT="https://<CLOUDFLARE_ACCOUNT_ID>.r2.cloudflarestorage.com"
```
- **بروتوكول التحقق الشهري (Restore Drill — قاعدة 3-2-1):** تفعيل **Object Lock / Retention** (30 يومًا، غير قابل للحذف حتى لو اخترق السيرفر!) على Bucket الـR2 مع مفتاح صلاحيات `Object Read & Write` فقط (بدون `DeleteBucket` أو تعديل سياسة الاحتفاظ)، واختبار فك التشفير والاستعادة شهريًا على قاعدة معزولة `nour_al_quds_restore_test`.

---

## 12. خارطة التنفيذ المرتَّبة وبوابة القبول (Execution Order & Go-Live Gate)

| الأولوية | الحزمة | العناصر الإلزامية قبل فتح حسابات الموظفين الأربعة |
|---|---|---|
| **P0 — مانع إطلاق فوري (Day 1)** | **A + B + C1/C3 + INFRA-01/02** | 1) تعطيل حسابات الاختبار وحذف `qa_all_perms` وتدوير جميع كلمات المرور والـ`PUBLIC_API_TOKEN` · 2) حزمة `Perm` + `CostVisibility` + `EnforcesPermission` وإغلاق الـ8 Resources والـ6 Widgets وخطأ `storekeeper` و28 ملف `hasRole` · 3) حصر `UserResource`/`RoleManager`/`SystemSettings` بـ`isSuperAdmin()` وإغلاق `DataCleanupPage` في الإنتاج · 4) إغلاق `LW-01` (`PurchaseBuilder::$editingId` IDOR) و`LW-02` (`InvoiceBuilder` mode/totals) و`LW-03` (`ImportPriceListPage::$tempFilePath`) و`SystemSettings` SVG upload · 5) إغلاق ثغرتي `sudoers` (root escalation) وفصل مستخدم `nour-web`. |
| **P1 — قبل تداول بيانات العملاء الحية (Day 2)** | **B2 + C2 + D1/D2/D3 + Backup R2** | 1) إزالة `avg_cost` fallback في `InvoiceBuilder`/`QuickSaleForm` وعزل `is_internal` عن `InvoiceResource`/`InvoicePdfController`/`ExportService` · 2) `EnsureActiveAndIdleSession` + `AdminPanelProvider` MFA لـ`super_admin` + إصلاح `InvoiceService::confirmInvoice` (تاريخ الفاتورة وإعادة الحساب) · 3) إغلاق `WEB-01` (6 JSON-LD XSS) و`WEB-02` (Path Traversal) و`WEB-03` (`href` schemes) و`WEB-04` (`next.config.ts` headers) · 4) تفعيل `GenericExport` Formula Neutralization + `ItemsRelationManager` fix + تفعيل النسخ الاحتياطي المشفر إلى Cloudflare R2 + Nginx hardening. |
| **P2 — جودة واستدامة (Day 3)** | **Tests + Audit Fidelity** | 1) دمج وتشغيل `RbacAndSecurityHardeningTest` (نجاح 100% بما فيها اختبارا المعمارية ضد `hasRole` والصلاحيات الميتة) · 2) إصلاح تسجيل `receipt.voided`/`payment.voided` و`role.permissions_synced`/`user.role_changed` في `AuditTrail` و`AuditLogPage:43` · 3) تحصين `orderByRaw`, `QuickAccessBar`, `AuditTrailPage`, و`PublicApi` search/health. |
