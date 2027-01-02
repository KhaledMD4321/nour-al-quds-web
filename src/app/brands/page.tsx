import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, PackageCheck } from "lucide-react";
import { BRANDS_ORDERED, brandCanonicalHref } from "@/lib/brands";
import { getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { safeJsonLd } from "@/lib/sanitize";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WaIcon } from "@/components/WaIcon";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "العلامات التجارية المعتمدة — نصار جروب، إيجيك EGIC، ديما ثيرم",
  description:
    "نور القدس وكيل حصري لمجموعة نصّار في بني سويف وموزّع معتمد لمنتجات إيجيك EGIC وديما ثيرم — منتجات أصلية بضمان المصنّع وشحن لكل محافظات مصر.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage() {
  const site = await getSiteConfig();
  const baseUrl = site.url.replace(/\/$/, "");
  const waHref = buildWaLink(site.whatsapp, site.waDefaultMessage);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "العلامات التجارية المعتمدة — نور القدس",
    url: `${baseUrl}/brands`,
    inLanguage: "ar",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: BRANDS_ORDERED.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        url: `${baseUrl}${brandCanonicalHref(b.slug)}`,
      })),
    },
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="wrap">
        <Breadcrumb
          items={[{ label: "الرئيسية", href: "/" }, { label: "العلامات التجارية" }]}
        />

        <div className="catintro">
          <h1>العلامات التجارية المعتمدة</h1>
          <p>
            سلسلة توريد مباشرة من المصنّعين بدون وسطاء — وكالة حصرية لنصار جروب في بني سويف
            وتوزيع معتمد لإيجيك EGIC وديما ثيرم بضمان المصنّع وفواتير رسمية.
          </p>
        </div>

        <div className="brandgrid" style={{ paddingBottom: 40 }}>
          {BRANDS_ORDERED.map((b) => (
            <Link key={b.slug} className={`brandcard${b.isExclusive ? " brandcard--excl" : ""}`} href={brandCanonicalHref(b.slug)}>
              <div className="brandcard__top">
                <span className="brandcard__ic">
                  {b.isExclusive ? (
                    <BadgeCheck aria-hidden="true" />
                  ) : (
                    <PackageCheck aria-hidden="true" />
                  )}
                </span>
                <span className={b.isExclusive ? "tag tag--gold" : "tag"}>
                  {b.badge}
                </span>
              </div>
              <h2>{b.name}</h2>
              <p className="brandcard__tag">{b.tagline}</p>
              <div className="brandcard__foot">
                <span className="num">
                  {b.systemsCount} {b.systemsCount === 2 ? "نظامان" : "أنظمة متكاملة"}
                </span>
                <span className="brandcard__go">
                  استعرض الأنظمة <ArrowLeft aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="post__cta" style={{ marginBottom: 60 }}>
          <div>
            <b>تبحث عن مواصفة خاصة أو مقايسة مختلطة؟</b>
            <span>أرسل قائمة الكميات عبر واتساب وسيجهز فريق التوزيع العرض الموحّد فوراً.</span>
          </div>
          <a className="btn btn--wa" href={waHref} target="_blank" rel="noopener noreferrer">
            <WaIcon /> تواصل مع {site.name}
          </a>
        </div>
      </div>
    </main>
  );
}
