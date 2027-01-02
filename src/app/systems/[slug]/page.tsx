import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  BadgeCheck,
  CheckCircle2,
  FileDown,
  ArrowLeft,
  ShieldCheck,
  Layers,
  Ruler,
  Info,
} from "lucide-react";
import { SYSTEMS, getSystemBySlug, getSystemsByBrand } from "@/data/systems";
import { BRAND_REGISTRY, brandCanonicalHref } from "@/lib/brands";
import { getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { safeJsonLd } from "@/lib/sanitize";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SystemDiagram } from "@/components/SystemDiagram";
import { EngineeringMatrix } from "@/components/EngineeringMatrix";
import { AddSystemToRfqButton } from "@/components/AddSystemToRfqButton";
import { SystemCard } from "@/components/SystemCard";
import { WaIcon } from "@/components/WaIcon";

export const revalidate = 300;

type Params = { slug: string };

export async function generateStaticParams() {
  return SYSTEMS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sys = getSystemBySlug(slug);
  if (!sys) return { title: "النظام غير موجود" };
  return {
    title: sys.seoTitle,
    description: sys.seoDescription,
    alternates: { canonical: `/systems/${sys.slug}` },
  };
}

export default async function SystemDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const sys = getSystemBySlug(slug);
  if (!sys) notFound();

  const brand = BRAND_REGISTRY[sys.brandSlug];
  const cfg = await getSiteConfig();
  const baseUrl = cfg.url.replace(/\/$/, "");
  const related = getSystemsByBrand(sys.brandSlug).filter((s) => s.slug !== sys.slug);

  const waQuoteHref = buildWaLink(
    cfg.whatsapp,
    `السلام عليكم، أريد عرض سعر وتوافر لمقايسة من ${sys.name} (${brand.name}).`,
  );
  const waPricelistHref = buildWaLink(
    cfg.whatsapp,
    `السلام عليكم، أرجو إرسال قائمة الأسعار والكتالوج PDF الخاص بـ ${sys.name}.`,
  );

  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: sys.name,
        description: sys.seoDescription,
        url: `${baseUrl}/systems/${sys.slug}`,
        inLanguage: "ar",
        isPartOf: { "@type": "WebSite", name: cfg.fullName, url: baseUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${baseUrl}/` },
          { "@type": "ListItem", position: 2, name: "الأنظمة الهندسية", item: `${baseUrl}/systems` },
          { "@type": "ListItem", position: 3, name: sys.shortName, item: `${baseUrl}/systems/${sys.slug}` },
        ],
      },
      ...(sys.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: sys.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLdGraph) }}
      />

      <div className="wrap">
        <Breadcrumb
          items={[
            { label: "الرئيسية", href: "/" },
            { label: "الأنظمة الهندسية", href: "/systems" },
            { label: brand.name, href: brandCanonicalHref(brand.slug) },
            { label: sys.shortName },
          ]}
        />

        {/* Architectural System Hero */}
        <section className={`sysdetail-hero sysdetail-hero--${brand.accent}`}>
          <div className="sysdetail-hero__info">
            <div className="sysdetail-hero__badges">
              <span className={`syscard__stage${sys.stage === "تشطيب" ? " syscard__stage--finish" : ""}`}>
                مرحلة {sys.stage}
              </span>
              {brand.isExclusive ? (
                <span className="chip-gold">
                  <BadgeCheck aria-hidden="true" /> {brand.badge}
                </span>
              ) : (
                <span className="sysdetail-brandpill">{brand.name} — {brand.badge}</span>
              )}
              {sys.legacyCodes.length > 0 && sys.brandSlug === "aygyk-egic" && (
                <span className="sysdetail-codepill">
                  كود المصنع: <bdi dir="ltr" className="num">{sys.legacyCodes.join(" / ")}</bdi>
                </span>
              )}
            </div>

            <h1>{sys.name}</h1>
            <p className="sysdetail-hero__lead">{sys.description}</p>

            <div className="sysdetail-specs">
              <div>
                <Ruler aria-hidden="true" />
                <span className="k">نطاق الأقطار / المقاسات</span>
                <bdi className="v num" dir="ltr">{sys.diameterRange}</bdi>
              </div>
              <div>
                <ShieldCheck aria-hidden="true" />
                <span className="k">الخامة والتصنيف</span>
                <span className="v">{sys.material}</span>
              </div>
              <div>
                <Layers aria-hidden="true" />
                <span className="k">البنود المشمولة بالمنظومة</span>
                <span className="v"><span className="num">{sys.coveredSkuCount}</span> بنداً معتمداً</span>
              </div>
            </div>

            <div className="sysdetail-hero__ctas">
              <AddSystemToRfqButton
                systemSlug={sys.slug}
                systemName={sys.shortName}
                brandLabel={brand.name}
                diameterRange={sys.diameterRange}
              />
              <a className="btn btn--wa btn--lg" href={waQuoteHref} target="_blank" rel="noopener noreferrer">
                <WaIcon /> تسعير فوري واتساب
              </a>
              <a className="btn btn--outline btn--lg" href={waPricelistHref} target="_blank" rel="noopener noreferrer">
                <FileDown aria-hidden="true" /> قائمة الأسعار PDF
              </a>
            </div>
          </div>

          <div className="sysdetail-hero__visual">
            <SystemDiagram
              kind={sys.diagramKind}
              accent={brand.accent}
              label={sys.pressureOrClass}
              diameterRange={sys.diameterRange}
            />
            <div className="sysdetail-standards">
              {sys.standards.map((st) => (
                <span key={st}>{st}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Engineering Highlights & Applications */}
        <section className="sysdetail-cols">
          <div className="sysdetail-panel">
            <h2>مزايا المنظومة الهندسية</h2>
            <ul>
              {sys.highlights.map((h) => (
                <li key={h}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="sysdetail-panel">
            <h2>التطبيقات والاستخدامات المثالية</h2>
            <ul>
              {sys.applications.map((a) => (
                <li key={a}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Collapsible Engineering Size Matrix */}
        <section className="sysdetail-matrixsec">
          <div className="sechead">
            <div>
              <h2>مصفوفة المقاسات والملحقات الهندسية</h2>
            </div>
            <p>
              اختر الأقطار المطلوبة وأضف البنود مباشرةً إلى حقيبة المقايسات لإرسال رسالة
              تسعير منظمة عبر واتساب.
            </p>
          </div>

          <EngineeringMatrix
            systemSlug={sys.slug}
            systemName={sys.shortName}
            brandLabel={brand.name}
            groups={sys.componentGroups}
          />

          <div className="note" style={{ marginTop: 18 }}>
            <Info aria-hidden="true" />
            <span>
              حالة التوافر والأسعار: جميع الأنظمة متاحة للتوريد بالجملة والمشاريع — نظراً
              لتغير أسعار الخامات يومياً، يُؤكّد السعر النهائي وتوافر الكميات الكبيرة فوراً
              عبر واتساب دون عرض أسعار قديمة.
            </span>
          </div>
        </section>

        {/* System FAQs */}
        {sys.faqs.length > 0 && (
          <section className="sysdetail-faq">
            <h2>أسئلة فنية حول هذا النظام</h2>
            <div className="faq" style={{ maxWidth: "none", margin: 0 }}>
              {sys.faqs.map((f, i) => (
                <details key={i} className="faq__item" open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Related Systems from same brand */}
        {related.length > 0 && (
          <section className="sysdetail-related">
            <div className="sechead">
              <div>
                <h2>أنظمة أخرى من {brand.name}</h2>
              </div>
              <Link className="btn btn--ghost" href={brandCanonicalHref(brand.slug)}>
                صفحة {brand.name} <ArrowLeft aria-hidden="true" />
              </Link>
            </div>
            <div className="sysgrid sysgrid--compact">
              {related.slice(0, 3).map((rel) => (
                <SystemCard key={rel.slug} system={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
