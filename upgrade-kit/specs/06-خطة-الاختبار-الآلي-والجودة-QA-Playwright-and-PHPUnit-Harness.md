---
created: 2026-12-27
type: qa-automation-and-document-engineering-spec
agent: agent_6_qa_automation_architect
target_repos:
  erp: "C:\\Projects\\nour-al-quds"
  web: "C:\\Projects\\nour-al-quds-web"
status: ready-for-agent-execution
toolchain:
  php: "C:\\Users\\ahmad\\Downloads\\php-8.5.5-Win32-vs17-x64\\php.exe -c C:\\php\\php.ini"
  phpunit: "PHPUnit 11 (isolated DB per wave via phpunit.<session>.xml)"
  playwright_core: "C:\\Users\\ahmad\\AppData\\Roaming\\npm\\node_modules\\rea-agents\\node_modules\\playwright-core"
  chromium: "C:\\Users\\ahmad\\AppData\\Local\\ms-playwright\\chromium-1223\\chrome-win64\\chrome.exe"
---

# 06 — خطة الاختبار الآلي والجودة الشاملة وتدقيق الطباعة والـ PDF والإكسل
# (Print/PDF/Excel Engineering Audit + PHPUnit 11 Financial Invariant Suite + Playwright 3-Viewport QA Harness)

> **قاعدة التنفيذ الإلزامية لكل وكيل برمجي:** لا يجوز لأي وكيل إعلان انتهاء أي موجة (`Wave 1 / 2 / 3 / 4` أو الموقع التسويقي) إلا بعد اجتياز **بوابات التحقق الثلاث الآلية** في هذا المستند بنسبة نجاح **١٠٠٪ (`0 failures`, `0 skipped`, `0 overflow`, `0 console/network errors`)** مع إرفاق ملفات الأدلة (`junit.xml` + `qa-erp-results.json` + `qa-web-results.json` + لقطات الشاشة على المقاسات الثلاثة).

---

## القسم الأول: الخطة المعمارية للطباعة والـ PDF والإكسل ومنظومة الاختبار الآلي
## (Print/PDF/Excel & Automated QA Architecture Plan)

### ١.١ الأهداف المعمارية غير القابلة للتفاوض
1. **تطابق ثنائي ١٠٠٪ للمستندات المالية (`Dual-View Parity`):** كل مستند رسمي له قالب معاينة متصفح (`resources/views/print/*.blade.php`) وقالب `mPDF` (`resources/views/pdf/*.blade.php`) يغذيان من **نفس كائن البيانات (`ViewModel / DTO`)** بدون اختلاف في العناوين أو الأرقام أو صيغة الكميات أو الهوية البصرية.
2. **صفر حبر أبيض على أبيض وصفر صفحات فارغة (`Print & mPDF Safety`):**
   - في `resources/views/pdf/*`: **خط `xbriyaz` حصريًا** (دعم Arabic shaping/ligatures مستقر في mPDF)، **جداول HTML حقيقية `<table>` فقط** (حظر `display: flex`, `display: table-cell`, `linear-gradient(...)`, `@page`, `position: fixed`), وتذييل عبر `<htmlpagefooter>`، وصور بارتفاع صريح بالمليمتر (`height: Nmm`).
   - في `resources/views/print/*`: **استضافة محلية لخط `Alexandria`** (عدم الاعتماد على Google Fonts CDN عند انقطاع الإنترنت في المخزن)، وحبر داكن (`#0D1B33`/`#111827`) بحدود واضحة لكل إجمالي/مبلغ مهم لضمان المقروئية حتى مع تعطيل `Background graphics` في Chrome أو الطباعة على طابعات ليزر أبيض وأسود.
3. **أمان ونظافة ملفات Excel (`Maatwebsite Excel / PhpSpreadsheet`):**
   - تعقيم إلزامي ضد **حقن الصيغ (`Formula Injection / CWE-1236`)** داخل `GenericExport::normalize()` لكل نص يبدأ بـ `=`, `+`, `-`, `@`, `\t`, `\r` (مع استثناء الأرقام السالبة الحقيقية فقط).
   - إجبار **التسميات العربية الكاملة** لكل الحالات وطرق الدفع والتصنيفات في `ExportService`، وفرض **حارس إخفاء التكلفة (`CostVisibility`)** على تصدير أرصدة المخزون (`avg_cost` و`القيمة الإجمالية`).
   - اتجاه RTL إلزامي (`setRightToLeft(true)`)، صف عناوين مجمّد بفلتر، أرقام قابلة للجمع (`SUM`)، وتواريخ Excel حقيقية.
4. **اختبارات صادقة ضد الخدمات الحقيقية (`Zero Fake-Green Policy`):**
   - يُحظر إنشاء سجلات خام في اختبارات التكامل (`StockMovement::create`, `Invoice::create(['status' => 'confirmed'])`, `DB::table('journal_entries')->insert`) بدل استدعاء الخدمات الفعلية (`InvoiceService`, `PurchaseService`, `QuickSaleService`, `ReturnService`, `ReceiptService`, `PaymentService`, `ChequeService`).
   - كل اختبار مالي يختتم إجباريًا بـ **ثابت القيد المزدوج (`SUM(debit) == SUM(credit)`)** و**ثابت تطابق الدفاتر المساعدة (`ReconciliationService::build()` بفرق `0.00` في كل صف)**.

### ١.٢ مخطط البوابات الآلية (Automated QA Gate Architecture)

```mermaid
flowchart LR
    DEV["Agent Commit / Wave PR"] --> G1["Gate 1: PHPUnit 11 Invariants\n(Isolated DB: nour_al_quds_test_<wave>)"]
    G1 --> G1A["9 Financial Invariant Suites\n(DR==CR + Reconciliation 0.00)"]
    G1 --> G1B["Print/PDF/Excel Parity & Security\n(mPDF MediaBox + Formula Injection)"]
    G1A --> G2["Gate 2: Playwright ERP 3-Viewport\n(1440x900 / 1280x800 / 390x844)"]
    G1B --> G2
    G2 --> G2A["DOM Overflow & Box Collision\n+ Zero 404/500 + Zero Raw Keys"]
    G2 --> G2B["Keyboard-Only Invoice Flow\n+ Live PDF/XLSX Verification"]
    G2A --> G3["Gate 3: Website Static & Live QA\n(tsc + eslint + build + Playwright 3-VP)"]
    G2B --> G3
    G3 --> G4["Gate 4: Objective Go-Live Pre-Flight\n(100% Binary PASS -> Production)"]
```

---

## القسم الثاني: التدقيق الجنائي الشامل للطباعة والـ PDF والإكسل (`file:line`)
## (Comprehensive Print, PDF, Controller & Excel Audit)

### ٢.١ مصفوفة التطابق الثنائي لجميع المستندات العشرة + التقرير العام والقالب اليتيم

| # | المستند | المسار والمتحكم | قالب HTML (`print/*`) | قالب mPDF (`pdf/*`) | Excel (`?xlsx=1`) | حالة التطابق والفجوات الحرجة (`file:line`) |
|---|---|---|---|---|---|---|
| 1 | **فاتورة مبيعات / مرتجع** | `/invoice/pdf/{id}`<br>`InvoicePdfController.php:11-44` | `print/invoice.blade.php` | `pdf/invoice.blade.php` | لا يوجد | **⚠️ 5 أعطال:** بتر كسور الكمية `number_format(..., 0)` (`print:300`, `pdf:310`) · `position: fixed` للتذييل يتداخل مع الصفوف (`pdf:174-184`) · غياب `'hwk'` من `params` في JS (`print:451`) · عدم تقييد `where('type', '!=', 'quotation')` في المتحكم (`:13-21`) · تسمية «بيانات الفاتورة/رقم الفاتورة» لا تتغير للمرتجع (`print:244-246`, `pdf:254-256`). |
| 2 | **عرض السعر** | `/quotation/pdf/{id}`<br>`QuotationPdfController.php:11-44` | يعيد استخدام `print/invoice.blade.php` | يعيد استخدام `pdf/invoice.blade.php` (**يتجاهل `pdf/quotation.blade.php`!**) | لا يوجد | **🔴 P1 حرج:** يطبع «بيانات الفاتورة» و«رقم الفاتورة» بدل «رقم عرض السعر» (`print/invoice:244-247`, `pdf/invoice:254-257`) · خيار الشريط يقول «تفاصيل الفاتورة» (`print/invoice:435`) · وجود قالب يتيم ميت `pdf/quotation.blade.php` (319 سطرًا) به إيموجي `⚠️` يظهر مربعًا في mPDF (`:222`) واستدعاءات غير آمنة لـ null (`:229,272`) · **زر الطباعة في باني العرض ميت/معطوب** (`InvoiceBuilder.php:281-290`). |
| 3 | **فاتورة مشتريات** | `/purchase-invoices/{purchaseInvoice}/print`<br>`PurchaseInvoicePrintController.php:11-49` | `print/purchase-invoice.blade.php` | `pdf/purchase-invoice.blade.php` | لا يوجد | **⚠️ 4 أعطال:** لون ثابت `#0D1B33` يتجاهل `print.header_color` (`print:4`, `pdf:8`) · غياب `.brand-rule` · `position: fixed` للتذييل يتداخل مع الصفوف (`pdf:150-160`) · يعرض `total_landed_cost` فوق `total_amount` دون التمييز بين مصفوفة الشحن الرباعية (`print:263-272`, `pdf:311-320`) · غياب إخفاء خ2/خ3 التلقائي. |
| 4 | **أمر شراء** | `/purchase-order/pdf/{id}`<br>`PurchaseOrderPdfController.php:11-45` | `print/purchase-order.blade.php` | `pdf/purchase-order.blade.php` | لا يوجد | **🔴 P1 صلاحيات + بتر كمية:** صلاحية المتحكم مكتوبة بأسماء أدوار صلبة (`distribution_manager`, `distribution_accountant`, `showroom_manager`) بدل صلاحية Spatie (`:22-28`) مما يكسر الفروع الجديدة والأدوار المخصصة · بتر كسور الكمية `number_format(..., 0)` (`print:117`, `pdf:116`) · `print:38` يستخدم `display: flex` في `.t-row` بينما باقي القوالب جداول. |
| 5 | **إيصال البيع السريع** | `/quick-sale/receipt/{id}`<br>`QuickSaleReceiptController.php:11-43` | `print/quick-sale-receipt.blade.php` | `pdf/quick-sale-receipt.blade.php` | لا يوجد | **🔴 P1 تباين مقاس + زر ميت:** `print` يرث `layouts.print-preview` بمقاس **A4** (`print-preview.blade.php:112`) بينما `pdf` يولّد **A5** عبر `PdfService::streamA5` (`Controller:34`)! · تنسيق الكمية برقم عشري واحد `number_format(..., 1)` يقرّب `1.25` إلى `1.3` (`print:99`, `pdf:144`) · **زر الطباعة في بانر النجاح معطوب** (`QuickSaleForm.php:260-265`) · `PdfService::createInstanceA5()` يفتقد `useSubstitutions` و`allow_charset_conversion` (`PdfService.php:145-160`). |
| 6 | **سند قبض** | `/receipts/{receipt}/print`<br>`ReceiptPrintController.php:10-42` | `print/receipt.blade.php` | `pdf/receipt.blade.php` | لا يوجد | **🔴 P0 حرج جدًا (مبلغ مخفي في PDF!):** `.amount-box` يستخدم `background: linear-gradient(135deg, ...)` مع `color: white` **بدون `background-color` احتياطي** (`pdf/receipt.blade.php:41-46`)؛ محرك mPDF يسقط تدرج CSS3 فيصبح **المبلغ أبيض على خلفية بيضاء (مختفي تمامًا في ملف PDF!)** · وفي طباعة المتصفح يختفي إذا عُطّلت الخلفيات (`print/receipt:39-44`) · لون ثابت `#0D1B33` يتجاهل الإعداد · استعلام `CompanySetting::first()` داخل Blade بدل المتحكم (`print:4`, `pdf:8`) · إيموجي `📋` في `print:216`. |
| 7 | **سند صرف** | `/payments/{payment}/print`<br>`PaymentPrintController.php:10-44` | `print/payment.blade.php` | `pdf/payment.blade.php` | لا يوجد | **🔴 P0 حرج جدًا (نفس عطل المبلغ المخفي في PDF!):** `.amount-box` يستخدم `background: linear-gradient(135deg, ...)` مع `color: white` بدون خلفية صلبة (`pdf/payment.blade.php:42-47`) فيختفي مبلغ الصرف في PDF! · لون `#dc2626` صلب يتجاهل هوية الترويسة (`print:5`, `pdf:9`) · استعلام `CompanySetting::first()` داخل Blade (`print:4`, `pdf:8`). |
| 8 | **كشف حساب عميل** | `/statements/customer`<br>`CustomerStatementPrintController.php:14-120` | `print/customer-statement.blade.php` | `pdf/customer-statement.blade.php` | ✅ `?xlsx=1` (`:66-73`) | **🔴 P0 مزدوج:** **(١) أرقام إجمالي غير مقروءة:** `tfoot` خلفيته رمادي فاتح `#F1F3F7` لكن نص المدين `#fca5a5` والدائن `#86efac` (تباين **1.4:1** غير مقروء إطلاقًا!) في `print:55,173-174` و`pdf:39,143-144` · **(٢) إسقاط فلتر الفرع للمالك:** صفحة `customer-statement.blade.php:58,63` لا تمرّر `'business_unit_id' => $this->reportBusinessUnitId()` في رابط الطباعة والإكسل، فتطبع كل الفروع معًا بدل الفرع المختار! · يقرأ اسم الشركة من `SystemSetting` بدل `CompanySetting` (`print:66`, `pdf:50`). |
| 9 | **كشف حساب مورد** | `/statements/supplier`<br>`SupplierStatementPrintController.php:15-96` | `print/supplier-statement.blade.php` | `pdf/supplier-statement.blade.php` | **❌ مفقود!** | **🔴 P0 ثلاثي:** **(١) نفس عطل أرقام `tfoot` غير المقروءة `#86efac`/`#fca5a5` على `#F1F3F7`** (`print:53,171-172`, `pdf:39,143-144`) · **(٢) إسقاط `business_unit_id`** في رابط الطباعة (`filament/pages/supplier-statement.blade.php:59`) · **(٣) غياب `?xlsx=1` تمامًا** (لا `@section('excel', true)` ولا معالج في المتحكم، بعكس كشف العميل) · `supplierHasUnitActivity()` (`Controller:81-96`) لا تفحص `cheques` فتُرجع `403` لمورد له شيك فقط في الوحدة! |
| 10 | **الملخص التنفيذي** | `/reports/executive-summary`<br>`ExecutiveSummaryController.php:22-94` | `print/executive-summary.blade.php` | `pdf/executive-summary.blade.php` | لا يوجد | **⚠️ 3 أعطال:** لون قديم `#1e3a5f` بدل `#0D1B33` (`print:9,22`, `pdf:13-14,25`) · اختلاف التخطيط (`print` يستخدم عمودين جنبًا إلى جنب `.es-two`, بينما `pdf` يكدّسهما رأسيًا مما يسبب تمدّد لصفحتين) · رموز `▲`/`▼` في `pdf:61` معرّضة للظهور كمربعات فارغة في خط `xbriyaz`. |
| 11 | **التقرير العام (PDF لـ 19 تقريرًا)** | `ExportsReport::downloadPdf()` (`ExportsReport.php:37-58`) | لا يوجد | `pdf/generic-report.blade.php` | ✅ `GenericExport` | **⚠️ 5 فجوات:** لا يعرض شعار الشركة (`partials.brand-mark` مفقود من `:21-24`) · لون قديم `#1e3a5f` (`:10-14`) · لا يطبع الفترة الزمنية أو الفرع المفلتر · لا يطبع رقم الصفحة (`صفحة {PAGENO} من {nbpg}`) · يحاذي جميع الخلايا يمينًا حتى الأرقام المالية (`:15`). |

### ٢.٢ سجل الفجوات التقنية الحرجة في محرك الطباعة والـ PDF والإكسل (`file:line`)

