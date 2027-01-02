import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Download, Globe, FileText, BadgeCheck, ExternalLink, PackageCheck, ArrowLeft } from "lucide-react";
import { BRANDS_ORDERED, brandCanonicalHref, getBrandMeta } from "@/lib/brands";
import { getSystemsByBrand } from "@/data/systems";
import { getBrandCatalogPdfUrl } from "@/lib/erp";
import { getCmsBrandInfo, getSiteConfig } from "@/lib/cms";
import { type BrandLinkKind } from "@/lib/brandInfo";
import { parseIdFromParam } from "@/lib/urls";
import { SystemCard } from "@/components/SystemCard";
import { SectionHead } from "@/components/SectionHead";
import { Breadcrumb } from "@/components/Breadcrumb";
import { WaIcon } from "@/components/WaIcon";
import { buildWaLink } from "@/lib/site";
import { safeExternalUrl, safeJsonLd } from "@/lib/sanitize";

const LINK_ICON: Record<BrandLinkKind, typeof Globe> = {
  site: Globe,
  catalog: FileText,
  quality: BadgeCheck,
};

export const revalidate = 300;

type Params = { slug: string };

export async function generateStaticParams() {
  return BRANDS_ORDERED.map((b) => ({ slug: `${b.erpId}-${b.slug}` }));
}

function findBrandByParam(slug: string) {
  const id = parseIdFromParam(slug);
  if (id !== null) {
    const byId = BRANDS_ORDERED.find((b) => b.erpId === id);
    if (byId) return byId;
  }
  return getBrandMeta(slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = findBrandByParam(slug);
  if (!meta) return { title: "العلامة غير موجودة" };
  return {
    title: meta.isExclusive
      ? `${meta.name} — وكيل حصري ببني سويف (${meta.systemsCount} أنظمة)`
      : `أنظمة ${meta.name} المعتمدة`,
    description: meta.description,
    alternates: { canonical: brandCanonicalHref(meta.slug) },
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const meta = findBrandByParam(slug);
  if (!meta) notFound();

  const canonical = `${meta.erpId}-${meta.slug}`;
  if (slug !== canonical) redirect(brandCanonicalHref(meta.slug));

  const [info, site, rawPdfUrl] = await Promise.all([
    getCmsBrandInfo(meta.slug),
    getSiteConfig(),
    getBrandCatalogPdfUrl(meta.erpId),
  ]);
  const systems = getSystemsByBrand(meta.slug);
  const safeCatalogPdfUrl = safeExternalUrl(rawPdfUrl);
  const baseUrl = site.url.replace(/\/$/, "");
  const waHref = buildWaLink(
    site.whatsapp,
    `السلام عليكم، أريد قائمة الأسعار والكتالوج الرسمي لأنظمة ${meta.name}.`,
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${meta.name} — نور القدس`,
    description: meta.description,
    url: `${baseUrl}${brandCanonicalHref(meta.slug)}`,
    inLanguage: "ar",
  };

  return (
    <main id="main" className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="wrap">
        <Breadcrumb
          items={[
            { label: "الرئيسية", href: "/" },
            { label: "العلامات التجارية", href: "/brands" },
            { label: meta.name },
          ]}
        />

        <div className="catintro">
          <h1>
            {meta.name}
            {meta.isExclusive ? (
              <span className="chip-gold" style={{ marginInlineStart: 12, verticalAlign: "middle" }}>
                <BadgeCheck aria-hidden="true" /> {meta.badge}
              </span>
            ) : (
              <span className="sysdetail-brandpill" style={{ marginInlineStart: 12, verticalAlign: "middle" }}>
                {meta.badge}
              </span>
            )}
          </h1>
          <p>{meta.tagline}</p>
        </div>

        {/* Flipped luxury layout: Manufacturer editorial brief RIGHT UNDER the hero */}
        {info && (
          <section className="brandabout brandabout--top" aria-label={`عن ${meta.name}`}>
            <div className="brandabout__head">
              <span className="benefit__ic">
                {meta.isExclusive ? (
                  <BadgeCheck aria-hidden="true" />
                ) : (
                  <PackageCheck aria-hidden="true" />
                )}
              </span>
              <div>
                <h2>عن {meta.name}</h2>
                <span className="brandabout__tag">{info.tagline}</span>
              </div>
            </div>

            <div className="brandabout__body">
              {info.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="brandabout__cols">
              <div>
                <h3>خطوط الإنتاج والأنظمة</h3>
                <ul>
                  {info.lines.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>الجودة والاعتماد</h3>
                <ul>
                  {info.quality.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="brandabout__links">
              {safeCatalogPdfUrl ? (
                <a
                  className="btn btn--gold btn--sm"
                  href={safeCatalogPdfUrl}
                  target={safeCatalogPdfUrl.startsWith("https://") ? "_blank" : undefined}
                  rel={safeCatalogPdfUrl.startsWith("https://") ? "noopener noreferrer" : undefined}
                >
                  <Download aria-hidden="true" /> تحميل كتالوج {meta.name} PDF
                </a>
              ) : (
                <a
                  className="btn btn--wa btn--sm"
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WaIcon /> طلب الكتالوج وقائمة الأسعار PDF
                </a>
              )}
              {info.links.map((link, i) => {
                const safeUrl = safeExternalUrl(link.url);
                if (!safeUrl) return null;
                const Icon = LINK_ICON[link.kind];
                const isHttps = safeUrl.startsWith("https://");
                return (
                  <a
                    key={i}
                    className="btn btn--outline btn--sm"
                    href={safeUrl}
                    target={isHttps ? "_blank" : undefined}
                    rel={isHttps ? "noopener noreferrer" : undefined}
                  >
                    <Icon aria-hidden="true" /> {link.label}{" "}
                    <ExternalLink aria-hidden="true" className="ext" />
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Curated Systems Grid (replaces 24-card imageless SKU wall) */}
        <section className="sec" style={{ paddingTop: 10, paddingBottom: 68 }}>
          <SectionHead
            title={`أنظمة ${meta.name} (${systems.length})`}
            note="اختر النظام لاستعراض مصفوفة المقاسات وإضافتها إلى حقيبة المقايسات."
            action={
              <Link className="btn btn--ghost" href={`/systems?brand=${meta.slug}`}>
                عرض في الدليل الكامل <ArrowLeft aria-hidden="true" />
              </Link>
            }
          />
          <div className={`sysgrid${systems.length === 2 ? " sysgrid--home" : ""}`}>
            {systems.map((sys) => (
              <SystemCard key={sys.slug} system={sys} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
