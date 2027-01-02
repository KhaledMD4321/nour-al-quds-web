import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { BRANDS_ORDERED, brandCanonicalHref } from "@/lib/brands";
import { getSystemsByBrand, getSystemsByStage } from "@/data/systems";

/**
 * Mega-menu & mobile drawer navigation tree showing all 14 curated Arabic
 * engineering systems grouped by stage (التأسيس / التشطيب) with Nassar Group first.
 */
export function CatalogTree() {
  const finishingSystems = getSystemsByStage("تشطيب");

  return (
    <div className="ctree">
      <div className="ctree__stage">
        <div className="ctree__stagename">أنظمة التأسيس (12 منظومة)</div>
        <div className="ctree__brands">
          {BRANDS_ORDERED.map((brand) => {
            const systems = getSystemsByBrand(brand.slug).filter(
              (s) => s.stage === "تأسيس",
            );
            return (
              <div key={brand.slug} className="ctree__brand">
                <Link href={brandCanonicalHref(brand.slug)} className="ctree__brandname">
                  <span>{brand.name}</span>
                  {brand.isExclusive && (
                    <span className="ctree__excl">
                      <BadgeCheck aria-hidden="true" /> وكيل حصري
                    </span>
                  )}
                </Link>
                <ul>
                  {systems.map((sys) => (
                    <li key={sys.slug}>
                      <Link href={`/systems/${sys.slug}`}>{sys.shortName}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ctree__stage ctree__stage--finish">
        <div className="ctree__stagename">أنظمة التشطيب — متاحة الآن ({finishingSystems.length})</div>
        <div className="ctree__finishrow">
          {finishingSystems.map((sys) => (
            <Link key={sys.slug} href={`/systems/${sys.slug}`} className="ctree__finishlink">
              <b>{sys.shortName}</b>
              <span>{sys.diameterRange}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