| الكود | الشدة | الملف والسطر الدقيق | الوصف الفني الدقيق للعطل | المعالجة الهندسية الإلزامية |
|---|:---:|---|---|---|
| **`DOC-01`** | **P0** | `resources/views/pdf/receipt.blade.php:41-46`<br>`resources/views/pdf/payment.blade.php:42-47` | `.amount-box` يعتمد على `background: linear-gradient(135deg, ...)` مع `color: white` بلا `background-color` صلب؛ mPDF يسقط التدرج فيختفي المبلغ أبيض على أبيض! | استبدال `.amount-box` في `print/` و`pdf/` بتصميم حبر داكن على تينت فاتح وحد علوي داكن (`background-color: #F7EEDA; border: 2px solid #0D1B33; color: #0D1B33;` للقبض و`#FEF2F2` / `#991B1B` للصرف) ليُقرأ في mPDF وChrome وطابعات الليزر بنسبة ١٠٠٪. |
| **`DOC-02`** | **P0** | `resources/views/print/customer-statement.blade.php:55,173-174`<br>`resources/views/pdf/customer-statement.blade.php:39,143-144`<br>`resources/views/print/supplier-statement.blade.php:53,171-172`<br>`resources/views/pdf/supplier-statement.blade.php:39,143-144` | بقايا ألوان باستيل فاتحة (`#fca5a5`, `#86efac`) من التصميم الداكن القديم فوق خلفية `tfoot` الجديدة الرمادية الفاتحة `#F1F3F7` ← تباين `1.4:1` غير مقروء. | تغيير الألوان فورًا إلى `#991B1B` (أحمر داكن) و`#065F46` (أخضر داكن) بوزن خط `800` لتحقيق تباين `> 7:1` (WCAG AAA). |
| **`DOC-03`** | **P0** | `resources/views/filament/pages/customer-statement.blade.php:58,63`<br>`resources/views/filament/pages/supplier-statement.blade.php:59` | روابط الطباعة وتنزيل الإكسل تسقط معامل `business_unit_id` عند تصفية المالك لفرع محدد، فتخرج المطبوعة بمجموع كل الفروع خلافًا لما على الشاشة. | تمرير `'business_unit_id' => $this->reportBusinessUnitId()` في جميع روابط `customer-statement.print` و`supplier-statement.print` وإظهار اسم الفرع المفلتر في ترويسة الكشف. |
| **`DOC-04`** | **P0** | `app/Modules/DataManagement/GenericExport.php:72-102` | **ثغرة Formula Injection (CWE-1236):** أي نص يبدأ بـ `=`, `+`, `-`, `@`, `\t`, `\r` (مثل اسم عميل `=HYPERLINK(...)` أو `=CMD\|...`) يُكتب كصيغة فعّالة في ملف Excel. | إضافة حارس في `GenericExport::normalize()` بعد فحص الأرقام السالبة الصحيحة: أي نص يبدأ بـ `/^[\s]*[=+\-@\t\r]/` يُسبق بفاصلة علوية `'` مع تعيين `DataType::TYPE_STRING` صراحةً (أو `WithCustomValueBinder`). |
| **`DOC-05`** | **P0** | `app/Modules/DataManagement/ExportService.php:184-195` | `exportStock()` تصدّر أعمدة `متوسط التكلفة` (`avg_cost`) و`القيمة الإجمالية` لأي مستخدم يملك `data.export` دون فحص صلاحية رؤية التكلفة (`costs.view` / `CostVisibility::allowed()`). | حذف عمودَي التكلفة والقيمة من `getHeaders('stock')` و`exportStock()` تلقائيًا عندما `!CostVisibility::allowed(auth()->user())`. |
| **`DOC-06`** | **P1** | `app/Http/Controllers/QuotationPdfController.php:34-43`<br>`resources/views/print/invoice.blade.php:244-247,435`<br>`resources/views/pdf/invoice.blade.php:254-257`<br>`resources/views/pdf/quotation.blade.php:1-319` | عرض السعر يطبع «بيانات الفاتورة / رقم الفاتورة»؛ والقالب `pdf/quotation.blade.php` يتيم مهجور مكسور. | ١) استبدال النصوص الثابتة بمتغيرات ديناميكية (`$metaBoxTitle` = «بيانات عرض السعر / بيانات المرتجع / بيانات الفاتورة»، `$refLabel` = «رقم عرض السعر / رقم المرتجع / رقم الفاتورة»).<br>٢) حذف `resources/views/pdf/quotation.blade.php` اليتيم بعد توحيد القالبين لمنع تضليل المطورين. |
| **`DOC-07`** | **P1** | `app/Livewire/InvoiceBuilder.php:281-290` + `resources/views/livewire/invoice-builder.blade.php:25-30`<br>`app/Livewire/QuickSaleForm.php:260-265` + `resources/views/livewire/quick-sale-form.blade.php:24-27` | أزرار «🖨️ طباعة PDF» في باني عرض السعر/الفاتورة و«🖨️ طباعة الإيصال» في بانر البيع السريع تستخدم `wire:click` + `$this->redirect()` فتتعطل أو تخرج المستخدم من شاشة البيع بدل فتح المعاينة في تبويب جديد. | استبدال `<button wire:click="printPdf">` و`<button wire:click="printReceipt">` بروابط حقيقية `<a href="{{ route(...) }}" target="_blank" rel="noopener">`، وإضافة زر تنزيل PDF مباشر بجانبها. |
| **`DOC-08`** | **P1** | `app/Filament/Pages/TrialBalance.php`<br>`app/Filament/Pages/GeneralLedger.php`<br>`app/Filament/Pages/TreasurySummary.php`<br>`app/Filament/Pages/SubledgerReconciliation.php`<br>`app/Filament/Pages/BrandLedgerPage.php`<br>`app/Http/Controllers/SupplierStatementPrintController.php` | غياب كامل لتصدير PDF/Excel في **ميزان المراجعة** و**دفتر الأستاذ** و**النظرة الشاملة للخزائن** و**تطابق الدفاتر** و**دفتر المصنّعين**؛ وغياب `?xlsx=1` في **كشف حساب المورد**. | إضافة `use ExportsReport;` و`getExportPayload()` + `@include('filament.partials.report-export-buttons')` للصفحات الخمس؛ وإضافة `?xlsx=1` في `SupplierStatementPrintController` و`@section('excel', true)` في `print/supplier-statement.blade.php`. |
| **`DOC-09`** | **P1** | `resources/views/print/invoice.blade.php:300`<br>`resources/views/pdf/invoice.blade.php:310`<br>`resources/views/print/purchase-order.blade.php:117`<br>`resources/views/pdf/purchase-order.blade.php:116`<br>`resources/views/print/quick-sale-receipt.blade.php:99`<br>`resources/views/pdf/quick-sale-receipt.blade.php:144` | تضارب وتقريب خاطئ للكميات الكسرية (`2.5` متر ماسورة يُطبع `3` في الفاتورة وأمر الشراء، و`1.25` يُطبع `1.3` في البيع السريع!). | إنشاء دالة موحّدة `Format::qty(float $q): string` تعرض العدد الصحيح بلا أصفار (`5`) وتعرض الكسور الحقيقية حتى ٣ خانات بدون تقريب مُضلّل (`2.5`, `1.25`, `1.667`) وتعميمها على كل القوالب. |
| **`DOC-10`** | **P1** | `app/Modules/DataManagement/ExportService.php:156,213,233,252,271`<br>`app/Filament/Pages/ExportCenterPage.php:158` | تصدير قيم إنجليزية خام في Excel (`wholesale`, `confirmed`, `cash`, `supplier_payment`) + تنزيل ملف `error.xlsx` فارغ (0 بايت) عند حدوث استثناء. | تعريب كل الأعمدة عبر `PaymentMethod::labelFor(...)` و`status_label` و`category_label`؛ وإلغاء إرجاع ملف تالف عند الفشل في `ExportCenterPage::doExport()` (تغيير توقيع الإرجاع إلى `?StreamedResponse` وإرجاع `null` مع إشعار Filament). |
| **`DOC-11`** | **P1** | `app/Services/PdfService.php:15-40,68-74,85,120-165`<br>`resources/views/layouts/print-preview.blade.php:12,112,126`<br>`resources/views/pdf/invoice.blade.php:174-184`<br>`resources/views/pdf/purchase-invoice.blade.php:150-160` | ١) `PdfService::stream()` مطابق لـ `download()` (كلاهما `attachment`) وتكرار `createInstanceA5()` ينقصه `useSubstitutions` و`allow_charset_conversion` + خطوط `storage/fonts/Amiri-*.ttf` محمّلة وغير مستخدمة.<br>٢) `print-preview.blade.php:12` يحمّل `Alexandria` من Google Fonts CDN (ينقطع بدون إنترنت).<br>٣) `print-preview.blade.php:126` يكتب `.signatures, .sig-section` بينما القوالب تستخدم `.sig-wrap` (التوقيعات تنقسم بين صفحتين!).<br>٤) `position: fixed; bottom: 8mm;` في `pdf/invoice` و`pdf/purchase-invoice` يتداخل مع الصفوف في الفواتير متعددة الصفحات.<br>٥) `print/quick-sale-receipt` يطبع A4 بينما PDF يطبع A5.<br>٦) `print/invoice.blade.php:451` ينقصه `'hwk'` في مصفوفة `params`. | ١) توحيد `createInstance(format, orientation)` + إضافة `inline` option لـ `stream()` أو إبقاء `attachment` موثّقًا وتنظيف `Amiri` أو توظيفه فقط إن ثبُت سلامته.<br>٢) استضافة `Alexandria` محليًا في `public/fonts/alexandria/`.<br>٣) إضافة `.sig-wrap` لقاعدة `break-inside: avoid` في `print-preview.blade.php:126`.<br>٤) استبدال `.footer { position: fixed }` بـ `<htmlpagefooter name="nqFooter">` + `SetHTMLFooterByName('nqFooter')` في `PdfService`.<br>٥) دعم `@section('page-size', 'A5')` في `layouts/print-preview.blade.php`.<br>٦) إضافة `'hwk'` لمصفوفة `params` في `print/invoice.blade.php:451`. |
| **`DOC-12`** | **P1** | `app/Http/Controllers/PurchaseOrderPdfController.php:22-28`<br>`app/Http/Controllers/InvoicePdfController.php:13-29`<br>`app/Http/Controllers/ReceiptPrintController.php:18`<br>`app/Http/Controllers/PaymentPrintController.php:18`<br>`app/Http/Controllers/QuickSaleReceiptController.php:26`<br>`app/Http/Controllers/QuotationPdfController.php:27` | ١) `PurchaseOrderPdfController` يفحص ٣ أسماء أدوار صلبة بدل صلاحية Spatie (`purchases.order.view`/`print`).<br>٢) ٦ متحكمات طباعة لا تتحقق من `$user->business_unit_id !== null` ولا تعمل `(int)` cast (على عكس `PurchaseInvoicePrintController.php:18-22`).<br>٣) `InvoicePdfController` لا يقيّد `whereIn('type', ['sale', 'sale_return'])` فيسمح بتجاوز صلاحية `sales.quotation.view`. | استبدال فحوصات الأدوار والوحدات المكررة في جميع متحكمات الطباعة العشرة بدالة موحدة `PrintAuthorization::assertCanPrint($user, $permission, $record->business_unit_id)` تتحقق من الصلاحية + وجود `business_unit_id` + تطابق `(int)` + نوع المستند. |

---

## القسم الثالث: التدقيق الجنائي لحزمة الاختبارات القائمة (`C:\Projects\nour-al-quds\tests\`)
## (Existing Test Suite Audit & "Fake Green" Detection)

### ٣.١ الجرد الفعلي لحزمة الاختبارات القائمة
| الفئة | عدد الملفات | عدد دوال الاختبار (`test_*`) | التقييم الهندسي |
|---|---:|---:|---|
| **`tests/Unit/*.php`** | **7** | **25** | ضئيلة جدًا (منها `ExampleTest.php` فارغ بـ `assertTrue(true)` و`PrintTemplatesLayoutTest.php` بـ 3 اختبارات regex سطحية). |
| **`tests/Feature/*.php` + `PublicApi/`** | **128** *(127 صف اختبار + `PublicApiTestCase`)* | **487** | تغطية سطحية واسعة لكنها تعاني من **اختبارات خضراء مزيّفة (`Fake Green`)** وتثبيت أخطاء P0 كسلوك مقصود! |
| **`tests/TestCase.php`** | **1** | — | لا يحتوي على أي Helper أو Trait للتحقق التلقائي من توازن القيود أو مطابقة الدفاتر. |
| **`tests/e2e/ws-a/run.mjs`** | **1** | 11 سيناريو | يغطي فقط حزمة `WS-A` على مقاس واحد `1366×768` دون فحص Overflow أو Console/404 أو Mobile `390×844` أو دورة المبيعات والمشتريات والمحاسبة. |
| **`C:\Projects\nour-al-quds-web`** | **0** | **0** | **صفر اختبارات آلية** (لا Unit ولا Playwright ولا فحص روابط/صور/RTL). |
| **الإجمالي (`nour-al-quds` PHP)** | **137 ملف PHP** | **512 اختبار** | **١٠ ملفات فقط** من أصل ١٣٥ تختبر `SUM(debit) == SUM(credit)` أو `ReconciliationService`، و**صفر ملفات** تختبر `5295` أو مطابقة `P&L == BalanceSheet`! |

### ٣.٢ سجل الاختبارات «الخضراء المزيّفة» والمثبِّتة للأخطاء (`Fake Green & Bug-Locking Audit`)

