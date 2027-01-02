import type { Metadata } from "next";
import Link from "next/link";
import {
  Store,
  ShieldCheck,
  HeartHandshake,
  Wallet,
  Home,
  MessageCircleMore,
  ArrowLeft,
} from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WaIcon } from "@/components/WaIcon";
import { SystemCard } from "@/components/SystemCard";
import { getSystemsByStage } from "@/data/systems";
import { buildWaLink } from "@/lib/site";
import { getSiteConfig } from "@/lib/cms";
import { safeJsonLd } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "المعرض — أنظمة التأسيس والتشطيب المعماري للبيوت",
  description:
    "معرض نور القدس في الواسطى بني سويف: أنظمة تأسيس أصلية وخلاطات الدفن وأغطية خزانات الدفن المعمارية من إيجيك EGIC بسعر قريب من الجملة.",
  alternates: { canonical: "/showroom" },
};

export default async function ShowroomPage() {
  const site = await getSiteConfig();
  const finishingSystems = getSystemsByStage("تشطيب");
  const waLink = (m?: string) => buildWaLink(site.whatsapp, m ?? site.waDefaultMessage);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "معرض الأدوات الصحية وأنظمة المياه والتشطيب المعماري",
    provider: { "@type": "Organization", name: site.fullName },
    areaServed: "EG",
    audience: { "@type": "Audience", audienceType: "الأفراد وأصحاب المنازل" },
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="wrap">
        <Breadcrumb items={[{ label: "الرئيسية", href: "/" }, { label: "المعرض" }]} />

        <div className="catintro">
          <h1>معرض نور القدس — التأسيس والتشطيب بثقة</h1>
          <p>
            بيتك يُؤسَّس ويُشطَّب مرة واحدة؛ نوفر لك أنظمة أصلية من المصنّعين مباشرة مع
            استشارة فنية صادقة وأسعار قريبة من الجملة في فرعنا بـ {site.location}.
          </p>
        </div>

        {/* Highlighted EGIC Finishing Systems directly inside Showroom */}
        <section style={{ marginBottom: 42 }}>
          <div className="sechead" style={{ marginBottom: 20 }}>
            <div>
              <h2>أنظمة التشطيب المعماري المتاحة الآن</h2>
            </div>
            <p>
              خلاطات الدفن وأغطية خزانات الدفن بتشطيبات كروم وأسود مطفي وشامبين ونحاسي.
            </p>
          </div>
          <div className="sysgrid sysgrid--home">
            {finishingSystems.map((sys) => (
              <SystemCard key={sys.slug} system={sys} />
            ))}
          </div>
        </section>

        <div className="editorial-layout" style={{ paddingBottom: 64 }}>
          <article className="editorial-main">
            <section>
              <h2>الخدمة بالتفصيل</h2>
              <p>
                المعرض هو واجهة نور القدس للأفراد وأصحاب البيوت في {site.location}. سواء كنت
                تؤسس شقة جديدة أو تشطّب حماماً ومطبخاً عصرياً، نجمع لك مرحلة التأسيس الكاملة
                (نصار جروب، EGIC، ديما ثيرم) مع منظومات التشطيب الحديثة من EGIC، ونساعدك على
                مراجعة قائمة الفني بنداً بنداً.
              </p>
            </section>

            <section>
              <h2>لماذا يثق بنا أصحاب البيوت؟</h2>
              <ul className="about__points">
                <li>
                  <ShieldCheck aria-hidden="true" />
                  <span>
                    <b>أصلي مضمون ضد التقليد</b> — توريد مباشر من المصنّع لأن خامات السباكة
                    تُدفن داخل الحوائط ولا مجال فيها للمخاطرة.
                  </span>
                </li>
                <li>
                  <HeartHandshake aria-hidden="true" />
                  <span>
                    <b>استشارة أمينة حسب ميزانيتك</b> — نرشّح لك المنظومة الأنسب لاستخدامك
                    الفعلي وليس الأغلى على الرف.
                  </span>
                </li>
                <li>
                  <Wallet aria-hidden="true" />
                  <span>
                    <b>تسعير قريب من الجملة</b> — لأننا موزّعون معتمدون في الأساس، يستفيد الفرد
                    من نفس قوة الشراء.
                  </span>
                </li>
                <li>
                  <Home aria-hidden="true" />
                  <span>
                    <b>تأسيس وتشطيب الشقة من مكان واحد</b> — توافق تام بين المواسير والوصلات
                    والأوشاش دون تشتيت بين عدة محلات.
                  </span>
                </li>
                <li>
                  <MessageCircleMore aria-hidden="true" />
                  <span>
                    <b>دعم مستمر بعد الشراء</b> — نفس رقم الواتساب يرد عليك للتكملة أو استفسار
                    التركيب.
                  </span>
                </li>
                <li>
                  <Store aria-hidden="true" />
                  <span>
                    <b>فرع ومعرض فعلي للمعاينة</b> — {site.location} · {site.hours}.
                  </span>
                </li>
              </ul>
            </section>

            <div className="post__cta">
              <div>
                <b>ابدأ تجهيز بيتك الآن</b>
                <span>استشارة اختيار الأنظمة مجانية — على واتساب أو بزيارة المعرض.</span>
              </div>
              <div className="post__ctabtns">
                <a
                  className="btn btn--wa"
                  href={waLink("السلام عليكم، بجهّز بيتي وحابب أستشيركم في أنظمة التأسيس والتشطيب.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WaIcon /> استشارة مجانية
                </a>
                <Link className="btn btn--outline" href="/contact">
                  <Store aria-hidden="true" /> عنوان المعرض
                </Link>
              </div>
            </div>
          </article>

          <aside className="editorial-aside">
            <h3>زيارة المعرض</h3>
            <dl className="editorial-facts">
              <div>
                <dt>الموقع</dt>
                <dd>{site.location}</dd>
              </div>
              <div>
                <dt>المواعيد</dt>
                <dd>{site.hours}</dd>
              </div>
              <div>
                <dt>التشطيبات</dt>
                <dd>كروم · أسود مطفي · شامبين · نحاسي</dd>
              </div>
            </dl>
            <Link className="btn btn--ghost btn--full" href="/distribution">
              تاجر أو مقاول؟ شوف التوزيع <ArrowLeft aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
