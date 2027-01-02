import Link from "next/link";
import { ArrowLeft, BadgeCheck, Layers } from "lucide-react";
import type { ProductSystem } from "@/data/systems";
import { BRAND_REGISTRY } from "@/lib/brands";
import { SystemDiagram } from "./SystemDiagram";

export function SystemCard({ system }: { system: ProductSystem }) {
  const brand = BRAND_REGISTRY[system.brandSlug];
  const isNassar = brand.isExclusive;

  return (
    <Link
      href={`/systems/${system.slug}`}
      className={`syscard syscard--${brand.accent}`}
    >
      <div className="syscard__accent" aria-hidden="true" />
      <div className="syscard__visual">
        <SystemDiagram
          kind={system.diagramKind}
          accent={brand.accent}
          diameterRange={system.diameterRange}
        />
        <span className={`syscard__stage${system.stage === "تشطيب" ? " syscard__stage--finish" : ""}`}>
          {system.stage}
        </span>
      </div>

      <div className="syscard__body">
        <div className="syscard__brandrow">
          {isNassar ? (
            <span className="chip-gold syscard__badge">
              <BadgeCheck aria-hidden="true" /> {brand.badge}
            </span>
          ) : (
            <span className="syscard__brandname">{brand.name}</span>
          )}
          <span className="syscard__count">
            <Layers aria-hidden="true" /> <span className="num">{system.coveredSkuCount}</span> بند مغطّى
          </span>
        </div>

        <h3 className="syscard__title">{system.shortName}</h3>
        <p className="syscard__tagline">{system.tagline}</p>

        <div className="syscard__specs">
          <div>
            <span className="k">الأقطار / المقاسات</span>
            <bdi className="v num" dir="ltr">
              {system.diameterRange}
            </bdi>
          </div>
          <div>
            <span className="k">الفئة / المعيار</span>
            <span className="v">{system.pressureOrClass}</span>
          </div>
        </div>

        <div className="syscard__foot">
          <span className="syscard__avail">متاح للاستعلام والكميات</span>
          <span className="syscard__go">
            استعرض النظام والمقاسات <ArrowLeft aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