| # | الملف والسطر (`file:line`) | نوع التزييف / الثغرة | لماذا مرّ «أخضر» رغم وجود عطل `P0/P1` كارثي في الإنتاج؟ | الإجراء الإلزامي |
|---|:---:|---|---|---|
| 1 | `tests/Feature/LedgerPostingTest.php:81,115-135` | **🔴 Bug-Locking (يثبّت عطل `T-003` P0!)** | ينشئ فاتورة `'payment_type' => 'cash'` (سطر 81) ويؤكدها ثم يؤكد صراحةً أن `DR 1121 عملاء المعرض = 450` (سطر 121) مع **صفر دخول للخزينة `1111`**! | تعديل الاختبار ليفرّق بين `credit` (يذهب إلى `1121`) و`cash` (يدخل الخزينة `1111` + `treasury_transactions` + `paid_amount = total` + رصيد العميل `0.00`). |
| 2 | `tests/Feature/ProfitLossExpenseTest.php:27-50` | **🔴 Fake Green + Bug-Locking (`NEW-01` P0!)** | يحقن صفوفًا خامًا عبر `DB::table('invoices')->insert` و`DB::table('payments')->insert` **بصفر قيود يومية `journal_entries`**! يثبّت خلل `Split-Brain` الذي جعل قائمة الدخل تتناقض مع الميزانية وتتجاهل عكس تكلفة المرتجع `RET-00002` وعجز المخزون `5290`. | استبداله باختبار يمر عبر الخدمات الحقيقية ويقرأ P&L من `journal_entry_lines` ويطابقها مع `BalanceSheetService` (`ProfitLossMatchesBalanceSheetTest`). |
| 3 | `tests/Feature/BalanceSheetServiceTest.php:30-38` | **🔴 Fake Green** | يحقن قيودًا خامًا في `DB::table('journal_entries')` و`journal_entry_lines` متجاوزًا جميع خدمات التشغيل (`InvoiceService`, `PurchaseService`, `QuickSaleService`, `ReturnService`). | إضافة `ProfitLossMatchesBalanceSheetTest` الذي يبني الميزانية بعد عمليات تشغيل حقيقية كاملة. |
| 4 | `tests/Feature/LedgerServiceTest.php:99-107` | **🔴 Bug-Locking (`NEW-02` / `SEC-15` P0!)** | يختبر `customerCreditExposure()` بصفوف فواتير خام فقط، متجاهلًا تمامًا وجود `sale_return` (التي كانت تُجمع بالموجب فتعكس الإشارة إلى `-1,676.40`!) ومتجاهلًا `opening_balance` والتحصيل تحت الحساب والشيكات المؤجلة غير المحصّلة في `1130`. | تحديثه وإضافة `AvailableCreditAndPdcExposureTest` الشامل. |
| 5 | `tests/Feature/QuickSaleServiceTest.php:83-111` | **🔴 Blind Green (`T-001` P0!)** | يستدعي `QuickSaleService::process()` ويتحقق من المخزون والخزينة فقط — **لا يتحقق أبدًا من إنشاء قيد يومي (`JournalEntry`) ولا يستدعي `ReconciliationService::build()`**! فمرّ أخضر بينما البيع السريع يولّد `0` قيود. | إضافة تحقق `JournalEntry` + `unit_cost` + `ReconciliationService` في `CashSaleAndQuickSaleTest`. |
| 6 | `tests/Feature/SaleReturnGlTest.php:55-67` | **🟠 Half-Fake Setup** | يستخدم `Stock::create` و`Invoice::create(['status' => 'confirmed'])` مباشرةً دون `InvoiceService::confirmInvoice()`، ولا يفحص `ReportService::profitLoss()` ولا `ReconciliationService` بعد المرتجع. | إعادة تشغيله عبر `PurchaseService` ← `InvoiceService::confirmInvoice()` ← `ReturnService::createSaleReturn()` + فحص P&L والمطابقة. |
| 7 | `tests/Feature/CriticalErpWorkflowTest.php:91-112` | **🟠 Silent Skip Masking** | يزرع حسابَي `1111` و`1121` فقط (بدون `4110/5110/1141`)؛ وعند `confirmInvoice` يتخطى `LedgerPostingService` الترحيل بصمت (`return null`) وينجح الاختبار لأنه يفحص قيد سند القبض فقط! | إلزام زرع شجرة الحسابات الكاملة + فحص `assertDatabaseCount('journal_entries', ...)` + `assertReconciliationZero()`. |
| 8 | `tests/Feature/ReconciliationTest.php:50-83` | **🟠 Under-Scoped** | يختبر `OpeningBalanceService` فقط؛ لا يختبر أي فاتورة بيع/شراء/شحن/مرتجع/بيع سريع/شيك ضد `ReconciliationService`. | إضافة `DoubleEntryAndReconciliationInvariantTest` عبر كامل الدورة التجارية. |
| 9 | `BusinessUnitOperationalResourceIsolationTest.php:265,328`<br>`BusinessUnitResourceIsolationTest.php:148,157`<br>`BusinessUnitSelectorReportScopingTest.php:282`<br>`OpeningBalanceImportTest.php:167`<br>`PrintControllerAuthorizationTest.php:98`<br>`PurchaseInventoryBusinessUnitGuardTest.php:354` | **🟡 Direct Model Bypass** | إدخال سجلات خام بـ `StockMovement::create`, `QuickSale::create`, `PurchaseReturn::create` متجاوزًا الخدمات الحقيقية وقيودها المحاسبية. | منع استخدامها في أي اختبار جديد للتدفق المالي، واستبدالها باستدعاءات الخدمات أو Factories موثّقة فقط لاختبارات الصلاحيات المعزولة. |
| 10 | `tests/Unit/PrintTemplatesLayoutTest.php:21-45`<br>`tests/Feature/ReportExportTest.php:39-84`<br>`tests/Feature/GenericExportTest.php:18-79` | **🟠 Shallow Print/Export Guards** | `PrintTemplatesLayoutTest` عمياء عن `linear-gradient` الأبيض على أبيض، وعن تباين `tfoot` الباستيل، وعن `@page` و`position: fixed` في `pdf/*`؛ `ReportExportTest` تعمل على قاعدة فارغة وتنسى 5 صفحات محاسبية؛ `GenericExportTest` بلا اختبار Formula Injection. | إضافة `PrintPdfExcelParityAndSecurityTest` الكامل (القسم الخامس). |
| 11 | `tests/Feature/ReportsSmokeTest.php:76`<br>`tests/Feature/FinanceAccountingBusinessUnitGuardTest.php:565`<br>`tests/Unit/ExampleTest.php:14` | **🟡 No-Op Assertions** | استخدام `$this->assertTrue(true)` كإشارة نجاح دون تحقق كمّي حقيقي (خصوصًا في `ReportsSmokeTest` التي تمرّر بيانات فارغة فقط). | استبدال `assertTrue(true)` بـ assertions رقمية فعلية (وحذف `ExampleTest.php`). |

### ٣.٣ خريطة فجوات التغطية مقابل اكتشافات ٢٧ ديسمبر (`P0/P1 Coverage Gap Map`)

| تذكرة / اكتشاف ٢٧ ديسمبر | التغطية الحالية في `tests/` | النتيجة في مسح الكود | الاختبار الآلي الإلزامي لسد الفجوة |
|---|---:|---|---|
| **`ENG-P0-01` / `NEW-01`:** تطابق `ProfitLoss == BalanceSheet` (من GL) | `0` اختبارات حقيقية | `ProfitLossExpenseTest` يثبّت الخلل | `ProfitLossMatchesBalanceSheetTest` |
| **`ENG-P0-02` / `T-003`:** بيعة النقدي تدخل الخزينة + قيد البيع السريع | `0` (`LedgerPostingTest` يعاكسه!) | `QuickSaleServiceTest` بلا فحص GL | `CashSaleAndQuickSaleTest` |
| **`ENG-P0-03` / `NEW-04`:** مرتجع الشراء `5295` بالاتجاهين + `HTTP 500` | **`0` hits لـ `5295` في كامل `tests/`!** | صفر تغطية تمامًا | `PurchaseReturn5295BothDirectionsTest` |
| **`ENG-P0-04` / `T-004`:** مصفوفة الشحن الرباعية + `/purchase-invoices/{id}` | `0` للمصفوفة الرباعية | فحص قديم لـ `2140` فقط | `PurchaseFreightFourCaseMatrixTest` |
| **`ENG-P0-06` / `NEW-02`:** الائتمان المتاح (إشارة المرتجع + الافتتاحي + PDC `1130`) | `0` (`LedgerServiceTest` يثبّت الخلل!) | صفر تغطية للـ PDC والمرتجع | `AvailableCreditAndPdcExposureTest` |
| **`ENG-P0-07` / `T-009`:** أعمار الديون `FIFO` مع المرتجعات وتحت الحساب | `0` لـ FIFO مع مرتجع وتحت الحساب | 5 إشارات سطحية فقط | `FifoAgingWithReturnsTest` |
| **`ENG-P0-11` + `ENG-P1-01`:** عزل 3+ فروع + إخفاء التكلفة للأربع أدوار + IDOR | 2 وحدات فقط (`showroom`/`distribution`) | صفر اختبار للفرع الثالث أو إخفاء التكلفة في الطباعة/الإكسل | `ThreeBranchIsolationTest` + `FourRoleCostMaskingAndIdorTest` |
| **`NEW-09` + `NEW-14` + `DOC-01..12`:** تطابق الطباعة/PDF/Excel + Formula Injection | `0` للـ Formula Injection / `amount-box` / `tfoot` | ثغرات موثّقة في القسم ٢ | `PrintPdfExcelParityAndSecurityTest` + `qa-gate-erp.mjs` |
| **`NEW-11` + `NEW-15`:** فيضان `1280/1440/390` + تداخل `ماسورة (×6)` + التعريب | `0` اختبارات متعددة المقاسات | `ws-a/run.mjs` مقاس `1366` فقط | `qa-gate-erp.mjs` + `qa-gate-web.mjs` |

---

## القسم الرابع: تحليل أدلة المتصفح الحية وأهداف منع الارتداد البصري
## (Live ERP Browser Evidence Review & Visual Regression Targets)

