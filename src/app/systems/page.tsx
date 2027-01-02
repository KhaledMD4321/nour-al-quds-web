import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, Layers, ShieldCheck } from "lucide-react";
import { SYSTEMS } from "@/data/systems";
import { getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { safeJsonLd } from "@/lib/sanitize";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SystemsDirectory } from "@/components/SystemsDirectory";
import { SystemCard } from "@/components/SystemCard";
import { WaIcon } from "@/components/WaIcon";

export const metadata: Metadata = {
  title: "دليل الأنظمة الهندسية — 14 منظومة متكاملة للتأسيس والتشطيب",
  description:
    "تصفّح الأنظمة الهندسية المعتمدة لدى نور القدس: 5 أنظمة نصار جروب (وكيل حصري ببني سويف)، 7 أنظمة إيجيك EGIC للتأسيس والتشطيب، ونظامان من ديما ثيرم مع مصفوفات المقاسات وحقيبة المقايسات.",
  alternates: { canonical: "/systems" },
};

export default async function SystemsPage() {
  const cfg = await getSiteConfig();
  const baseUrl = cfg.url.replace(/\/$/, "");
  const waPricelist = buildWaLink(
    cfg.whatsapp,
    "السلام عليكم، أرجو إرسال قائمة الأسعار والكتالوج PDF المحدّث للأنظمة الهندسية.",
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "دليل الأنظمة الهندسية — نور القدس",
    url: `${baseUrl}/systems`,
    inLanguage: "ar",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: SYSTEMS.length,
      itemListElement: SYSTEMS.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.name,
        url: `${baseUrl}/systems/${s.slug}`,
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
          items={[
            { label: "الرئيسية", href: "/" },
            { label: "الأنظمة الهندسية" },
          ]}
        />

        <div className="syshero-compact">
          <div className="syshero-compact__text">
            <span className="chip-gold">
              <BadgeCheck aria-hidden="true" /> نصار جروب — وكيل حصري ببني سويف
            </span>
            <h1>دليل الأنظمة الهندسية</h1>
            <p>
              استعرض <b className="num">14</b> نظاماً هندسياً معتمداً للتأسيس والتشطيب بدلاً من
              قوائم الأصناف المتكررة. ابحث بالنظام أو المصنّع أو القطر، واختر بنودك لإعداد
              مقايسة B2B جاهزة للإرسال عبر واتساب.
            </p>
          </div>
          <div className="syshero-compact__stats">
            <div>
              <Layers aria-hidden="true" />
              <b className="num">14</b>
              <span>نظاماً متكاملاً</span>
            </div>
            <div>
              <BadgeCheck aria-hidden="true" />
              <b className="num">12</b>
              <span>تأسيس + <span className="num">2</span> تشطيب</span>
            </div>
            <div>
              <ShieldCheck aria-hidden="true" />
              <b className="num">3</b>
              <span>مصنّعون معتمدون</span>
            </div>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="sysdir">
              <div className="sysdir__controls" style={{ minHeight: 168 }} aria-hidden="true" />
              <div className="sysgrid">
                {SYSTEMS.map((sys) => (
                  <SystemCard key={sys.slug} system={sys} />
                ))}
              </div>
            </div>
          }
        >
          <SystemsDirectory systems={SYSTEMS} />
        </Suspense>

        <div className="post__cta" style={{ marginTop: 40, marginBottom: 64 }}>
          <div>
            <b>تحتاج قائمة الأسعار أو الكتالوج بصيغة PDF؟</b>
            <span>اطلب النسخة المحدّثة اليوم للمشاريع والتجار، أو أرسل مقايسة الكميات مباشرة.</span>
          </div>
          <a className="btn btn--wa" href={waPricelist} target="_blank" rel="noopener noreferrer">
            <WaIcon /> طلب قائمة الأسعار PDF
          </a>
        </div>
      </div>
    </main>
  );
}
