import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  LayoutGrid,
  Truck,
  ArrowLeft,
  Warehouse,
  ShieldCheck,
  Handshake,
  FileText,
  Store,
  Layers,
} from "lucide-react";
import { SYSTEMS, getFeaturedSystems, getSystemsByStage } from "@/data/systems";
import { BRANDS_ORDERED, brandCanonicalHref } from "@/lib/brands";
import { getHomeFaqs, getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { safeJsonLd } from "@/lib/sanitize";
import { SystemCard } from "@/components/SystemCard";
import { SectionHead } from "@/components/SectionHead";
import { WaIcon } from "@/components/WaIcon";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  return {
    title: `${cfg.fullName} — الوكيل الحصري لنصار جروب ببني سويف`,
    description: cfg.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [homeFaqs, site] = await Promise.all([getHomeFaqs(), getSiteConfig()]);
  const waLink = (message?: string) =>
    buildWaLink(site.whatsapp, message ?? site.waDefaultMessage);
  const featured = getFeaturedSystems();
  const roughInCount = getSystemsByStage("تأسيس").length;
  const finishingSystems = getSystemsByStage("تشطيب");
  const baseUrl = site.url.replace(/\/$/, "");

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: site.fullName,
        url: `${baseUrl}/`,
        logo: `${baseUrl}/brand/lockup_horizontal.png`,
        description: site.description,
        foundingDate: "2011",
        areaServed: "EG",
        telephone: site.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "الواسطى",
          addressRegion: "بني سويف",
          addressCountry: "EG",
        },
      },
      {
        "@type": "WebSite",
        name: site.name,
        url: `${baseUrl}/`,
        inLanguage: "ar",
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/systems?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(homeJsonLd) }}
      />

      {/* HERO */}
      <section className="hero">
        <div className="wrap hero__in">
          <div>
            <span className="hero__eyebrow">
              <BadgeCheck aria-hidden="true" /> نصار جروب — وكيل حصري في بني سويف · منذ{" "}
              <bdi className="num" dir="ltr">2011</bdi>
            </span>
            <h1>
              أنظمة هندسية معتمدة، <em>وتوريد مشاريع تعتمد عليه</em>
            </h1>
            <p className="hero__sub">
              الوكيل الحصري لنصار جروب ببني سويف وموزّع معتمد لـ EGIC وديما ثيرم. استعرض{" "}
              <b className="num">14</b> منظومة متكاملة للتأسيس والتشطيب بمصفوفات المقاسات
              الهندسية، وجهّز مقايستك لإرسالها مباشرة عبر واتساب.
            </p>
            <div className="hero__cta">
              <Link className="btn btn--gold btn--lg" href="/systems">
                <LayoutGrid aria-hidden="true" /> استعرض الأنظمة الهندسية
              </Link>
              <a
                className="btn btn--wa btn--lg"
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WaIcon /> طلب تسعيرة ومقايسة
              </a>
            </div>
            <div className="hero__stats">
              <div>
                <div className="v num">
                  <bdi dir="ltr">2011</bdi>
                </div>
                <div className="l">خبرة وتوريد منذ</div>
              </div>
              <div className="x" />
              <div>
                <div className="v num">
                  <bdi dir="ltr">{SYSTEMS.length}</bdi>
                </div>
                <div className="l">نظاماً هندسياً متكاملاً</div>
              </div>
              <div className="x" />
              <div>
                <div className="v">كل مصر</div>
                <div className="l">شحن وتوريد للمحافظات</div>
              </div>
            </div>
          </div>

          <div className="hero__art">
            <div className="hero__card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/symbol_white.png" alt="" />
              <div className="hero__tag">
                <Truck aria-hidden="true" />
                <div>
                  <b>توريد سريع للمشاريع والكميات</b>
                  <span>شحن لكل محافظات مصر من مخزن الواسطى</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS STRIP */}
      <section className="wrap benefits">
        <div className="benefit">
          <span className="benefit__ic">
            <BadgeCheck aria-hidden="true" />
          </span>
          <div>
            <b>نصار جروب — وكيل حصري</b>
            <span>توريد مباشر من المصنع ببني سويف</span>
          </div>
        </div>
        <div className="benefit">
          <span className="benefit__ic">
            <Truck aria-hidden="true" />
          </span>
          <div>
            <b>شحن لكل محافظات مصر</b>
            <span>جدولة توريد للطلبات والكميات</span>
          </div>
        </div>
        <div className="benefit">
          <span className="benefit__ic">
            <ShieldCheck aria-hidden="true" />
          </span>
          <div>
            <b>منتجات أصلية بضمان المصنّع</b>
            <span>فواتير رسمية وسلسلة توريد موثوقة</span>
          </div>
        </div>
        <div className="benefit">
          <span className="benefit__ic">
            <WaIcon />
          </span>
          <div>
            <b>تسعير مقايسات فوري</b>
            <span>إرسال قائمة الأقطار عبر واتساب</span>
          </div>
        </div>
      </section>

      {/* AUDIENCE SPLIT */}
      <section id="audience" className="sec wrap">
        <SectionHead
          title="وحدتان تحت اسم واحد"
          note="قوة توزيع هندسي للتجار والمقاولين والمشاريع، ومعرض متخصص يساعدك في التأسيس والتشطيب."
        />
        <div className="aud">
          <div className="aud__card aud--dist">
            <div className="pat" />
            <div className="rel">
              <span className="aud__lab">للتجار والمقاولين والمهندسين</span>
              <h3>نور القدس للتوزيع</h3>
              <p>
                أنظمة أصلية من المصنّعين مباشرة، مراجعة مقايسات هندسية، وتسعير جملة وتوريد
                مجدول للمشاريع في جميع محافظات مصر.
              </p>
              <div className="aud__btns">
                <Link className="btn btn--gold" href="/distribution">
                  خدمات التوزيع والمقاولات
                </Link>
                <a
                  className="btn btn--lighton"
                  href={waLink("السلام عليكم، أريد التواصل مع قسم التوزيع لمقايسة/طلب جملة.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  تواصل مع قسم التوزيع
                </a>
              </div>
            </div>
          </div>
          <div className="aud__card aud--show">
            <div className="pat" />
            <div className="rel">
              <span className="aud__lab">لتأسيس وتشطيب المنازل</span>
              <h3>معرض نور القدس</h3>
              <p>
                تأسيس متكامل من نصار وEGIC وديما ثيرم مع أنظمة التشطيب المعمارية: خلاطات الدفن
                وأغطية خزانات الدفن بأربع تشطيبات عصرية.
              </p>
              <div className="aud__btns">
                <Link className="btn btn--gold" href="/showroom">
                  استكشف خدمات المعرض
                </Link>
                <Link className="btn btn--lighton" href="/systems?stage=تشطيب">
                  أنظمة التشطيب المتاحة
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO COMPLETED STAGES — ZERO "قريباً" dead-end */}
      <section className="sec wrap" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <div className="qsplit">
          <Link className="qcard qcard--tasees" href="/systems?stage=تأسيس">
            <span className="qcard__badge">
              <Layers aria-hidden="true" /> <span className="num">{roughInCount}</span> منظومة متكاملة
            </span>
            <span className="qcard__q">مرحلة التأسيس</span>
            <span className="qcard__a">
              مواسير تغذية PPR، صرف أبيض 110 و114، صرف بجوان وPPH، مواسير ضغط BS وجدول 40/80،
              طلمبات رفع، غراء وعزل مائي من نصار وEGIC وديما ثيرم.
            </span>
            <span className="qcard__go">
              تصفّح أنظمة التأسيس <ArrowLeft aria-hidden="true" />
            </span>
          </Link>
          <Link className="qcard qcard--tashteeb" href="/systems?stage=تشطيب">
            <span className="qcard__badge qcard__badge--gold">
              <Store aria-hidden="true" /> <span className="num">{finishingSystems.length}</span> أنظمة متاحة الآن
            </span>
            <span className="qcard__q">مرحلة التشطيب المعماري</span>
            <span className="qcard__a">
              خلاطات الدفن وأطقم التطويل (كروم وأسود مطفي) + أغطية ووشوش خزانات الدفن المربعة
              والدائرية (شامبين، نحاسي، أسود، كروم) من إيجيك EGIC.
            </span>
            <span className="qcard__go">
              استعرض أنظمة التشطيب <ArrowLeft aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* FEATURED ENGINEERING SYSTEMS (replaces noisy Best Sellers SKU grid) */}
      <section className="sec wrap">
        <SectionHead
          title="الأنظمة الهندسية الأكثر طلباً للمشاريع"
          note="منظومات متكاملة بمصفوفات المقاسات والملحقات — بدون ضوضاء قوائم الأصناف المكررة."
          action={
            <Link className="btn btn--outline" href="/systems">
              عرض كل الأنظمة (<span className="num">{SYSTEMS.length}</span>) <ArrowLeft aria-hidden="true" />
            </Link>
          }
        />
        <div className="sysgrid sysgrid--home">
          {featured.map((sys) => (
            <SystemCard key={sys.slug} system={sys} />
          ))}
        </div>
      </section>

      {/* BRANDS STRIP — Nassar Group Exclusive ALWAYS FIRST */}
      <section className="sec--tight wrap" style={{ paddingTop: 0 }}>
        <SectionHead
          title="علامات ومصنّعون معتمدون"
          note="سلسلة توريد مباشرة بفواتير رسمية وضمان المصنّع."
        />
        <div className="brands">
          {BRANDS_ORDERED.map((b) => (
            <Link key={b.slug} className="brand" href={brandCanonicalHref(b.slug)}>
              <span>{b.name}</span>
              {b.isExclusive && <span className="tag">{b.badge}</span>}
              <span className="brand__ct num">{b.systemsCount} أنظمة</span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRUST BAND */}
      <section id="trust" className="trust">
        <div className="wrap trust__in">
          <div className="tstat">
            <div className="ic">
              <Warehouse aria-hidden="true" />
            </div>
            <div className="v">مخزون منظم</div>
            <div className="l">مخصص للتجار والمقاولات</div>
          </div>
          <div className="tstat">
            <div className="ic">
              <Truck aria-hidden="true" />
            </div>
            <div className="v">توريد سريع</div>
            <div className="l">شحن لكل محافظات مصر</div>
          </div>
          <div className="tstat">
            <div className="ic">
              <ShieldCheck aria-hidden="true" />
            </div>
            <div className="v">ضمان المصنّع</div>
            <div className="l">وكالة حصرية وتوزيع معتمد</div>
          </div>
          <div className="tstat">
            <div className="ic">
              <Handshake aria-hidden="true" />
            </div>
            <div className="v">
              منذ <bdi className="num" dir="ltr">2011</bdi>
            </div>
            <div className="l">خبرة راسخة في السوق المصري</div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec wrap">
        <SectionHead
          title="أسئلة شائعة حول التوريد والمقايسات"
          action={
            <Link className="btn btn--ghost" href="/faq">
              كل الأسئلة <ArrowLeft aria-hidden="true" />
            </Link>
          }
        />
        <div className="faq faq--home">
          {homeFaqs.map((f, i) => (
            <details key={i} className="faq__item" open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="sec wrap" style={{ paddingTop: 0 }}>
        <div className="ctaband">
          <div className="ctaband__in">
            <div>
              <h2>جاهز لتسعير مقايسة مشروعك؟</h2>
              <p>
                حدد الأنظمة والأقطار من دليل الأنظمة أو أرسل كشف الكميات مباشرةً لفريق
                التوزيع للحصول على عرض سعر محدّث.
              </p>
            </div>
            <div className="ctaband__btns">
              <a
                className="btn btn--gold btn--lg"
                href={waLink("السلام عليكم، أريد عرض سعر لمقايسة مشروع.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText aria-hidden="true" /> اطلب عرض سعر
              </a>
              <Link className="btn btn--lighton btn--lg" href="/systems">
                تصفّح الأنظمة الـ<span className="num">14</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