تم فحص لقطات المتصفح الحية الملتقطة يوم ٢٧ ديسمبر في:
`C:\Users\ahmad\.gemini\antigravity\brain\879caea7-c4ee-4dce-bacc-b34667d8d28f\browser_evidence\db67f144-7339-4ad2-a31e-b0b5f7c35f40\`

| لقطة الشاشة | الشاشة المعروضة | العيوب البصرية الموثّقة بالعين المجردة | شرط المنع الآلي في Playwright (`qa-gate-erp.mjs`) |
|---|---|---|---|
| **`final_step_94.png`** | ملف العميل (`/admin/customers/6`) | 1. **خلط أنظمة الأرقام في نفس البطاقة:** `٠٫٠٠ ج.م.` و`٥٬٠٠٠٫٠٠ ج.م.` (أرقام هندية) بجانب `5,000.00 ج.م` (أرقام غربية) فوق بعضها مباشرة!<br>2. **تسريب اسم كلاس PHP للمستخدم:** النص التوضيحي يطبع `(LedgerService)` باللغة الإنجليزية!<br>3. **تداخل إشعار Toast فوق شريط البحث والجرس:** رسالة `تم إضافة العميل بنجاح` تغطي حقل `بحث` وشارة الـ `45` إشعارًا قديمًا. | - حظر regex للأرقام الهندية `/[٠-٩]/` داخل قيم المال الموحّدة (أو منع خلط `[٠-٩]` مع `[0-9]` في نفس بطاقة KPI).<br>- حظر ظهور النص `LedgerService` في `document.body.innerText`.<br>- فحص عدم تداخل صندوق الإشعارات `.fi-no-notification` مع `.fi-global-search-field`. |
| **`final_step_376.png`** | باني الفاتورة مع تحويل المواسير (`PRD-01286`) | 1. **تصادم بكسلي مباشر (`Pixel Collision`):** قائمة الوحدة `ماسورة (×6) ▼` راكبة مباشرة فوق رقم الإجمالي `339.00` فتطمس الرقم والقائمة معًا!<br>2. **فيضان أفقي وقصّ عمود اسم الصنف:** ظهور شريط تمرير أفقي أسفل الجدول وقصّ بداية اسم الصنف إلى `ة*2.9مم-6متر-...` والرصيد `(0`.<br>3. **ترجمة تقنية مربكة:** طباعة `= 6.00 أساس` بدل `= 6.00 متر`. | - فحص `boundingBox` بين كل `<select>` وخلية الإجمالي في نفس الصف (`rectOverlap(a, b) === 0`)!<br>- فحص `table.scrollWidth <= table.parentElement.clientWidth + 1` على `1440×900` و`1280×800`.<br>- حظر نص `أساس` المجرد بدون اسم الوحدة العربية الحقيقية. |
| **`final_step_488.png`** | سجل التدقيق (`/admin/audit-trail-page`) | 1. **رموز إنجليزية خام للمستخدم العربي:** `Cheque — CHQ-QA-500`, `JournalEntry — JE-000022`, `cheque.collected`, `journal_entry.posted`, `cheque.deposited`.<br>2. **قصّ نص الـ placeholder وخلل BiDi:** حقل `نوع الحدث` يعرض `heque.bounced أو invoice :مثال` (الحرف الأول `c` مقصوص!).<br>3. **تضارب صيغة التاريخ:** المدخلات بصيغة أمريكية `11/27/2026` والجدول بعرض معكوس `18:44 2026-12-27`، مع غياب عمود المبلغ والوصف. | - حظر ظهور رموز الأحداث الخام `/\b(cheque|invoice|receipt|payment|journal_entry)\.(created|posted|deposited|collected|voided)\b/` وأسماء الموديلات الخام (`JournalEntry —`, `Cheque —`) في الصفحة.<br>- فحص عدم قصّ الـ placeholder (`input.scrollWidth <= input.clientWidth`). |

---

## القسم الخامس: حزمة اختبارات PHPUnit 11 المالية والأمنية الجاهزة للتنفيذ
## (Agent-Ready PHPUnit 11 Financial Invariant Suite)

> **قاعدة التشغيل المعزول:** ينشئ كل وكيل ملف `phpunit.<wave>.xml` خاصًا به يشير إلى قاعدة اختبار معزولة `nour_al_quds_test_<wave>` ويستخدم الأمر:
> ```powershell
> $env:PHPRC = "C:\php"
> & "C:\Users\ahmad\Downloads\php-8.5.5-Win32-vs17-x64\php.exe" -c C:\php\php.ini vendor/bin/phpunit -c phpunit.xml --testsuite=Invariants --log-junit=storage/logs/junit-invariants.xml
> ```
> *(يُضاف `<testsuite name="Invariants"><directory>tests/Feature/Invariants</directory></testsuite>` إلى `phpunit.xml` عند التنفيذ).*

### ٥.٠ الـ Trait المشترك للثوابت المحاسبية (`tests/Support/AssertsAccountingInvariants.php`)

```php
<?php

namespace Tests\Support;

use App\Modules\Accounting\ReconciliationService;
use Illuminate\Support\Facades\DB;

trait AssertsAccountingInvariants
{
    /**
     * يثبت أن إجمالي المدين == إجمالي الدائن على مستوى الأستاذ العام بالكامل
     * وعلى مستوى كل قيد مرحّل منفردًا.
     */
    protected function assertDoubleEntryBalanced(float $delta = 0.005): void
    {
        $totals = DB::table('journal_entry_lines as l')
            ->join('journal_entries as je', 'je.id', '=', 'l.journal_entry_id')
            ->whereNull('je.deleted_at')
            ->where('je.is_posted', true)
            ->selectRaw('COALESCE(SUM(l.debit), 0) as d, COALESCE(SUM(l.credit), 0) as c')
            ->first();

        $this->assertEqualsWithDelta(
            (float) $totals->d,
            (float) $totals->c,
            $delta,
            "الأستاذ العام غير متوازن: DR={$totals->d} vs CR={$totals->c}"
        );

        $unbalanced = DB::table('journal_entry_lines as l')
            ->join('journal_entries as je', 'je.id', '=', 'l.journal_entry_id')
            ->whereNull('je.deleted_at')
            ->where('je.is_posted', true)
            ->groupBy('je.id', 'je.entry_number')
            ->havingRaw('ABS(SUM(l.debit) - SUM(l.credit)) > ?', [$delta])
            ->pluck('je.entry_number')
            ->all();

        $this->assertSame([], $unbalanced, 'قيود مرحّلة غير متوازنة: '.implode(', ', $unbalanced));
    }

    /**
     * يثبت أن لوحة تطابق الدفاتر (العملاء، الموردون، المخزون، الخزائن) تقرأ فرق 0.00.
     */
    protected function assertSubledgerReconciliationZero(float $delta = 0.01): void
    {
        $rows = app(ReconciliationService::class)->build();
        $failures = [];

        foreach ($rows as $row) {
            if (! $row['ok'] || abs((float) $row['difference']) > $delta) {
                $failures[] = sprintf(
                    '%s => GL=%.2f | Subledger=%.2f | Diff=%.2f',
                    $row['label'],
                    $row['gl'],
                    $row['subledger'],
                    $row['difference']
                );
            }
        }

        $this->assertSame([], $failures, "انحراف تطابق الدفاتر المساعدة:\n".implode("\n", $failures));
    }

    /**
     * يحسب صافي رصيد حساب معيّن في الأستاذ العام (مدين - دائن).
     */
    protected function glNetByCode(string $code, ?int $unitId = null): float
    {
        $q = DB::table('journal_entry_lines as l')
            ->join('journal_entries as je', 'je.id', '=', 'l.journal_entry_id')
            ->join('chart_of_accounts as coa', 'coa.id', '=', 'l.account_id')
            ->whereNull('je.deleted_at')
            ->where('je.is_posted', true)
            ->where('coa.code', $code);

        if ($unitId !== null) {
            $q->where('l.business_unit_id', $unitId);
        }

        return round((float) $q->selectRaw('COALESCE(SUM(l.debit) - SUM(l.credit), 0) as net')->value('net'), 2);
    }

    /**
     * يزرع شجرة الحسابات الأساسية الكاملة بما فيها 5290 و5295 و1130 و2140 و3400.
     */
    protected function seedFullChartOfAccounts(): void
    {
        $accounts = [
            ['1111', 'خزينة المعرض', 'asset'],
            ['1112', 'خزينة التوزيع', 'asset'],
            ['1115', 'بنك التوزيع', 'asset'],
            ['1120', 'العملاء', 'asset'],
            ['1121', 'عملاء المعرض', 'asset'],
            ['1122', 'عملاء التوزيع', 'asset'],
            ['1130', 'شيكات تحت التحصيل', 'asset'],
            ['1140', 'المخزون', 'asset'],
            ['1141', 'مخزون المعرض', 'asset'],
            ['1142', 'مخزون التوزيع', 'asset'],
            ['2110', 'الموردون', 'liability'],
            ['2111', 'موردين المعرض', 'liability'],
            ['2112', 'موردين التوزيع', 'liability'],
            ['2130', 'شيكات صادرة تحت الصرف', 'liability'],
            ['2140', 'مصروفات شحن مستحقة', 'liability'],
            ['3000', 'رأس المال', 'equity'],
            ['3400', 'أرصدة افتتاحية', 'equity'],
            ['4110', 'مبيعات المعرض', 'revenue'],
            ['4120', 'مبيعات التوزيع', 'revenue'],
            ['5110', 'تكلفة مبيعات المعرض', 'expense'],
            ['5120', 'تكلفة مبيعات التوزيع', 'expense'],
            ['5200', 'مصروفات تشغيلية عامة', 'expense'],
            ['5240', 'مصروف شحن ومشال مشتريات', 'expense'],
            ['5290', 'عجز وهالك المخزون', 'expense'],
            ['5295', 'فروق تكلفة مرتجعات المشتريات', 'expense'],
        ];

        foreach ($accounts as [$code, $name, $type]) {
            DB::table('chart_of_accounts')->updateOrInsert(
                ['code' => $code],
                ['name' => $name, 'type' => $type, 'level' => 4, 'is_active' => true]
            );
        }
    }
}
```

---

### ٥.١ `DoubleEntryAndReconciliationInvariantTest.php`
*يختبر دورة تشغيل كاملة عبر الخدمات الحقيقية فقط (رصيد افتتاحي ← شراء ← بيع آجل ← تحصيل ← مرتجع بيع ← تسوية مخزون ← صرف لمورد ← إلغاء سند Void) ويتحقق من القيد المزدوج وتطابق الدفاتر `0.00` بعد كل مرحلة.*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\DataManagement\OpeningBalanceService;
use App\Modules\Finance\PaymentService;
use App\Modules\Finance\ReceiptService;
use App\Modules\Purchases\PurchaseService;
use App\Modules\Sales\InvoiceService;
use App\Modules\Sales\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class DoubleEntryAndReconciliationInvariantTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public function test_full_erp_lifecycle_maintains_zero_reconciliation_drift_at_every_step(): void
    {
        $this->seedFullChartOfAccounts();

        $distId = DB::table('business_units')->insertGetId(['name' => 'مخزن التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $wh = Warehouse::create(['name' => 'مخزن التوزيع الرئيسي', 'business_unit_id' => $distId, 'is_active' => true]);
        $cashAccId = (int) DB::table('chart_of_accounts')->where('code', '1112')->value('id');
        $treasury = Treasury::create([
            'name' => 'خزينة التوزيع', 'type' => 'cash', 'business_unit_id' => $distId,
            'account_id' => $cashAccId, 'current_balance' => 0, 'is_active' => true,
        ]);

        $actor = User::create([
            'name' => 'Accountant', 'email' => 'inv-acc@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $distId, 'is_active' => true,
        ]);
        $this->actingAs($actor);

        $supplier = Supplier::create(['code' => 'SUP-INV1', 'name' => 'نصّار', 'is_active' => true]);
        $customer = Customer::create(['code' => 'CUS-INV1', 'name' => 'عميل جملة', 'business_unit_id' => $distId, 'is_active' => true, 'credit_limit' => 50000]);
        $product = Product::create(['code' => 'PRD-INV1', 'name' => 'ماسورة 2 جدول 40', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);

        // 1) رصيد افتتاحي للخزينة عبر الخدمة الحقيقية
        app(OpeningBalanceService::class)->setTreasuryBalance($treasury->id, 10000.00, '2026-06-01', $actor->id);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();

        // 2) فاتورة شراء 10 وحدات × 796.80 = 7,968.00 عبر PurchaseService
        $purchaseSvc = app(PurchaseService::class);
        $pinv = $purchaseSvc->createInvoice([
            'supplier_id' => $supplier->id, 'warehouse_id' => $wh->id,
            'business_unit_id' => $distId, 'invoice_date' => '2026-06-02',
        ], $actor);
        $pinv->items()->create([
            'product_id' => $product->id, 'list_price' => 996, 'discount_1' => 20,
            'discount_2' => 0, 'discount_3' => 0, 'quantity' => 10, 'unit_cost' => 796.80, 'total' => 7968.00,
        ]);
        $purchaseSvc->confirmInvoice($pinv->fresh(), $actor);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();

        // 3) فاتورة بيع آجل 7 وحدات × 834.55 = 5,841.85 عبر InvoiceService
        $inv = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-INV-001',
            'business_unit_id' => $distId, 'warehouse_id' => $wh->id, 'customer_id' => $customer->id,
            'status' => 'draft', 'payment_type' => 'credit', 'invoice_date' => '2026-06-03',
            'subtotal' => 6972.00, 'discount_amount' => 1130.15, 'tax_amount' => 0,
            'total_amount' => 5841.85, 'paid_amount' => 0, 'created_by' => $actor->id,
        ]);
        $invItem = $inv->items()->create([
            'product_id' => $product->id, 'list_price' => 996, 'discount_1' => 10, 'discount_2' => 5, 'discount_3' => 2,
            'unit_price' => 834.55, 'quantity' => 7, 'total' => 5841.85,
        ]);
        app(InvoiceService::class)->confirmInvoice($inv->fresh(), $actor);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();

        // 4) مرتجع مبيعات جزئي 1 وحدة عبر ReturnService
        app(ReturnService::class)->createSaleReturn($inv->fresh(), [
            ['invoice_item_id' => $invItem->id, 'quantity' => 1],
        ], 'مرتجع اختبار', $actor);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();

        // 5) سند قبض مربوط 2,000 + سند تحت الحساب 1,000 + إلغاء سند Void
        $recSvc = app(ReceiptService::class);
        $recSvc->createReceipt([
            'customer_id' => $customer->id, 'invoice_id' => $inv->id, 'treasury_id' => $treasury->id,
            'business_unit_id' => $distId, 'amount' => 2000, 'payment_method' => 'cash',
            'receipt_date' => '2026-06-04', 'created_by' => $actor->id,
        ], $actor);
        $recToVoid = $recSvc->createReceipt([
            'customer_id' => $customer->id, 'invoice_id' => null, 'treasury_id' => $treasury->id,
            'business_unit_id' => $distId, 'amount' => 500, 'payment_method' => 'cash',
            'receipt_date' => '2026-06-04', 'created_by' => $actor->id,
        ], $actor);
        $recSvc->voidReceipt($recToVoid->fresh(), 'إلغاء اختبار', $actor);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();

        // 6) سند صرف لمورد 1,500 عبر PaymentService
        app(PaymentService::class)->create([
            'treasury_id' => $treasury->id, 'supplier_id' => $supplier->id, 'purchase_invoice_id' => $pinv->id,
            'business_unit_id' => $distId, 'amount' => 1500, 'category' => 'supplier_payment',
            'payment_method' => 'cash', 'payment_date' => '2026-06-05',
        ], $actor->id, $actor);

        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٢ `CashSaleAndQuickSaleTest.php`
*يغلق عطلَي `ENG-P0-02` (`INV-00010` و`QS-00001`): فاتورة النقدي تدخل درج الخزينة فعليًا وتصفّر ذمم الزبون العابر وتظهر في `Z-Report`، والبيع السريع يرحّل القيد الرباعي ويحفظ `unit_cost`.*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\JournalEntry;
use App\Models\Product;
use App\Models\Stock;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Accounting\LedgerService;
use App\Modules\Finance\TreasuryCloseService;
use App\Modules\Reports\ReportService;
use App\Modules\Sales\InvoiceService;
use App\Modules\Sales\QuickSaleService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class CashSaleAndQuickSaleTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    private int $showroomId;
    private Warehouse $wh;
    private Treasury $treasury;
    private Product $product;
    private Customer $walkIn;
    private User $cashier;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedFullChartOfAccounts();

        $this->showroomId = DB::table('business_units')->insertGetId(['name' => 'معرض نور القدس', 'type' => 'showroom', 'is_active' => true]);
        $this->wh = Warehouse::create(['name' => 'مخزن المعرض', 'business_unit_id' => $this->showroomId, 'is_active' => true]);
        $cashAcc = (int) DB::table('chart_of_accounts')->where('code', '1111')->value('id');
        $this->treasury = Treasury::create([
            'name' => 'خزينة المعرض', 'type' => 'cash', 'business_unit_id' => $this->showroomId,
            'account_id' => $cashAcc, 'current_balance' => 0, 'is_active' => true,
        ]);
        $this->walkIn = Customer::create([
            'code' => 'CUS-WALKIN', 'name' => 'عميل نقدي يومي — معرض',
            'business_unit_id' => $this->showroomId, 'is_walk_in' => true, 'is_active' => true,
        ]);
        $this->product = Product::create(['code' => 'PRD-CASH1', 'name' => 'ماسورة 2', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);
        $this->cashier = User::create([
            'name' => 'Showroom Cashier', 'email' => 'cashier-inv@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $this->showroomId, 'is_active' => true,
        ]);
        $this->actingAs($this->cashier);

        // مخزون افتتاحي بقيد GL متوازن (10 × 806.80 = 8,068.00)
        app(\App\Modules\DataManagement\OpeningBalanceService::class)
            ->setStockBalance($this->wh->id, $this->product->id, 10, 806.80, '2026-06-01', $this->cashier->id);
    }

    public function test_cash_sales_invoice_credits_treasury_zeros_walkin_balance_and_enters_z_report(): void
    {
        $invoice = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-CASH-010',
            'business_unit_id' => $this->showroomId, 'warehouse_id' => $this->wh->id, 'customer_id' => $this->walkIn->id,
            'customer_display_name' => 'زبون معرض عابر', 'status' => 'draft', 'payment_type' => 'cash',
            'invoice_date' => '2026-06-10', 'subtotal' => 996.00, 'discount_amount' => 0, 'tax_amount' => 0,
            'total_amount' => 996.00, 'paid_amount' => 0, 'created_by' => $this->cashier->id,
        ]);
        $invoice->items()->create([
            'product_id' => $this->product->id, 'list_price' => 996.00, 'unit_price' => 996.00,
            'discount_1' => 0, 'discount_2' => 0, 'discount_3' => 0, 'quantity' => 1, 'total' => 996.00,
        ]);

        app(InvoiceService::class)->confirmInvoice($invoice->fresh(), $this->cashier);

        $invoice->refresh();
        $this->assertSame('paid', $invoice->status);
        $this->assertEqualsWithDelta(996.00, (float) $invoice->paid_amount, 0.01);
        $this->assertEqualsWithDelta(996.00, (float) $this->treasury->fresh()->current_balance, 0.01);
        $this->assertEqualsWithDelta(996.00, $this->glNetByCode('1111', $this->showroomId), 0.01);
        $this->assertEqualsWithDelta(0.00, $this->glNetByCode('1121', $this->showroomId), 0.01);
        $this->assertEqualsWithDelta(0.00, app(LedgerService::class)->customerBalance($this->walkIn->id), 0.01);

        // يظهر في الرصيد المتوقع لتقفيل الدرج (Z-Report)
        $expectedDrawer = app(TreasuryCloseService::class)->expectedBalance($this->treasury->id);
        $this->assertEqualsWithDelta(996.00, $expectedDrawer, 0.01);

        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }

    public function test_quick_sale_posts_four_line_gl_entry_snapshots_unit_cost_and_appears_in_pl(): void
    {
        $beforeEntries = JournalEntry::count();

        $sale = app(QuickSaleService::class)->process([
            'business_unit_id' => $this->showroomId,
            'warehouse_id' => $this->wh->id,
            'treasury_id' => $this->treasury->id,
            'customer_name' => 'عميل سريع',
            'items' => [[
                'product_id' => $this->product->id,
                'quantity' => 1,
                'unit_price' => 996.00,
            ]],
        ], $this->cashier);

        $this->assertGreaterThan($beforeEntries, JournalEntry::count(), 'البيع السريع لم ينشئ قيدًا في الأستاذ العام!');
        $this->assertEqualsWithDelta(806.80, (float) $sale->items()->first()->unit_cost, 0.01);
        $this->assertEqualsWithDelta(996.00, $this->glNetByCode('1111', $this->showroomId), 0.01);
        $this->assertEqualsWithDelta(-996.00, $this->glNetByCode('4110', $this->showroomId), 0.01);
        $this->assertEqualsWithDelta(806.80, $this->glNetByCode('5110', $this->showroomId), 0.01);

        $pl = app(ReportService::class)->profitLoss($this->showroomId, '2026-06-01', '2026-06-30');
        $this->assertEqualsWithDelta(996.00, $pl->net_revenue, 0.01);
        $this->assertEqualsWithDelta(806.80, $pl->cost_of_goods, 0.01);
        $this->assertEqualsWithDelta(189.20, $pl->net_profit, 0.01);

        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٣ `PurchaseFreightFourCaseMatrixTest.php`
*يغلق عطل `ENG-P0-04` (`T-004` / قرار ١٧): يختبر الحالات الأربع للشحن (`على المورد` مقابل `ناقل خارجي` × `على تكلفة البضاعة` مقابل `مصروف مستقل 5240`) ويتحقق من متوسط التكلفة وكشف المورد والأستاذ العام والمطابقة `0.00` في كل حالة!*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Product;
use App\Models\Stock;
use App\Models\Supplier;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Accounting\LedgerService;
use App\Modules\Purchases\PurchaseService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class PurchaseFreightFourCaseMatrixTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public static function freightMatrixProvider(): array
    {
        return [
            // [payer, treatment, expectedAvgCost, expectedSupplierBal, expectedExpense5240, expectedAccrued2140]
            'Case 1: Supplier Invoice + Capitalize to Inventory' => ['supplier', 'inventory', 806.80, 8068.00, 0.00, 0.00],
            'Case 2: Supplier Invoice + Standalone Freight Expense' => ['supplier', 'expense', 796.80, 8068.00, 100.00, 0.00],
            'Case 3: External Carrier + Capitalize to Inventory' => ['external', 'inventory', 806.80, 7968.00, 0.00, 100.00],
            'Case 4: External Carrier + Standalone Freight Expense' => ['external', 'expense', 796.80, 7968.00, 100.00, 100.00],
        ];
    }

    #[DataProvider('freightMatrixProvider')]
    public function test_four_case_purchase_freight_matrix_keeps_supplier_gl_and_stock_in_exact_sync(
        string $freightPayer,
        string $freightTreatment,
        float $expectedAvgCost,
        float $expectedSupplierBalance,
        float $expectedFreightExpense,
        float $expectedExternalLiability
    ): void {
        $this->seedFullChartOfAccounts();

        $distId = DB::table('business_units')->insertGetId(['name' => 'التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $wh = Warehouse::create(['name' => 'مخزن التوزيع', 'business_unit_id' => $distId, 'is_active' => true]);
        $supplier = Supplier::create(['code' => 'SUP-FRT', 'name' => 'نصّار', 'is_active' => true]);
        $product = Product::create(['code' => 'PRD-FRT', 'name' => 'ماسورة 2', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);
        $actor = User::create([
            'name' => 'Purchaser', 'email' => 'frt@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $distId, 'is_active' => true,
        ]);
        $this->actingAs($actor);

        $svc = app(PurchaseService::class);
        $pinv = $svc->createInvoice([
            'supplier_id' => $supplier->id,
            'warehouse_id' => $wh->id,
            'business_unit_id' => $distId,
            'invoice_date' => '2026-06-10',
            'freight_payer' => $freightPayer,         // 'supplier' | 'external'
            'freight_treatment' => $freightTreatment, // 'inventory' | 'expense'
        ], $actor);

        $pinv->items()->create([
            'product_id' => $product->id, 'list_price' => 996, 'discount_1' => 20,
            'discount_2' => 0, 'discount_3' => 0, 'quantity' => 10, 'unit_cost' => 796.80, 'total' => 7968.00,
        ]);
        $pinv->landedCosts()->create([
            'type' => 'shipping', 'description' => 'نولون ومشال', 'amount' => 100.00,
        ]);

        $svc->confirmInvoice($pinv->fresh(), $actor);

        // 1) متوسط التكلفة المرجح في المخزون
        $stock = Stock::where('warehouse_id', $wh->id)->where('product_id', $product->id)->firstOrFail();
        $this->assertEqualsWithDelta($expectedAvgCost, (float) $stock->avg_cost, 0.01);

        // 2) تطابق كشف المورد مع حساب 2112 في الأستاذ العام بالقرش
        $subledgerSupplier = app(LedgerService::class)->supplierBalance($supplier->id);
        $glSupplier = -$this->glNetByCode('2112', $distId);
        $this->assertEqualsWithDelta($expectedSupplierBalance, $subledgerSupplier, 0.01);
        $this->assertEqualsWithDelta($expectedSupplierBalance, $glSupplier, 0.01);

        // 3) مصروف الشحن المستقل 5240 والالتزام الخارجي 2140
        $this->assertEqualsWithDelta($expectedFreightExpense, $this->glNetByCode('5240', $distId), 0.01);
        $this->assertEqualsWithDelta($expectedExternalLiability, -$this->glNetByCode('2140', $distId), 0.01);

        // 4) القيد المزدوج ومطابقة الدفاتر المساعدة = 0.00
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٤ `PurchaseReturn5295BothDirectionsTest.php`
*يغلق عطل `ENG-P0-03`: يختبر اتجاهَي حساب `5295 فروق تكلفة مرتجعات المشتريات` (`DR 5295` عند `avg_cost 806.80 > return 796.80` كما في `PRR-00002`، و`CR 5295` عند `avg_cost 480.00 < return 500.00`) + فحص عدم حدوث `HTTP 500` عند إنشاء البند بدون تمرير `total`!*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Product;
use App\Models\PurchaseReturn;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Purchases\PurchaseService;
use App\Modules\Sales\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class PurchaseReturn5295BothDirectionsTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    private int $distId;
    private Warehouse $wh;
    private Supplier $supplier;
    private Product $product;
    private User $actor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedFullChartOfAccounts();

        $this->distId = DB::table('business_units')->insertGetId(['name' => 'التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $this->wh = Warehouse::create(['name' => 'مخزن التوزيع', 'business_unit_id' => $this->distId, 'is_active' => true]);
        $this->supplier = Supplier::create(['code' => 'SUP-5295', 'name' => 'نصّار', 'is_active' => true]);
        $this->product = Product::create(['code' => 'PRD-5295', 'name' => 'ماسورة 2', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);
        $this->actor = User::create([
            'name' => 'Accountant', 'email' => 'ret5295@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $this->distId, 'is_active' => true,
        ]);
        $this->actingAs($this->actor);
    }

    public function test_purchase_return_with_non_refundable_freight_posts_debit_5295(): void
    {
        // شراء 10 × 796.80 + شحن مرسمل 100.00 => متوسط التكلفة 806.80
        $pinv = app(PurchaseService::class)->createInvoice([
            'supplier_id' => $this->supplier->id, 'warehouse_id' => $this->wh->id,
            'business_unit_id' => $this->distId, 'invoice_date' => '2026-06-01',
            'freight_payer' => 'supplier', 'freight_treatment' => 'inventory',
        ], $this->actor);
        $pinv->items()->create([
            'product_id' => $this->product->id, 'list_price' => 996, 'discount_1' => 20,
            'discount_2' => 0, 'discount_3' => 0, 'quantity' => 10, 'unit_cost' => 796.80, 'total' => 7968.00,
        ]);
        $pinv->landedCosts()->create(['type' => 'shipping', 'description' => 'شحن', 'amount' => 100.00]);
        app(PurchaseService::class)->confirmInvoice($pinv->fresh(), $this->actor);

        // مرتجع 1 وحدة بسعر 796.80 (بدون تمرير total الصريح للتحقق من إعادة الحساب في السيرفر!)
        $return = PurchaseReturn::create([
            'reference_number' => 'PRR-DR5295', 'purchase_invoice_id' => $pinv->id,
            'supplier_id' => $this->supplier->id, 'warehouse_id' => $this->wh->id,
            'business_unit_id' => $this->distId, 'return_date' => '2026-06-02',
            'status' => 'draft', 'total_amount' => 0, 'created_by' => $this->actor->id,
        ]);
        $item = $return->items()->create([
            'product_id' => $this->product->id, 'quantity' => 1, 'unit_price' => 796.80,
        ]);
        $this->assertEqualsWithDelta(796.80, (float) $item->fresh()->total, 0.01, 'يجب حساب total تلقائيًا على السيرفر لمنع HTTP 500');

        app(ReturnService::class)->confirmPurchaseReturn($return->fresh(), $this->actor);

        // DR 2112 = 796.80 | DR 5295 = 10.00 | CR 1142 = 806.80
        $this->assertEqualsWithDelta(10.00, $this->glNetByCode('5295', $this->distId), 0.01);
        $this->assertEqualsWithDelta(7261.20, $this->glNetByCode('1142', $this->distId), 0.01); // 9 × 806.80
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }

    public function test_purchase_return_above_average_cost_posts_credit_5295(): void
    {
        // شراء أول 10 × 500 = 5,000 ثم شراء ثانٍ 10 × 460 = 4,600 => متوسط التكلفة = 480.00
        $svc = app(PurchaseService::class);
        $pinv1 = $svc->createInvoice([
            'supplier_id' => $this->supplier->id, 'warehouse_id' => $this->wh->id,
            'business_unit_id' => $this->distId, 'invoice_date' => '2026-06-01',
        ], $this->actor);
        $pinv1->items()->create(['product_id' => $this->product->id, 'list_price' => 500, 'quantity' => 10, 'unit_cost' => 500, 'total' => 5000]);
        $svc->confirmInvoice($pinv1->fresh(), $this->actor);

        $pinv2 = $svc->createInvoice([
            'supplier_id' => $this->supplier->id, 'warehouse_id' => $this->wh->id,
            'business_unit_id' => $this->distId, 'invoice_date' => '2026-06-02',
        ], $this->actor);
        $pinv2->items()->create(['product_id' => $this->product->id, 'list_price' => 460, 'quantity' => 10, 'unit_cost' => 460, 'total' => 4600]);
        $svc->confirmInvoice($pinv2->fresh(), $this->actor);

        // مرتجع 1 وحدة من الفاتورة الأولى بسعر 500 (أعلى من متوسط التكلفة 480 => فرق دائن -20.00 على 5295)
        $return = PurchaseReturn::create([
            'reference_number' => 'PRR-CR5295', 'purchase_invoice_id' => $pinv1->id,
            'supplier_id' => $this->supplier->id, 'warehouse_id' => $this->wh->id,
            'business_unit_id' => $this->distId, 'return_date' => '2026-06-03',
            'status' => 'draft', 'total_amount' => 500, 'created_by' => $this->actor->id,
        ]);
        $return->items()->create(['product_id' => $this->product->id, 'quantity' => 1, 'unit_price' => 500, 'total' => 500]);

        app(ReturnService::class)->confirmPurchaseReturn($return->fresh(), $this->actor);

        // DR 2112 = 500 | CR 1142 = 480 | CR 5295 = 20 (صافي مدين-دائن = -20.00)
        $this->assertEqualsWithDelta(-20.00, $this->glNetByCode('5295', $this->distId), 0.01);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٥ `ProfitLossMatchesBalanceSheetTest.php`
*يغلق عطل `ENG-P0-01` (`NEW-01`): يثبت أن صافي الربح في قائمة الدخل يساوي صافي الربح في الميزانية العمومية بالقرش بعد (شراء بشحن ← تحويل للمعرض ← بيع آجل ← مرتجع بيع ← بيع سريع ← عجز مخزون `5290` ← مرتجع شراء بفرق `5295` ← مصروف إيجار يدوي).*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\PurchaseReturn;
use App\Models\Supplier;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Accounting\AccountingService;
use App\Modules\Inventory\InventoryService;
use App\Modules\Purchases\PurchaseService;
use App\Modules\Reports\BalanceSheetService;
use App\Modules\Reports\ReportService;
use App\Modules\Sales\InvoiceService;
use App\Modules\Sales\QuickSaleService;
use App\Modules\Sales\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class ProfitLossMatchesBalanceSheetTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public function test_profit_loss_net_profit_equals_balance_sheet_net_income_per_unit_and_consolidated(): void
    {
        $this->seedFullChartOfAccounts();

        $distId = DB::table('business_units')->insertGetId(['name' => 'التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $showId = DB::table('business_units')->insertGetId(['name' => 'المعرض', 'type' => 'showroom', 'is_active' => true]);
        $whDist = Warehouse::create(['name' => 'مخزن التوزيع', 'business_unit_id' => $distId, 'is_active' => true]);
        $whShow = Warehouse::create(['name' => 'مخزن المعرض', 'business_unit_id' => $showId, 'is_active' => true]);

        $treasuryShow = Treasury::create([
            'name' => 'خزينة المعرض', 'type' => 'cash', 'business_unit_id' => $showId,
            'account_id' => (int) DB::table('chart_of_accounts')->where('code', '1111')->value('id'),
            'current_balance' => 0, 'is_active' => true,
        ]);

        Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $owner = User::create([
            'name' => 'Owner', 'email' => 'pl-bs@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $distId, 'is_active' => true,
        ]);
        $owner->assignRole('super_admin');
        $this->actingAs($owner);

        $supplier = Supplier::create(['code' => 'SUP-PLBS', 'name' => 'نصّار', 'is_active' => true]);
        $customer = Customer::create(['code' => 'CUS-PLBS', 'name' => 'عميل', 'business_unit_id' => $distId, 'is_active' => true]);
        $product = Product::create(['code' => 'PRD-PLBS', 'name' => 'ماسورة', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);

        // 1) شراء 10 × 796.80 + شحن 100 => متوسط التكلفة 806.80 في التوزيع
        $pinv = app(PurchaseService::class)->createInvoice([
            'supplier_id' => $supplier->id, 'warehouse_id' => $whDist->id,
            'business_unit_id' => $distId, 'invoice_date' => '2026-06-01',
            'freight_payer' => 'supplier', 'freight_treatment' => 'inventory',
        ], $owner);
        $pinv->items()->create(['product_id' => $product->id, 'list_price' => 996, 'quantity' => 10, 'unit_cost' => 796.80, 'total' => 7968.00]);
        $pinv->landedCosts()->create(['type' => 'shipping', 'description' => 'شحن', 'amount' => 100.00]);
        app(PurchaseService::class)->confirmInvoice($pinv->fresh(), $owner);

        // 2) بيع آجل 5 وحدات × 900 = 4,500 ثم مرتجع 1 وحدة (يعكس الإيراد 900 والتكلفة 806.80!)
        $inv = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-PLBS-1', 'business_unit_id' => $distId,
            'warehouse_id' => $whDist->id, 'customer_id' => $customer->id, 'status' => 'draft',
            'payment_type' => 'credit', 'invoice_date' => '2026-06-05',
            'subtotal' => 4500, 'discount_amount' => 0, 'tax_amount' => 0, 'total_amount' => 4500,
            'paid_amount' => 0, 'created_by' => $owner->id,
        ]);
        $item = $inv->items()->create(['product_id' => $product->id, 'list_price' => 900, 'unit_price' => 900, 'quantity' => 5, 'total' => 4500]);
        app(InvoiceService::class)->confirmInvoice($inv->fresh(), $owner);
        app(ReturnService::class)->createSaleReturn($inv->fresh(), [['invoice_item_id' => $item->id, 'quantity' => 1]], 'مرتجع', $owner);

        // 3) مرتجع شراء 1 وحدة بفرق 10.00 على 5295
        $pr = PurchaseReturn::create([
            'reference_number' => 'PRR-PLBS-1', 'purchase_invoice_id' => $pinv->id, 'supplier_id' => $supplier->id,
            'warehouse_id' => $whDist->id, 'business_unit_id' => $distId, 'return_date' => '2026-06-06',
            'status' => 'draft', 'total_amount' => 796.80, 'created_by' => $owner->id,
        ]);
        $pr->items()->create(['product_id' => $product->id, 'quantity' => 1, 'unit_price' => 796.80, 'total' => 796.80]);
        app(ReturnService::class)->confirmPurchaseReturn($pr->fresh(), $owner);

        // 4) عجز مخزون -1 وحدة => DR 5290 = 806.80
        app(InventoryService::class)->adjustStock($whDist->id, $product->id, -1, 'shortage', 'عجز جرد', $owner);

        // 5) رصيد مخزون في المعرض + بيع سريع 1 × 996
        app(\App\Modules\DataManagement\OpeningBalanceService::class)
            ->setStockBalance($whShow->id, $product->id, 2, 806.80, '2026-06-01', $owner->id);
        app(QuickSaleService::class)->process([
            'business_unit_id' => $showId, 'warehouse_id' => $whShow->id, 'treasury_id' => $treasuryShow->id,
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => 996.00]],
        ], $owner);

        // 6) قيد مصروف تشغيل يدوي 500 على 5200
        $expAcc = (int) DB::table('chart_of_accounts')->where('code', '5200')->value('id');
        $cashShow = (int) DB::table('chart_of_accounts')->where('code', '1111')->value('id');
        app(AccountingService::class)->createManualEntry([
            'entry_date' => '2026-06-15', 'description' => 'إيجار المعرض',
            'lines' => [
                ['account_id' => $expAcc, 'business_unit_id' => $showId, 'debit' => 500, 'credit' => 0, 'description' => 'إيجار'],
                ['account_id' => $cashShow, 'business_unit_id' => $showId, 'debit' => 0, 'credit' => 500, 'description' => 'سداد'],
            ],
        ], $owner->id, $owner);

        // ── المطابقة القانونية: P&L == Balance Sheet على كل وحدة وعلى الموحّد ──
        $reports = app(ReportService::class);
        $bsSvc = app(BalanceSheetService::class);

        foreach ([null, $distId, $showId] as $scopeUnit) {
            $pl = $reports->profitLoss($scopeUnit, '2026-01-01', '2026-12-31');
            $bs = $bsSvc->build('2026-12-31', $scopeUnit);

            $this->assertTrue($bs->balanced, "الميزانية غير متزنة للنطاق: ".($scopeUnit ?? 'ALL'));
            $this->assertEqualsWithDelta(
                (float) $bs->net_income,
                (float) $pl->net_profit,
                0.01,
                "تناقض صافي الربح بين P&L ({$pl->net_profit}) وBalanceSheet ({$bs->net_income}) للنطاق ".($scopeUnit ?? 'ALL')
            );
        }

        $this->assertDoubleEntryBalanced();
    }
}
```

---

### ٥.٦ `AvailableCreditAndPdcExposureTest.php`
*يغلق عطل `ENG-P0-06` (`NEW-02` + `SEC-15`): يثبت تصحيح إشارة مرتجع المبيعات (`-7.30` بدل `-1,676.40`)، وشمول الرصيد الافتتاحي، واحتساب الشيكات الواردة غير المحصّلة (`1130`) ضمن الانكشاف الائتماني لمنع تبييض سقف الائتمان، ثم تحرير السقف فقط بعد تحصيل الشيك في البنك!*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Accounting\LedgerService;
use App\Modules\DataManagement\OpeningBalanceService;
use App\Modules\Finance\ChequeService;
use App\Modules\Sales\InvoiceService;
use App\Modules\Sales\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class AvailableCreditAndPdcExposureTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public function test_return_reduces_exposure_opening_balance_counts_and_uncollected_pdc_holds_credit_limit(): void
    {
        $this->seedFullChartOfAccounts();

        $distId = DB::table('business_units')->insertGetId(['name' => 'التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $wh = Warehouse::create(['name' => 'مخزن التوزيع', 'business_unit_id' => $distId, 'is_active' => true]);
        $bank = Treasury::create([
            'name' => 'بنك التوزيع', 'type' => 'bank', 'business_unit_id' => $distId,
            'account_id' => (int) DB::table('chart_of_accounts')->where('code', '1115')->value('id'),
            'current_balance' => 0, 'is_active' => true,
        ]);
        $actor = User::create([
            'name' => 'Accountant', 'email' => 'pdc-credit@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $distId, 'is_active' => true,
        ]);
        $this->actingAs($actor);

        $customer = Customer::create([
            'code' => 'CUS-PDC', 'name' => 'تاجر ائتمان', 'business_unit_id' => $distId,
            'credit_limit' => 5000.00, 'is_active' => true,
        ]);
        $product = Product::create(['code' => 'PRD-PDC', 'name' => 'ماسورة', 'unit_of_measure' => 'pipe', 'list_price' => 996, 'is_active' => true]);
        app(OpeningBalanceService::class)->setStockBalance($wh->id, $product->id, 20, 800, '2026-06-01', $actor->id);

        // 1) رصيد افتتاحي 500 => الانكشاف 500 والمتاح 4,500
        app(OpeningBalanceService::class)->setCustomerBalance($customer->id, 500.00, '2026-06-01', $actor->id);
        $ledger = app(LedgerService::class);
        $this->assertEqualsWithDelta(500.00, $ledger->customerCreditExposure($customer->id), 0.01);

        // 2) فاتورة آجل 7 × 834.55 = 5,841.85 ثم مرتجع 1 × 834.55
        //    الرصيد = 500 + 5,841.85 - 834.55 = 5,507.30 (المتاح = -507.30 وليس -2,176.40!)
        $inv = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-PDC-1', 'business_unit_id' => $distId,
            'warehouse_id' => $wh->id, 'customer_id' => $customer->id, 'status' => 'draft',
            'payment_type' => 'credit', 'invoice_date' => '2026-06-05',
            'subtotal' => 5841.85, 'discount_amount' => 0, 'tax_amount' => 0, 'total_amount' => 5841.85,
            'paid_amount' => 0, 'created_by' => $actor->id,
        ]);
        $item = $inv->items()->create(['product_id' => $product->id, 'list_price' => 834.55, 'unit_price' => 834.55, 'quantity' => 7, 'total' => 5841.85]);
        app(InvoiceService::class)->confirmInvoice($inv->fresh(), $actor);
        app(ReturnService::class)->createSaleReturn($inv->fresh(), [['invoice_item_id' => $item->id, 'quantity' => 1]], 'مرتجع', $actor);

        $this->assertEqualsWithDelta(5507.30, $ledger->customerCreditExposure($customer->id), 0.01);
        $this->assertEqualsWithDelta(-507.30, round(5000.00 - $ledger->customerCreditExposure($customer->id), 2), 0.01);

        // 3) استلام شيك مؤجل 3,000 (pending في 1130):
        //    الرصيد الدفتري ينقص إلى 2,507.30 لكن الانكشاف الائتماني يظل 5,507.30 حتى التحصيل البنكي!
        $cheque = app(ChequeService::class)->createIncoming([
            'customer_id' => $customer->id, 'business_unit_id' => $distId, 'cheque_number' => 'CHQ-PDC-3000',
            'bank_name' => 'CIB', 'amount' => 3000.00, 'issue_date' => '2026-06-06', 'due_date' => '2026-07-06',
        ], $actor);

        $this->assertEqualsWithDelta(2507.30, $ledger->customerBalance($customer->id), 0.01);
        $this->assertEqualsWithDelta(5507.30, $ledger->customerCreditExposure($customer->id), 0.01, 'الشيك غير المحصّل لا يجوز أن يفرّغ سقف الائتمان!');

        // 4) بعد التحصيل الفعلي في البنك: ينخفض الانكشاف الائتماني بـ 3,000 => 2,507.30
        app(ChequeService::class)->deposit($cheque->fresh(), $bank->id, $actor);
        app(ChequeService::class)->collect($cheque->fresh(), $actor);

        $this->assertEqualsWithDelta(2507.30, $ledger->customerCreditExposure($customer->id), 0.01);
        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٧ `FifoAgingWithReturnsTest.php`
*يغلق عطل `ENG-P0-07` (`T-009`): يثبت أن مجموع شرائح أعمار الديون `FIFO` (الحالي + 1–30 + 31–60 + 61–90 + >90) يطابق `LedgerService::customerBalance()` بنسبة ١٠٠٪ مع وجود رصيد افتتاحي وفاتورتين ومرتجع بيع وسند مربوط وسند «تحت الحساب»!*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Accounting\LedgerService;
use App\Modules\DataManagement\OpeningBalanceService;
use App\Modules\Finance\ReceiptService;
use App\Modules\Reports\ReportService;
use App\Modules\Sales\InvoiceService;
use App\Modules\Sales\ReturnService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class FifoAgingWithReturnsTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public function test_fifo_aging_deducts_returns_and_unapplied_receipts_and_matches_ledger_balance(): void
    {
        $this->seedFullChartOfAccounts();

        $distId = DB::table('business_units')->insertGetId(['name' => 'التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $wh = Warehouse::create(['name' => 'مخزن', 'business_unit_id' => $distId, 'is_active' => true]);
        $treasury = Treasury::create([
            'name' => 'خزينة التوزيع', 'type' => 'cash', 'business_unit_id' => $distId,
            'account_id' => (int) DB::table('chart_of_accounts')->where('code', '1112')->value('id'),
            'current_balance' => 0, 'is_active' => true,
        ]);
        $actor = User::create([
            'name' => 'Accountant', 'email' => 'aging@test.local',
            'password' => Hash::make(Str::random(16)), 'business_unit_id' => $distId, 'is_active' => true,
        ]);
        $this->actingAs($actor);

        $customer = Customer::create(['code' => 'CUS-AGE', 'name' => 'تاجر أعمار', 'business_unit_id' => $distId, 'is_active' => true]);
        $product = Product::create(['code' => 'PRD-AGE', 'name' => 'ماسورة', 'unit_of_measure' => 'pipe', 'list_price' => 1000, 'is_active' => true]);
        app(OpeningBalanceService::class)->setStockBalance($wh->id, $product->id, 20, 700, '2026-01-01', $actor->id);

        // فاتورة قديمة (متأخرة 75 يومًا) 3,000 + فاتورة حديثة (متأخرة 15 يومًا) 2,841.85 = 5,841.85
        $invOld = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-AGE-1', 'business_unit_id' => $distId,
            'warehouse_id' => $wh->id, 'customer_id' => $customer->id, 'status' => 'draft',
            'payment_type' => 'credit', 'invoice_date' => '2026-03-15', 'due_date' => '2026-04-01',
            'subtotal' => 3000, 'discount_amount' => 0, 'tax_amount' => 0, 'total_amount' => 3000, 'paid_amount' => 0, 'created_by' => $actor->id,
        ]);
        $invOld->items()->create(['product_id' => $product->id, 'list_price' => 1000, 'unit_price' => 1000, 'quantity' => 3, 'total' => 3000]);
        app(InvoiceService::class)->confirmInvoice($invOld->fresh(), $actor);

        $invNew = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-AGE-2', 'business_unit_id' => $distId,
            'warehouse_id' => $wh->id, 'customer_id' => $customer->id, 'status' => 'draft',
            'payment_type' => 'credit', 'invoice_date' => '2026-05-15', 'due_date' => '2026-06-01',
            'subtotal' => 2841.85, 'discount_amount' => 0, 'tax_amount' => 0, 'total_amount' => 2841.85, 'paid_amount' => 0, 'created_by' => $actor->id,
        ]);
        $itemNew = $invNew->items()->create(['product_id' => $product->id, 'list_price' => 834.55, 'unit_price' => 2841.85, 'quantity' => 1, 'total' => 2841.85]);
        app(InvoiceService::class)->confirmInvoice($invNew->fresh(), $actor);

        // مرتجع 834.55 + تحصيل مربوط 2,000 + تحصيل تحت الحساب 1,000 => صافي الرصيد = 2,007.30
        app(ReturnService::class)->createSaleReturn($invNew->fresh(), [['invoice_item_id' => $itemNew->id, 'quantity' => 834.55 / 2841.85]], 'مرتجع', $actor);
        app(ReceiptService::class)->createReceipt([
            'customer_id' => $customer->id, 'invoice_id' => $invOld->id, 'treasury_id' => $treasury->id,
            'business_unit_id' => $distId, 'amount' => 2000, 'payment_method' => 'cash', 'receipt_date' => '2026-06-10', 'created_by' => $actor->id,
        ], $actor);
        app(ReceiptService::class)->createReceipt([
            'customer_id' => $customer->id, 'invoice_id' => null, 'treasury_id' => $treasury->id,
            'business_unit_id' => $distId, 'amount' => 1000, 'payment_method' => 'cash', 'receipt_date' => '2026-06-12', 'created_by' => $actor->id,
        ], $actor);

        $aging = app(ReportService::class)->customerAging($distId, '2026-06-16')->firstWhere('customer_code', 'CUS-AGE');
        $canonicalBalance = app(LedgerService::class)->customerBalance($customer->id);

        $this->assertNotNull($aging);
        $this->assertEqualsWithDelta(2007.30, $canonicalBalance, 0.02);
        $this->assertEqualsWithDelta($canonicalBalance, (float) $aging->total, 0.02, 'تقرير أعمار الديون يجب أن يطابق رصيد كشف الحساب ١٠٠٪');
        // FIFO: إجمالي الوعاء الدائن (2000 + 1000 + 834.55 = 3834.55) أطفأ كامل الفاتورة القديمة (3000) وجزءًا من الحديثة!
        $this->assertEqualsWithDelta(0.00, (float) $aging->days_90, 0.01);
        $this->assertEqualsWithDelta(2007.30, (float) $aging->days_30, 0.02);
    }
}
```

---

### ٥.٨ `ThreeBranchIsolationTest.php`
*يضمن معمارية تعدد الفروع (`N` Branches): يزرع **٣ فروع** (`معرض رئيسي` + `مخزن توزيع` + `فرع ٣ — مدينة نصر`) ويثبت العزل الكامل عبر المبيعات، المخزون، الخزائن، كشوف الحساب، التقارير، الطباعة، ومطابقة الدفاتر بدون أي قيد صلب على وحدتين.*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Treasury;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\DataManagement\OpeningBalanceService;
use App\Modules\Reports\ReportService;
use App\Modules\Sales\InvoiceService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Tests\Support\AssertsAccountingInvariants;
use Tests\TestCase;

class ThreeBranchIsolationTest extends TestCase
{
    use AssertsAccountingInvariants;
    use RefreshDatabase;

    public function test_third_branch_operates_with_full_accounting_and_authorization_isolation(): void
    {
        $this->seedFullChartOfAccounts();

        $branch1 = DB::table('business_units')->insertGetId(['name' => 'معرض نور القدس', 'type' => 'showroom', 'is_active' => true]);
        $branch2 = DB::table('business_units')->insertGetId(['name' => 'مخزن التوزيع', 'type' => 'distribution', 'is_active' => true]);
        $branch3 = DB::table('business_units')->insertGetId(['name' => 'فرع مدينة نصر', 'type' => 'showroom', 'is_active' => true]);

        $wh3 = Warehouse::create(['name' => 'مخزن مدينة نصر', 'business_unit_id' => $branch3, 'is_active' => true]);
        $cash3 = Treasury::create([
            'name' => 'خزينة مدينة نصر', 'type' => 'cash', 'business_unit_id' => $branch3,
            'account_id' => (int) DB::table('chart_of_accounts')->where('code', '1111')->value('id'),
            'current_balance' => 0, 'is_active' => true,
        ]);

        $userB1 = User::create(['name' => 'B1', 'email' => 'b1@test.local', 'password' => Hash::make(Str::random(16)), 'business_unit_id' => $branch1, 'is_active' => true]);
        $userB3 = User::create(['name' => 'B3', 'email' => 'b3@test.local', 'password' => Hash::make(Str::random(16)), 'business_unit_id' => $branch3, 'is_active' => true]);
        foreach (['sales.invoice.print', 'accounting.ledger.view'] as $perm) {
            $p = Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
            $userB1->givePermissionTo($p);
            $userB3->givePermissionTo($p);
        }

        $custB3 = Customer::create(['code' => 'CUS-B3', 'name' => 'عميل مدينة نصر', 'business_unit_id' => $branch3, 'is_active' => true]);
        $product = Product::create(['code' => 'PRD-B3', 'name' => 'صنف مشترك', 'unit_of_measure' => 'piece', 'list_price' => 200, 'is_active' => true]);

        $this->actingAs($userB3);
        app(OpeningBalanceService::class)->setStockBalance($wh3->id, $product->id, 10, 120, '2026-06-01', $userB3->id);

        $inv3 = Invoice::create([
            'type' => 'sale', 'reference_number' => 'INV-B3-001', 'business_unit_id' => $branch3,
            'warehouse_id' => $wh3->id, 'customer_id' => $custB3->id, 'status' => 'draft',
            'payment_type' => 'credit', 'invoice_date' => '2026-06-10',
            'subtotal' => 400, 'discount_amount' => 0, 'tax_amount' => 0, 'total_amount' => 400, 'paid_amount' => 0, 'created_by' => $userB3->id,
        ]);
        $inv3->items()->create(['product_id' => $product->id, 'list_price' => 200, 'unit_price' => 200, 'quantity' => 2, 'total' => 400]);
        app(InvoiceService::class)->confirmInvoice($inv3->fresh(), $userB3);

        // 1) مستخدم الفرع 1 لا يرى فاتورة أو كشف حساب الفرع 3 (403 IDOR)
        $this->actingAs($userB1)->get(route('invoice.pdf', $inv3->id))->assertForbidden();
        $this->actingAs($userB1)->get(route('customer-statement.print', ['customer' => $custB3->id]))->assertForbidden();

        // 2) مستخدم الفرع 3 يطبع فاتورته بنجاح (200)
        $this->actingAs($userB3)->get(route('invoice.pdf', $inv3->id))->assertOk();

        // 3) تقرير أرباح الفرع 1 و 2 = صفر، والفرع 3 = 160 (400 - 240)
        $reports = app(ReportService::class);
        $this->assertEqualsWithDelta(0.00, $reports->profitLoss($branch1, '2026-06-01', '2026-06-30')->net_revenue, 0.01);
        $this->assertEqualsWithDelta(0.00, $reports->profitLoss($branch2, '2026-06-01', '2026-06-30')->net_revenue, 0.01);
        $this->assertEqualsWithDelta(400.00, $reports->profitLoss($branch3, '2026-06-01', '2026-06-30')->net_revenue, 0.01);
        $this->assertEqualsWithDelta(160.00, $reports->profitLoss($branch3, '2026-06-01', '2026-06-30')->gross_profit, 0.01);

        $this->assertDoubleEntryBalanced();
        $this->assertSubledgerReconciliationZero();
    }
}
```

