import type { Metadata } from "next";
import Link from "next/link";
import {
  Warehouse,
  Truck,
  ShieldCheck,
  ClipboardCheck,
  PackageSearch,
  Handshake,
  FileText,
  ArrowLeft,
  TrendingUp,
  Lightbulb,
  LifeBuoy,
} from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WaIcon } from "@/components/WaIcon";
import { buildWaLink } from "@/lib/site";
import { getSiteConfig } from "@/lib/cms";
import { safeJsonLd } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "التوزيع والجملة — للتجار والمقاولين والمهندسين",
  description:
    "خدمة توزيع أنظمة المياه والصرف بالجملة من نور القدس: الوكيل الحصري لنصار جروب ببني سويف وموزّع معتمد لـ EGIC وديما ثيرم، مراجعة مقايسات، وشحن لكل محافظات مصر.",
  alternates: { canonical: "/distribution" },
};

export default async function DistributionPage() {
  const site = await getSiteConfig();
  const waLink = (m?: string) => buildWaLink(site.whatsapp, m ?? site.waDefaultMessage);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "توزيع أنظمة المياه والصرف والأدوات الصحية بالجملة",
    provider: { "@type": "Organization", name: site.fullName },
    areaServed: "EG",
    audience: { "@type": "Audience", audienceType: "تجار ومقاولون وفنيون" },
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="wrap">
        <Breadcrumb
          items={[{ label: "الرئيسية", href: "/" }, { label: "التوزيع والجملة" }]}
        />

        <div className="catintro">
          <h1>نور القدس للتوزيع — شريك التوريد للمشاريع والتجار</h1>
          <p>
            نخدم التجار والمقاولين والمهندسين من {site.location} لكل محافظات مصر منذ{" "}
            <bdi className="num" dir="ltr">2011</bdi> — عبر <b className="num">14</b> منظومة
            هندسية معتمدة وسلسلة توريد مباشرة من المصانع.
          </p>
        </div>

        <div className="editorial-layout" style={{ paddingBottom: 64 }}>
          <article className="editorial-main">
            <section>
              <h2>الخدمة بالتفصيل</h2>
              <p>
                وحدة التوزيع هي القلب التجاري لنور القدس: تغطي منظومات التغذية والصرف الكاملة
                — 5 أنظمة من <b>نصار جروب (وكيل حصري)</b>، 7 أنظمة من <b>إيجيك EGIC</b>{" "}
                (بانينجر، سمارت هوم، كيسيل، طلمبات الرفع، الغراء والعزل، والتشطيب)، ونظامين
                من <b>ديما ثيرم</b> — بكامل المقاسات والملحقات.
              </p>
              <p>
                نجهّز طلبات الجملة والمقاولات بنظام واضح: استلام مباشر بتحميل سريع من مخزن
                الواسطى، أو شحن مجدول لمحلك أو موقعك في أي محافظة على دفعات حسب مراحل التنفيذ.
              </p>
            </section>

            <section>
              <h2>شراكة نمو طويلة الأمد</h2>
              <div className="about__units about__units--3">
                <div className="about__unit">
                  <span className="benefit__ic"><TrendingUp aria-hidden="true" /></span>
                  <div>
                    <b>حد ائتمان يكبر مع علاقتنا</b>
                    <p>
                      مع ثبات التعامل وحجم الطلبيات، نرتّب تسهيلات ائتمانية مرنة تدعم التدفق
                      النقدي لنشاطك ومشاريعك.
                    </p>
                  </div>
                </div>
                <div className="about__unit">
                  <span className="benefit__ic"><Lightbulb aria-hidden="true" /></span>
                  <div>
                    <b>نصيحة تجارية أمينة</b>
                    <p>
                      نشاركك الأصناف الأسرع دوراناً لتشتري صح وتقلّب مخزونك بسرعة دون تكديس.
                    </p>
                  </div>
                </div>
                <div className="about__unit">
                  <span className="benefit__ic"><LifeBuoy aria-hidden="true" /></span>
                  <div>
                    <b>معاك وقت الأزمات</b>
                    <p>
                      نفد بند مفاجئ في الموقع؟ نوفر البديل الفني المتوافق بنفس الجودة فوراً
                      حتى لا يتعطل التنفيذ.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2>ما يميّز سلسلة التوريد لدينا</h2>
              <ul className="about__points">
                <li>
                  <ShieldCheck aria-hidden="true" />
                  <span>
                    <b>سلسلة توريد نظيفة بدون وسطاء</b> — وكيل حصري لنصار جروب ببني سويف وموزّع
                    معتمد لـ EGIC وديما ثيرم بفواتير رسمية وضمان المصنّع.
                  </span>
                </li>
                <li>
                  <Warehouse aria-hidden="true" />
                  <span>
                    <b>تأكيد فوري للكميات الكبيرة</b> — نؤكّد الكمية الجاهزة فعلياً وموعد
                    التسليم لحظة إرسال المقايسة عبر واتساب لضمان مصداقية المواعيد في كل طلبية.
                  </span>
                </li>
                <li>
                  <ClipboardCheck aria-hidden="true" />
                  <span>
                    <b>مراجعة مقايسات مجانية</b> — نراجع الكشف بنداً بنداً لاستكمال الوصلات
                    الدقيقة التي قد تُنسى وتقليل الهالك والتوقف.
                  </span>
                </li>
                <li>
                  <PackageSearch aria-hidden="true" />
                  <span>
                    <b>حقيبة مقايسات إلكترونية (RFQ)</b> — اختر المنظومة والأقطار مباشرةً من
                    دليل الأنظمة وأرسل قائمة مرتّبة بضغطة واحدة.
                  </span>
                </li>
                <li>
                  <Handshake aria-hidden="true" />
                  <span>
                    <b>كلمة والتزام في السعر والمواصفة</b> — السعر المؤكد يُحترم لمدته المتفق
                    عليها، ولا يتم استبدال أي بند بخامة أقل جودة.
                  </span>
                </li>
                <li>
                  <Truck aria-hidden="true" />
                  <span>
                    <b>{site.shipping}</b> — تغليف وتحميل آمن مع تأكيد تكلفة وموعد الشحن قبل
                    التنفيذ.
                  </span>
                </li>
              </ul>
            </section>

            <div className="post__cta">
              <div>
                <b>أرسل مقايسة مشروعك الآن</b>
                <span>نرد عليك بتسعيرة اليوم وتأكيد الكميات المتاحة وخيارات الشحن لكل محافظة.</span>
              </div>
              <div className="post__ctabtns">
                <a
                  className="btn btn--wa"
                  href={waLink("السلام عليكم، معايا مقايسة/طلب جملة وحابب أعرف الأسعار والتوافر.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WaIcon /> ابعت مقايستك
                </a>
                <Link className="btn btn--outline" href="/systems">
                  <FileText aria-hidden="true" /> دليل الأنظمة
                </Link>
              </div>
            </div>
          </article>

          <aside className="editorial-aside">
            <h3>تجهيز طلب جملة</h3>
            <p className="editorial-asidenote">
              خطوتان فقط للحصول على تسعيرة مشاريع دقيقة ومؤكدة للكميات.
            </p>
            <ol className="contact__steps" style={{ marginBottom: 16 }}>
              <li>افتح دليل الأنظمة وحدد الأقطار المطلوبة.</li>
              <li>أرسل حقيبة المقايسات أو صورة الكشف عبر واتساب.</li>
            </ol>
            <Link className="btn btn--gold btn--full btn--sm" href="/systems" style={{ marginBottom: 10 }}>
              استعرض الـ<span className="num">14</span> نظاماً <ArrowLeft aria-hidden="true" />
            </Link>
            <Link className="btn btn--ghost btn--full" href="/showroom">
              تجهيز منزل؟ شوف المعرض <ArrowLeft aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
