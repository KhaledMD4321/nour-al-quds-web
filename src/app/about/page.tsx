import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Warehouse, Store, Truck, Handshake, ArrowLeft } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WaIcon } from "@/components/WaIcon";
import { buildWaLink } from "@/lib/site";
import { getSiteConfig } from "@/lib/cms";
import { sanitizePhoneHref } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "عن نور القدس",
  description:
    "نور القدس للأدوات الصحية وأنظمة المياه — الوكيل الحصري لنصار جروب في بني سويف منذ 2011. توزيع هندسي للتجار والمشاريع ومعرض للتأسيس والتشطيب، وشحن لكل محافظات مصر.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const site = await getSiteConfig();
  const waHref = buildWaLink(site.whatsapp, site.waDefaultMessage);
  const telHref = sanitizePhoneHref(site.phone);

  return (
    <main id="main" className="flex-1">
      <div className="wrap">
        <Breadcrumb items={[{ label: "الرئيسية", href: "/" }, { label: "عن نور القدس" }]} />

        <div className="catintro">
          <h1>عن نور القدس</h1>
          <p>
            من {site.location} لكل محافظات مصر — الوكيل الحصري لنصار جروب وموزّع معتمد لـ
            EGIC وديما ثيرم منذ <bdi className="num" dir="ltr">2011</bdi>.
          </p>
        </div>

        <div className="editorial-layout" style={{ paddingBottom: 64 }}>
          <article className="editorial-main">
            <section>
              <h2>من نحن؟</h2>
              <p>
                نور القدس شركة متخصصة في تجارة وتوزيع أنظمة المياه والصرف والأدوات الصحية،
                بدأت من الواسطى ببني سويف عام <bdi className="num" dir="ltr">2011</bdi>. نقدّم
                اليوم <b className="num">14</b> منظومة هندسية متكاملة للتأسيس والتشطيب تخدم
                التجار والمقاولين والمهندسين وأصحاب البيوت، مع شحن لكل محافظات مصر.
              </p>
              <p>
                إحنا <b>الوكيل الحصري لنصار جروب في بني سويف</b>، وموزّع معتمد لمنتجات{" "}
                <b>إيجيك (EGIC)</b> (بانينجر، سمارت هوم، كيسيل، خلاطات الدفن وأغطية خزانات
                الدفن) و<b>ديما ثيرم</b> — سلسلة توريد نظيفة من المصنّع مباشرة بفواتير رسمية
                وضمان المصنّع.
              </p>
            </section>

            <section>
              <h2>وحدتان تحت اسم واحد</h2>
              <div className="about__units">
                <div className="about__unit">
                  <span className="benefit__ic"><Warehouse aria-hidden="true" /></span>
                  <div>
                    <b>نور القدس للتوزيع</b>
                    <p>
                      جملة للتجار والمقاولين والمشاريع: مراجعة مقايسات، تسعير تنافسي للكميات،
                      وجدولة توريد لمواقع التنفيذ.
                    </p>
                    <Link className="mfr__all" href="/distribution">
                      تفاصيل خدمة التوزيع <ArrowLeft aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="about__unit">
                  <span className="benefit__ic"><Store aria-hidden="true" /></span>
                  <div>
                    <b>معرض نور القدس</b>
                    <p>
                      لأصحاب البيوت في مرحلتي التأسيس والتشطيب: استشارة هندسية أمينة، وخلاطات
                      وأغطية دفن معمارية بأربع تشطيبات.
                    </p>
                    <Link className="mfr__all" href="/showroom">
                      تفاصيل خدمة المعرض <ArrowLeft aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2>مرتكزات الثقة مع عملائنا</h2>
              <ul className="about__points">
                <li>
                  <BadgeCheck aria-hidden="true" />
                  <span><b>وكالة حصرية ومعتمدة</b> — توريد مباشر من المصنّعين وضمان أصلي على كل منظومة.</span>
                </li>
                <li>
                  <Truck aria-hidden="true" />
                  <span><b>{site.shipping}</b> — من مقرّنا في {site.location} لباب محلك أو موقعك.</span>
                </li>
                <li>
                  <Handshake aria-hidden="true" />
                  <span><b>خبرة منذ <bdi className="num" dir="ltr">2011</bdi></b> — ننصحك بالمنظومة الأنسب فنياً ومالياً لمشروعك.</span>
                </li>
              </ul>
            </section>

            <div className="post__cta">
              <div>
                <b>استعرض الأنظمة الهندسية الآن</b>
                <span>حدد المنظومة والأقطار المطلوبة أو أرسل كشف الكميات مباشرةً عبر واتساب.</span>
              </div>
              <div className="post__ctabtns">
                <Link className="btn btn--gold" href="/systems">
                  دليل الأنظمة (<span className="num">14</span>) <ArrowLeft aria-hidden="true" />
                </Link>
                <a className="btn btn--wa" href={waHref} target="_blank" rel="noopener noreferrer">
                  <WaIcon /> واتساب
                </a>
              </div>
            </div>
          </article>

          <aside className="editorial-aside">
            <h3>ملخص سريع</h3>
            <dl className="editorial-facts">
              <div>
                <dt>تأسست</dt>
                <dd><bdi className="num" dir="ltr">2011</bdi></dd>
              </div>
              <div>
                <dt>المقر الرئيسي</dt>
                <dd>{site.location}</dd>
              </div>
              <div>
                <dt>الوكالة الحصرية</dt>
                <dd>نصار جروب — وكيل حصري</dd>
              </div>
              <div>
                <dt>الأنظمة المعتمدة</dt>
                <dd><span className="num">14</span> نظاماً (12 تأسيس + 2 تشطيب)</dd>
              </div>
              <div>
                <dt>الهاتف</dt>
                <dd>
                  <a href={`tel:${telHref}`}>
                    <bdi className="num" dir="ltr">{site.phoneDisplay}</bdi>
                  </a>
                </dd>
              </div>
            </dl>
            <a className="btn btn--wa btn--full btn--sm" href={waHref} target="_blank" rel="noopener noreferrer">
              <WaIcon /> تواصل مع المبيعات
            </a>
          </aside>
        </div>
      </div>
    </main>
  );
}