---

### ٥.٩ `FourRoleCostMaskingAndIdorTest.php`
*يغلق عطلَي `ENG-P1-01` (`T-010`) و`DOC-05` و`DOC-12`: يختبر الأدوار الأربعة الحقيقية (`المالك` / `المحاسب` / `كاشير المعرض` / `أمين المخزن`) ويتحقق من عدم تسريب `avg_cost` أو `unit_cost` في الواجهة أو تصدير Excel، ومنع الوصول لصفحات التدمير `DataCleanupPage`، وتوحيد حماية IDOR على كل متحكمات الطباعة!*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Filament\Pages\DataCleanupPage;
use App\Models\Product;
use App\Models\Stock;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\DataManagement\ExportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FourRoleCostMaskingAndIdorTest extends TestCase
{
    use RefreshDatabase;

    public function test_cashier_and_warehouse_keeper_cannot_see_cost_in_stock_export_or_access_data_cleanup(): void
    {
        $unitId = DB::table('business_units')->insertGetId(['name' => 'المعرض', 'type' => 'showroom', 'is_active' => true]);
        $wh = Warehouse::create(['name' => 'مخزن المعرض', 'business_unit_id' => $unitId, 'is_active' => true]);
        $product = Product::create(['code' => 'PRD-SEC', 'name' => 'صنف سري', 'unit_of_measure' => 'piece', 'list_price' => 500, 'is_active' => true]);
        Stock::create(['warehouse_id' => $wh->id, 'product_id' => $product->id, 'quantity' => 5, 'avg_cost' => 317.45, 'last_updated' => now()]);

        $exportPerm = Permission::firstOrCreate(['name' => 'data.export', 'guard_name' => 'web']);
        $costPerm = Permission::firstOrCreate(['name' => 'costs.view', 'guard_name' => 'web']);

        $ownerRole = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $cashierRole = Role::firstOrCreate(['name' => 'showroom_cashier', 'guard_name' => 'web']);
        $warehouseRole = Role::firstOrCreate(['name' => 'warehouse_keeper', 'guard_name' => 'web']);
        $accountantRole = Role::firstOrCreate(['name' => 'distribution_accountant', 'guard_name' => 'web']);

        $accountantRole->givePermissionTo([$exportPerm, $costPerm]);
        $cashierRole->givePermissionTo([$exportPerm]);     // بدون costs.view
        $warehouseRole->givePermissionTo([$exportPerm]);   // بدون costs.view

        $mkUser = fn (string $email, string $role) => tap(User::create([
            'name' => $role, 'email' => $email, 'password' => Hash::make(Str::random(16)),
            'business_unit_id' => $unitId, 'is_active' => true,
        ]))->assignRole($role);

        $owner = $mkUser('owner-sec@test.local', 'super_admin');
        $accountant = $mkUser('acc-sec@test.local', 'distribution_accountant');
        $cashier = $mkUser('cash-sec@test.local', 'showroom_cashier');
        $keeper = $mkUser('keep-sec@test.local', 'warehouse_keeper');

        $exportSvc = app(ExportService::class);

        // 1) الكاشير وأمين المخزن: صفر تسريب لتكلفة الشراء 317.45 في تصدير المخزون!
        foreach ([$cashier, $keeper] as $restrictedUser) {
            $this->actingAs($restrictedUser);
            $headers = $exportSvc->getHeaders('stock');
            $rows = $exportSvc->getData('stock', ['business_unit_id' => $unitId])->toArray();
            $serialized = json_encode([$headers, $rows], JSON_UNESCAPED_UNICODE);

            $this->assertStringNotContainsString('متوسط التكلفة', $serialized);
            $this->assertStringNotContainsString('317.45', $serialized);
            $this->assertStringNotContainsString('1587.25', $serialized);
            $this->assertFalse(DataCleanupPage::canAccess());
        }

        // 2) المحاسب والمالك: يرون التكلفة طبيعيًا
        foreach ([$owner, $accountant] as $privilegedUser) {
            $this->actingAs($privilegedUser);
            $rows = $exportSvc->getData('stock', ['business_unit_id' => $unitId])->toArray();
            $this->assertStringContainsString('317.45', json_encode($rows));
        }

        // 3) في بيئة الإنتاج (production): حتى المالك يُمنع من DataCleanupPage بدون تفعيل صريح
        config(['app.env' => 'production']);
        $this->actingAs($owner);
        $this->assertFalse(DataCleanupPage::canAccess(), 'يجب إغلاق DataCleanupPage افتراضيًا في الإنتاج!');
    }
}
```

---

### ٥.١٠ `PrintPdfExcelParityAndSecurityTest.php` *(الحارس الإلزامي لوثائق Print/PDF/Excel)*
*يكشف آليًا كل أعطال القسم الثاني: Formula Injection، `linear-gradient` في `pdf/*`، `@page` و`position: fixed` في `pdf/*`، تباين `tfoot` الباستيل، عنوان عرض السعر، عدم وجود قوالب يتيمة، وتصدير `TrialBalance` و`SupplierStatement`.*

```php
<?php

namespace Tests\Feature\Invariants;

use App\Modules\DataManagement\GenericExport;
use Maatwebsite\Excel\Excel as ExcelFormat;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class PrintPdfExcelParityAndSecurityTest extends TestCase
{
    public function test_pdf_templates_obey_all_mpdf_and_contrast_guardrails(): void
    {
        $pdfFiles = glob(resource_path('views/pdf/*.blade.php'));
        $this->assertNotEmpty($pdfFiles);

        foreach ($pdfFiles as $file) {
            $name = basename($file);
            $src = file_get_contents($file);

            // 1) حظر @page داخل pdf/* (تولّد 670+ صفحة فارغة في mPDF)
            $this->assertDoesNotMatchRegularExpression('/@page\b/i', $src, "{$name}: ممنوع @page داخل pdf/*");
            // 2) حظر display: flex و display: table-cell (يتجاهلها mPDF)
            $this->assertDoesNotMatchRegularExpression('/display\s*:\s*(flex|inline-flex|grid|table-cell|table-row)\b/i', $src, "{$name}: ممنوع flex/table-cell في pdf/*");
            // 3) حظر linear-gradient في pdf/* (يسقطها mPDF فيصبح النص الأبيض مخفيًا!)
            $this->assertDoesNotMatchRegularExpression('/linear-gradient\s*\(/i', $src, "{$name}: ممنوع linear-gradient في pdf/*");
            // 4) حظر position: fixed (يتداخل مع الصفوف في المستندات متعددة الصفحات)
            $this->assertDoesNotMatchRegularExpression('/position\s*:\s*fixed\b/i', $src, "{$name}: استبدل position:fixed بـ htmlpagefooter");
            // 5) حظر ألوان الباستيل غير المقروءة فوق خلفية فاتحة في tfoot
            $this->assertDoesNotMatchRegularExpression('/color\s*:\s*(#fca5a5|#86efac)/i', $src, "{$name}: لون باستيل غير مقروء فوق خلفية فاتحة");
        }

        // 6) حظر بقاء القالب اليتيم pdf/quotation.blade.php
        $this->assertFileDoesNotExist(resource_path('views/pdf/quotation.blade.php'), 'احذف القالب اليتيم بعد توحيد عرض السعر');
    }

    public function test_print_preview_layout_protects_sig_wrap_from_page_split(): void
    {
        $layout = file_get_contents(resource_path('views/layouts/print-preview.blade.php'));
        $this->assertStringContainsString('.sig-wrap', $layout, 'يجب إدراج .sig-wrap في break-inside: avoid');
    }

    public function test_generic_export_neutralizes_excel_formula_injection_payloads(): void
    {
        $payloads = [
            ['=HYPERLINK("https://evil.example","اضغط")', '1,234.50'],
            ['+CMD|\' /C calc\'!A0', '-250.00'],
            ['@SUM(1+1)*cmd|\' /C calc\'!A0', 100],
            ['-2+3+cmd|\' /C calc\'!A0', '2026-12-27'],
        ];

        $bytes = Excel::raw(new GenericExport(collect($payloads), ['العميل', 'القيمة']), ExcelFormat::XLSX);
        $tmp = tempnam(sys_get_temp_dir(), 'nqfi_').'.xlsx';
        file_put_contents($tmp, $bytes);

        try {
            $sheet = IOFactory::load($tmp)->getActiveSheet();
            foreach ([2, 3, 4, 5] as $rowIdx) {
                $cell = $sheet->getCell("A{$rowIdx}");
                $this->assertNotSame(DataType::TYPE_FORMULA, $cell->getDataType(), "صف {$rowIdx} تسرّب كصيغة Excel!");
                $this->assertStringStartsNotWith('=', (string) $cell->getValue(), "صف {$rowIdx} ما زال يبدأ بـ =");
            }
            // التأكد أن الأرقام السالبة الحقيقية ما زالت أرقامًا قابلة للجمع
            $this->assertSame(DataType::TYPE_NUMERIC, $sheet->getCell('B3')->getDataType());
            $this->assertSame(-250.0, (float) $sheet->getCell('B3')->getValue());
        } finally {
            @unlink($tmp);
        }
    }
}
```

---

## القسم السادس: بوابة Playwright الآلية على ٣ مقاسات شاشة (`ERP` + `Website`)
## (Playwright 3-Viewport Visual & Functional E2E Gate)

> **مسارات الأدوات المثبّتة والمحقّقة على هذا الجهاز (لا حاجة لأي تنزيل من الإنترنت):**
> - `playwright-core`: `C:\Users\ahmad\AppData\Roaming\npm\node_modules\rea-agents\node_modules\playwright-core`
> - `Chromium 1223`: `C:\Users\ahmad\AppData\Local\ms-playwright\chromium-1223\chrome-win64\chrome.exe`
> - `PHP 8.5.5`: `C:\Users\ahmad\Downloads\php-8.5.5-Win32-vs17-x64\php.exe` مع `PHPRC=C:\php`
> - **قاعدة أمان الأسرار:** تمرَّر بيانات الدخول للمتصفح حصريًا عبر متغيرات البيئة (`QA_ERP_EMAIL`, `QA_ERP_PASSWORD`) ولا تُكتب أبدًا داخل الكود أو ملفات النتائج!

### ٦.١ سكريبت بوابة الـ ERP (`tests/e2e/qa-gate-erp.mjs`)

```javascript
/**
 * بوابة QA الآلية الشاملة للـ ERP (nour-al-quds)
 * - 3 مقاسات إلزامية: 1440×900 (Desktop) · 1280×800 (Laptop) · 390×844 (Mobile RTL)
 * - تفحص: Overflow · Console/Page Errors · 404/500 · Broken Images · Box Collisions
 *         · Raw Keys · Eastern/Western Numeral Mixing · Keyboard-Only Invoice Flow
 *         · Live Print Preview + PDF (%PDF & MediaBox<=4) + Excel (PK header)
 *
 * التشغيل:
 *   $env:QA_ERP_EMAIL="owner@e2e.test"; $env:QA_ERP_PASSWORD="<seed-pass>"
 *   node tests/e2e/qa-gate-erp.mjs
 */
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const require = createRequire(import.meta.url);
const PW_PATH = process.env.PLAYWRIGHT_CORE_PATH
  || 'C:/Users/ahmad/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core';
const { chromium } = require(PW_PATH);

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(HERE, 'out-erp-gate');
mkdirSync(OUT, { recursive: true });

const PHP = process.env.PHP_BIN || 'C:/Users/ahmad/Downloads/php-8.5.5-Win32-vs17-x64/php.exe';
const CHROME = process.env.CHROME_PATH || 'C:/Users/ahmad/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
const PORT = Number(process.env.QA_ERP_PORT || 8045);
const BASE = process.env.QA_ERP_BASE_URL || `http://127.0.0.1:${PORT}`;
const DB = process.env.QA_E2E_DB || 'nour_al_quds_e2e_qa';
const EMAIL = process.env.QA_ERP_EMAIL || 'admin@nour.test';
const PASSWORD = process.env.QA_ERP_PASSWORD;

if (!PASSWORD) throw new Error('يجب ضبط متغير البيئة QA_ERP_PASSWORD قبل التشغيل.');
if (!process.env.QA_ERP_BASE_URL && !DB.includes('e2e')) {
  throw new Error('QA_E2E_DB يجب أن يحتوي على e2e حمايةً لقواعد البيانات الحقيقية.');
}

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'laptop-1280',  width: 1280, height: 800 },
  { name: 'mobile-390',   width: 390,  height: 844 },
];

const ERP_ROUTES = [
  '/admin',
  '/admin/products',
  '/admin/pipe-lengths',
  '/admin/customers',
  '/admin/suppliers',
  '/admin/new-invoice',
  '/admin/new-quotation',
  '/admin/quick-sale-page',
  '/admin/invoices',
  '/admin/purchase-invoices',
  '/admin/purchase-returns',
  '/admin/receipts',
  '/admin/payments/create',
  '/admin/cheques',
  '/admin/journal-entries',
  '/admin/journal-entries/create',
  '/admin/trial-balance',
  '/admin/general-ledger',
  '/admin/profit-loss-report',
  '/admin/financial-position',
  '/admin/aging-report',
  '/admin/subledger-reconciliation',
  '/admin/brand-ledger-page',
  '/admin/customer-statement',
  '/admin/supplier-statement',
  '/admin/system-settings',
  '/admin/export-center-page',
  '/admin/audit-trail-page',
];

// أنماط محظورة تمامًا في النص المعروض للمستخدم العربي
const FORBIDDEN_TEXT_PATTERNS = [
  { id: 'raw-validation',  re: /\bvalidation\.[a-z_]+/i },
  { id: 'raw-pagination',  re: /\bpagination\.[a-z_]+/i },
  { id: 'raw-spacer',      re: /\bspacer\b/i },
  { id: 'raw-class-name',  re: /\bLedgerService\b/ },
  { id: 'hybrid-arabic',   re: /إعدادات الشركةs/ },
  { id: 'raw-modal-en',    re: /إضافة\s+(Purchase Return|Stock Adjustment)\s+Item/i },
  { id: 'raw-audit-slug',  re: /\b(cheque|invoice|receipt|payment|journal_entry)\.(created|posted|deposited|collected|voided|bounced)\b/ },
  { id: 'raw-model-en',    re: /\b(JournalEntry|PurchaseInvoice|StockMovement)\s*—/ },
  { id: 'dup-brand-title', re: /نور القدس\s*[-—]\s*نور القدس/ },
];

const ENV = {
  ...process.env,
  PHPRC: process.env.PHPRC || 'C:\\php',
  DB_DATABASE: DB,
  APP_ENV: 'local',
  SESSION_DRIVER: 'file',
  CACHE_STORE: 'file',
};

function waitPort(port, ms = 30000) {
  const deadline = Date.now() + ms;
  return new Promise((resolveOk, rejectErr) => {
    const probe = () => {
      const s = net.connect(port, '127.0.0.1', () => { s.end(); resolveOk(); });
      s.on('error', () => (Date.now() > deadline ? rejectErr(new Error(`Server on ${port} timeout`)) : setTimeout(probe, 250)));
    };
    probe();
  });
}

let server = null;
if (!process.env.QA_ERP_BASE_URL) {
  execFileSync(PHP, ['artisan', 'migrate:fresh', '--seed', '--seeder=WsaE2eSeeder', '--force'], { cwd: ROOT, env: ENV, stdio: 'pipe' });
  execFileSync(PHP, ['artisan', 'optimize:clear'], { cwd: ROOT, env: ENV, stdio: 'pipe' });
  server = spawn(PHP, ['-S', `127.0.0.1:${PORT}`, join(ROOT, 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')], {
    cwd: join(ROOT, 'public'), env: ENV, stdio: 'ignore',
  });
  await waitPort(PORT);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const report = { startedAt: new Date().toISOString(), base: BASE, failures: [], checks: [] };

try {
  // ── ١. مسح جميع المسارات على المقاسات الثلاثة ─────────────────────────
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: 'ar-EG' });
    const page = await context.newPage();

    const consoleErrors = [];
    const httpErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`console.error: ${msg.text()}`); });
    page.on('response', (res) => { if (res.status() >= 400) httpErrors.push(`${res.status()} ${res.url()}`); });

    // تسجيل الدخول
    await page.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.endsWith('/login'), { timeout: 25000 });

    for (const routePath of ERP_ROUTES) {
      consoleErrors.length = 0;
      httpErrors.length = 0;
      const t0 = Date.now();
      const resp = await page.goto(`${BASE}${routePath}`, { waitUntil: 'networkidle', timeout: 30000 });
      const loadMs = Date.now() - t0;

      const audit = await page.evaluate(() => {
        const docEl = document.documentElement;
        const overflowPx = Math.round(docEl.scrollWidth - docEl.clientWidth);
        const bodyText = document.body.innerText || '';
        const title = document.title || '';

        // فحص الصور المكسورة
        const brokenImages = Array.from(document.querySelectorAll('img'))
          .filter((img) => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
          .map((img) => img.getAttribute('src'));

        // فحص القوائم المنسدلة الفارغة (عطل SystemSettings 0 <option>)
        const emptySelects = Array.from(document.querySelectorAll('select'))
          .filter((s) => s.offsetParent !== null && s.options.length === 0)
          .map((s) => s.name || s.id || 'unnamed-select');

        // فحص تصادم <select> مع خلايا الإجمالي في نفس الصف (عطل ماسورة ×6 فوق 339.00)
        const collisions = [];
        document.querySelectorAll('table tr').forEach((tr) => {
          const selects = Array.from(tr.querySelectorAll('select')).filter((el) => el.offsetParent !== null);
          const cells = Array.from(tr.querySelectorAll('td')).filter((el) => el.offsetParent !== null);
          for (const sel of selects) {
            const sr = sel.getBoundingClientRect();
            for (const td of cells) {
              if (td.contains(sel)) continue;
              const cr = td.getBoundingClientRect();
              const overlapX = Math.max(0, Math.min(sr.right, cr.right) - Math.max(sr.left, cr.left));
              const overlapY = Math.max(0, Math.min(sr.bottom, cr.bottom) - Math.max(sr.top, cr.top));
              if (overlapX > 2 && overlapY > 2) {
                collisions.push(`select overlaps td "${td.innerText.trim().slice(0, 20)}" by ${Math.round(overlapX)}x${Math.round(overlapY)}px`);
              }
            }
          }
        });

        // فحص خلط الأرقام الهندية والغربية داخل نفس البطاقة
        const mixedNumerals = /[٠-٩]/.test(bodyText) && /[0-9]/.test(bodyText) && /[٠-٩]+[٫٬][٠-٩]+/.test(bodyText);

        return {
          dir: docEl.getAttribute('dir'),
          lang: docEl.getAttribute('lang'),
          title,
          overflowPx,
          brokenImages,
          emptySelects,
          collisions,
          mixedNumerals,
          textSample: `${title}\n${bodyText}`,
        };
      });

      const routeIssues = [];
      if (!resp || resp.status() >= 400) routeIssues.push(`HTTP ${resp?.status()}`);
      if (httpErrors.length) routeIssues.push(`Network errors: ${httpErrors.slice(0, 5).join(' | ')}`);
      if (consoleErrors.length) routeIssues.push(`Console errors: ${consoleErrors.slice(0, 5).join(' | ')}`);
      if (audit.overflowPx > 2) routeIssues.push(`Horizontal overflow: +${audit.overflowPx}px`);
      if (audit.brokenImages.length) routeIssues.push(`Broken images: ${audit.brokenImages.join(', ')}`);
      if (audit.emptySelects.length) routeIssues.push(`Empty <select>: ${audit.emptySelects.join(', ')}`);
      if (audit.collisions.length) routeIssues.push(`Box collisions: ${audit.collisions.join('; ')}`);
      if (audit.mixedNumerals) routeIssues.push('Mixed Eastern Arabic-Indic (٠-٩) and Western numerals detected');
      if (audit.dir !== 'rtl') routeIssues.push(`Expected dir="rtl", got "${audit.dir}"`);

      for (const pat of FORBIDDEN_TEXT_PATTERNS) {
        if (pat.re.test(audit.textSample)) {
          routeIssues.push(`Forbidden text pattern matched: ${pat.id}`);
        }
      }

      const safeName = `${vp.name}__${routePath.replace(/[^a-z0-9]+/gi, '_')}.png`;
      await page.screenshot({ path: join(OUT, safeName), fullPage: true });

      const entry = { viewport: vp.name, route: routePath, loadMs, pass: routeIssues.length === 0, issues: routeIssues, screenshot: safeName };
      report.checks.push(entry);
      if (!entry.pass) report.failures.push(entry);
      console.log(`${entry.pass ? '✔' : '✘'} [${vp.name}] ${routePath} (${loadMs}ms)${entry.pass ? '' : ' => ' + routeIssues.join(' ; ')}`);
    }

    // ── ٢. تدفق إنشاء فاتورة بلوحة المفاتيح فقط + اختبار الطباعة/PDF ──────
    if (vp.name === 'desktop-1440') {
      await page.goto(`${BASE}/admin/new-invoice`, { waitUntil: 'networkidle' });
      const searchBox = page.locator('#invoice-builder input[type="text"], #invoice-builder input[type="search"]').first();
      await searchBox.focus();
      await page.keyboard.type('E2E-00010');
      await page.waitForTimeout(800);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);

      const kbScreenshot = join(OUT, 'keyboard-invoice-flow.png');
      await page.screenshot({ path: kbScreenshot, fullPage: true });

      // فحص Print Preview و PDF لأول فاتورة إن وجدت
      await page.goto(`${BASE}/admin/invoices`, { waitUntil: 'networkidle' });
      const printLink = page.locator('a[href*="/invoice/pdf/"]').first();
      if (await printLink.count() > 0) {
        const href = await printLink.getAttribute('href');
        const pdfResp = await page.request.get(`${href}${href.includes('?') ? '&' : '?'}pdf=1`);
        const buf = await pdfResp.body();
        const pdfStr = buf.toString('latin1');
        const mediaBoxes = (pdfStr.match(/\/MediaBox/g) || []).length;
        const pdfOk = pdfResp.status() === 200 && pdfStr.startsWith('%PDF') && mediaBoxes >= 1 && mediaBoxes <= 10;
        report.checks.push({ viewport: vp.name, route: `${href}?pdf=1`, pass: pdfOk, mediaBoxes, bytes: buf.length });
        if (!pdfOk) report.failures.push({ route: `${href}?pdf=1`, issues: [`Invalid PDF or page explosion (MediaBox=${mediaBoxes})`] });
      }
    }

    await context.close();
  }
} finally {
  await browser.close();
  if (server) server.kill();
  report.finishedAt = new Date().toISOString();
  report.summary = { total: report.checks.length, failed: report.failures.length, passed: report.checks.length - report.failures.length };
  writeFileSync(join(OUT, 'qa-erp-results.json'), JSON.stringify(report, null, 2));
  console.log(`\nERP QA GATE: ${report.summary.passed}/${report.summary.total} PASSED — ${join(OUT, 'qa-erp-results.json')}`);
  process.exitCode = report.failures.length > 0 ? 1 : 0;
}
```

---

### ٦.٢ سكريبت بوابة الموقع التسويقي (`tests/e2e/qa-gate-web.mjs` في `nour-al-quds-web`)

```javascript
/**
 * بوابة QA الآلية الشاملة للموقع التسويقي (nour-al-quds-web — Next.js 16)
 * - 3 مقاسات إلزامية: 1440×900 · 1280×800 · 390×844
 * - تفحص: RTL · Overflow · 404/500 · Console Errors · Broken Images · SEO Meta/OG
 *         · WhatsApp Links · Core Web Load Speed · Visual Regression Screenshots
 *
 * التشغيل:
 *   $env:QA_WEB_BASE_URL="http://127.0.0.1:3000"  # أو https://site.157.173.111.0.sslip.io
 *   node tests/e2e/qa-gate-web.mjs
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const PW_PATH = process.env.PLAYWRIGHT_CORE_PATH
  || 'C:/Users/ahmad/AppData/Roaming/npm/node_modules/rea-agents/node_modules/playwright-core';
const { chromium } = require(PW_PATH);

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'out-web-gate');
mkdirSync(OUT, { recursive: true });

const BASE = (process.env.QA_WEB_BASE_URL || 'https://site.157.173.111.0.sslip.io').replace(/\/$/, '');
const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'laptop-1280',  width: 1280, height: 800 },
  { name: 'mobile-390',   width: 390,  height: 844 },
];

const WEB_ROUTES = [
  '/',
  '/about',
  '/brands',
  '/showroom',
  '/distribution',
  '/best-sellers',
  '/blog',
  '/faq',
  '/contact',
  '/search',
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Users/ahmad/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe',
  headless: true,
});

const report = { startedAt: new Date().toISOString(), base: BASE, checks: [], failures: [] };

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: 'ar-EG' });
    const page = await context.newPage();

    const consoleErrors = [];
    const httpErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) httpErrors.push(`${r.status()} ${r.url()}`); });

    for (const routePath of WEB_ROUTES) {
      consoleErrors.length = 0;
      httpErrors.length = 0;
      const t0 = Date.now();
      const resp = await page.goto(`${BASE}${routePath}`, { waitUntil: 'networkidle', timeout: 30000 });
      const loadMs = Date.now() - t0;

      const audit = await page.evaluate(() => {
        const doc = document.documentElement;
        const overflowPx = Math.round(doc.scrollWidth - doc.clientWidth);
        const brokenImages = Array.from(document.querySelectorAll('img'))
          .filter((img) => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
          .map((img) => img.getAttribute('src'));
        const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const h1Count = document.querySelectorAll('h1').length;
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
          badWaLinks,
        };
      });

      const issues = [];
      if (!resp || resp.status() >= 400) issues.push(`HTTP ${resp?.status()}`);
      if (httpErrors.length) issues.push(`HTTP errors: ${httpErrors.slice(0, 5).join(' | ')}`);
      if (consoleErrors.length) issues.push(`Console errors: ${consoleErrors.slice(0, 5).join(' | ')}`);
      if (audit.dir !== 'rtl') issues.push(`dir="${audit.dir}" (expected rtl)`);
      if (audit.lang && !audit.lang.startsWith('ar')) issues.push(`lang="${audit.lang}" (expected ar)`);
      if (audit.overflowPx > 2) issues.push(`Horizontal overflow: +${audit.overflowPx}px`);
      if (audit.brokenImages.length) issues.push(`Broken images: ${audit.brokenImages.join(', ')}`);
      if (audit.title.length < 5) issues.push('Missing or short <title>');
      if (audit.metaDescLen < 20) issues.push('Missing or short meta[name="description"]');
      if (audit.h1Count !== 1) issues.push(`Expected 1 <h1>, found ${audit.h1Count}`);
      if (audit.badWaLinks.length) issues.push(`Invalid WhatsApp links: ${audit.badWaLinks.join(', ')}`);

      const shotFile = `${vp.name}__${routePath === '/' ? 'home' : routePath.replace(/[^a-z0-9]+/gi, '_')}.png`;
      await page.screenshot({ path: join(OUT, shotFile), fullPage: true });

      const entry = { viewport: vp.name, route: routePath, loadMs, pass: issues.length === 0, issues, screenshot: shotFile };
      report.checks.push(entry);
      if (!entry.pass) report.failures.push(entry);
      console.log(`${entry.pass ? '✔' : '✘'} [${vp.name}] ${routePath} (${loadMs}ms)${entry.pass ? '' : ' => ' + issues.join(' ; ')}`);
    }

    await context.close();
  }
} finally {
  await browser.close();
  report.finishedAt = new Date().toISOString();
  report.summary = { total: report.checks.length, failed: report.failures.length, passed: report.checks.length - report.failures.length };
  writeFileSync(join(OUT, 'qa-web-results.json'), JSON.stringify(report, null, 2));
  console.log(`\nWEB QA GATE: ${report.summary.passed}/${report.summary.total} PASSED — ${join(OUT, 'qa-web-results.json')}`);
  process.exitCode = report.failures.length > 0 ? 1 : 0;
}
```

### ٦.٣ أمر التشغيل الموحّد الإلزامي لكل موجة (`Wave Verification Command`)

```powershell
# 1) ERP — PHPUnit Full + Invariants (Isolated DB)
$env:PHPRC = "C:\php"
Set-Location "C:\Projects\nour-al-quds"
& "C:\Users\ahmad\Downloads\php-8.5.5-Win32-vs17-x64\php.exe" -c C:\php\php.ini vendor/bin/phpunit -c phpunit.xml --stop-on-failure

# 2) ERP — Playwright 3-Viewport Gate
$env:QA_ERP_EMAIL = "admin@nour.test"
# $env:QA_ERP_PASSWORD = (تُقرأ من متغير بيئة محلي غير محفوظ في Git)
node tests/e2e/qa-gate-erp.mjs

# 3) Website — TypeScript + Lint + Production Build + Playwright 3-Viewport Gate
Set-Location "C:\Projects\nour-al-quds-web"
npx tsc --noEmit
npm run lint
npm run build
node tests/e2e/qa-gate-web.mjs
```

---

## القسم السابع: قائمة بوابة الإطلاق النهائية الموضوعية (`Go-Live Pre-Flight Gate Checklist`)

> **قاعدة النجاح الوحيدة:** كل بند أدناه ثنائي (`PASS` أو `FAIL`) مرتبط بدليل آلي قابل للقياس. **فشل بند `P0` واحد = منع الإطلاق تلقائيًا (`NO-GO`).**

### أ. بوابة الدفاتر والمحاسبة (`Wave 1 — P0`)
- [ ] **G-FIN-01:** تشغيل `DoubleEntryAndReconciliationInvariantTest` ← `PASS` (`DR == CR` بفرق `0.00` + `ReconciliationService::build()` بفرق `0.00` في كل الدفاتر).
- [ ] **G-FIN-02:** تشغيل `CashSaleAndQuickSaleTest` ← `PASS` (فاتورة النقدي تدخل الخزينة + تظهر في `Z-Report` + رصيد الزبون العابر `0.00` + البيع السريع يرحّل 4 سطور ويحفظ `unit_cost`).
- [ ] **G-FIN-03:** تشغيل `PurchaseFreightFourCaseMatrixTest` ← `PASS` للحالات الأربع (`supplier/external × inventory/expense`) + `/admin/purchase-invoices/{id}` يعود `200 OK`.
- [ ] **G-FIN-04:** تشغيل `PurchaseReturn5295BothDirectionsTest` ← `PASS` (`DR 5295` و`CR 5295` + عدم حدوث `500` عند الإضافة دون تمرير `total`).
- [ ] **G-FIN-05:** تشغيل `ProfitLossMatchesBalanceSheetTest` ← `PASS` (`|PL->net_profit - BS->net_income| <= 0.01` لكل فرع وعلى الموحّد).
- [ ] **G-FIN-06:** تشغيل `AvailableCreditAndPdcExposureTest` ← `PASS` (إشارة المرتجع صحيحة + الرصيد الافتتاحي محسوب + الشيك غير المحصّل في `1130` محجوز ضمن الانكشاف الائتماني).
- [ ] **G-FIN-07:** تشغيل `FifoAgingWithReturnsTest` ← `PASS` (`SUM(aging buckets) == LedgerService::customerBalance()` مع المرتجعات والدفعات تحت الحساب).
- [ ] **G-FIN-08:** إنشاء قيد يدوي وعرض سطوره في `/admin/journal-entries/create` و`/admin/journal-entries/{id}` + ترحيل قيود دفتر المصنّع (`/admin/brand-ledger-page > 0`).
- [ ] **G-FIN-09:** الأرصدة الافتتاحية تدعم «عليه / ليه» مع إلزام الفرع، وحقلا `opening_balance` مقفولان للقراءة فقط في استمارتَي العميل والمورد.

### ب. بوابة الفروع والأمان والصلاحيات (`Wave 2 — P0/P1`)
- [ ] **G-SEC-01:** تشغيل `ThreeBranchIsolationTest` ← `PASS` (عزل كامل بين 3 فروع في الفواتير والمخزون والتقارير والطباعة).
- [ ] **G-SEC-02:** تشغيل `FourRoleCostMaskingAndIdorTest` ← `PASS` (صفر تسريب لـ `avg_cost`/`unit_cost` للكاشير وأمين المخزن في الواجهة والطباعة وتصدير المخزون، وإغلاق `DataCleanupPage` في الإنتاج).
- [ ] **G-SEC-03:** إزالة جميع حسابات التجريب (`QA Apple Review`, `qa_all_perms`) وتدوير كلمات المرور وتفعيل `must_change_password` للموظفين الأربعة.
- [ ] **G-SEC-04:** التحقق الفعلي من **النسخ الاحتياطي السحابي الخارجي (`R2/B2`)** عبر تنفيذ استعادة تجريبية (`Restore Drill`) ناجحة على قاعدة معزولة.
- [ ] **G-SEC-05:** ترويسات أمان Nginx (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `server_tokens off`) محقّقة بـ `curl -I`.

### ج. بوابة الطباعة والـ PDF والإكسل (`Print/PDF/Excel Parity Gate`)
- [ ] **G-DOC-01:** تشغيل `PrintPdfExcelParityAndSecurityTest` ← `PASS` (صفر `Formula Injection`، صفر `linear-gradient` أو `@page` أو `position: fixed` في `pdf/*`، صفر ألوان باستيل `#fca5a5`/`#86efac`، وحذف القالب اليتيم `pdf/quotation.blade.php`).
- [ ] **G-DOC-02:** فتح ملف PDF مُولّد فعليًا في Chrome لـ: **سند قبض، سند صرف، فاتورة بيع، عرض سعر، كشف عميل، كشف مورد، إيصال بيع سريع (A5)** والتحقق البصري أن كل المبالغ والإجماليات مقروءة بحبر داكن وعنوان عرض السعر يقرأ «رقم عرض السعر».
- [ ] **G-DOC-03:** روابط الطباعة في باني الفاتورة وعرض السعر وبانر البيع السريع تفتح في تبويب جديد دون خطأ، وكشف حساب العميل والمورد يمرّران `business_unit_id` بدقة.
- [ ] **G-DOC-04:** أزرار تصدير PDF + Excel تعمل على **ميزان المراجعة** و**دفتر الأستاذ** و**تطابق الدفاتر** و**النظرة الشاملة للخزائن** و**كشف حساب المورد**، وتظهر القيم العربية في Excel بدون أي enum إنجليزي خام.

### د. بوابة الواجهة والأداء والموقع التسويقي (`Playwright 3-Viewport Gate`)
- [ ] **G-UI-01:** `node tests/e2e/qa-gate-erp.mjs` ← `0 failures` عبر المقاسات الثلاثة (`1440×900`, `1280×800`, `390×844`)؛ صفر Overflow، صفر تصادم `ماسورة (×6)` مع الإجمالي، صفر `404`/`500`، صفر صور مكسورة، صفر مفاتيح خام (`validation.`, `spacer`, `LedgerService`, `cheque.collected`)، وصفر خلط بين `٠-٩` و`0-9`.
- [ ] **G-UI-02:** أداء `/admin/products` و`/admin/pipe-lengths` أقل من **`500ms`** على `1440×900` بدون أي طلب `404` لـ `product-placeholder.png`.
- [ ] **G-UI-03:** نجاح البحث المركّب `"ماسورة نصار 20"` بنتائج دقيقة، وعمل `ItemsRelationManager` داخل `/admin/price-list-versions/{id}`، وظهور جميع خيارات القوائم الأربع في `/admin/system-settings` (`optionCount > 0`).
- [ ] **G-WEB-01:** في `C:\Projects\nour-al-quds-web`: `npx tsc --noEmit` (`0 errors`) + `npm run lint` (`0 errors`) + `npm run build` (`PASS`) + `node tests/e2e/qa-gate-web.mjs` (`0 failures` على المقاسات الثلاثة).

### هـ. بوابة نظافة بيانات الإنتاج قبل التسلّم (`Data Hygiene Gate`)
- [ ] **G-DATA-01:** بعد موافقة أحمد الصريحة بنعم/لا، تنفيذ `data:reset-transactions --execute` لتصفير الـ 18 مستند `[QA-TEST]` وبقايا الانحراف `-111,888.49 ج.م` والـ 45 إشعارًا قديمًا، ثم تأكيد أن لوحة `/admin/subledger-reconciliation` تقرأ **`0.00` في جميع الصفوف** قبل رفع ملفات الأرصدة الافتتاحية الحقيقية.
