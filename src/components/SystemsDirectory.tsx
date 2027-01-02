"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X, ArrowLeft } from "lucide-react";
import { EGIC_CODE_MAP, type ProductSystem, type SystemStage } from "@/data/systems";
import { BRANDS_ORDERED, BRAND_REGISTRY, type BrandSlug } from "@/lib/brands";
import { normalizeArabic } from "@/lib/arabic";
import { SystemCard } from "./SystemCard";
import { WaIcon } from "./WaIcon";
import { useSiteContact } from "./SiteContactProvider";
import { buildWaLink } from "@/lib/site";

type StageFilter = "all" | SystemStage;
type BrandFilter = "all" | BrandSlug;

function buildSearchIndex(sys: ProductSystem): string {
  const brand = BRAND_REGISTRY[sys.brandSlug];
  const matrixText = sys.componentGroups
    .flatMap((g) => [g.title, ...g.rows.flatMap((r) => [r.item, ...r.diameters, r.spec])])
    .join(" ");

  return normalizeArabic(
    [
      sys.name,
      sys.shortName,
      sys.tagline,
      sys.description,
      sys.stage,
      sys.material,
      sys.diameterRange,
      sys.pressureOrClass,
      ...sys.standards,
      ...sys.legacyCodes,
      ...sys.keywords,
      brand.name,
      brand.badge,
      ...brand.searchAliases,
      matrixText,
    ].join(" "),
  );
}

const VALID_BRAND_FILTERS = new Set<string>(["nsar", "aygyk-egic", "dyma-thyrm"]);

export function SystemsDirectory({ systems }: { systems: ProductSystem[] }) {
  const params = useSearchParams();
  const contact = useSiteContact();
  const initialQ = params.get("q") ?? "";
  const rawBrand = params.get("brand") ?? "all";
  const rawStage = params.get("stage") ?? "all";

  const [query, setQuery] = useState(initialQ);
  const [stage, setStage] = useState<StageFilter>(
    rawStage === "تأسيس" || rawStage === "تشطيب" ? rawStage : "all",
  );
  const [brand, setBrand] = useState<BrandFilter>(
    VALID_BRAND_FILTERS.has(rawBrand) ? (rawBrand as BrandSlug) : "all",
  );

  const indexed = useMemo(
    () => systems.map((sys) => ({ sys, haystack: buildSearchIndex(sys) })),
    [systems],
  );

  const filtered = useMemo(() => {
    const normalized = normalizeArabic(query);
    const tokens = normalized ? normalized.split(" ").filter(Boolean) : [];

    return indexed
      .filter(({ sys, haystack }) => {
        if (stage !== "all" && sys.stage !== stage) return false;
        if (brand !== "all" && sys.brandSlug !== brand) return false;
        if (tokens.length > 0 && !tokens.every((t) => haystack.includes(t))) {
          return false;
        }
        return true;
      })
      .map(({ sys }) => sys);
  }, [indexed, query, stage, brand]);

  const roughInCount = useMemo(
    () => systems.filter((s) => s.stage === "تأسيس").length,
    [systems],
  );
  const finishingCount = useMemo(
    () => systems.filter((s) => s.stage === "تشطيب").length,
    [systems],
  );

  const waFallback = buildWaLink(
    contact.whatsapp,
    query.trim()
      ? `${contact.waDefaultMessage} أبحث عن: ${query.trim()}`
      : contact.waDefaultMessage,
  );

  return (
    <div className="sysdir">
      {/* Search + Filters panel */}
      <div className="sysdir__controls">
        <div className="sysdir__searchwrap" role="search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالنظام أو المصنّع أو القطر أو كود EGIC (مثال: ماسورة نصار، بانينجر 32، خلاط دفن)…"
            aria-label="ابحث في الأنظمة الهندسية"
          />
          {query && (
            <button
              type="button"
              className="sysdir__clear"
              onClick={() => setQuery("")}
              aria-label="مسح البحث"
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="sysdir__filterrow">
          <div className="sysdir__pills" role="group" aria-label="تصفية حسب المرحلة">
            <button
              type="button"
              className={`fpill${stage === "all" ? " is-active" : ""}`}
              onClick={() => setStage("all")}
            >
              كل المراحل (<span className="num">{systems.length}</span>)
            </button>
            <button
              type="button"
              className={`fpill${stage === "تأسيس" ? " is-active" : ""}`}
              onClick={() => setStage("تأسيس")}
            >
              التأسيس (<span className="num">{roughInCount}</span>)
            </button>
            <button
              type="button"
              className={`fpill${stage === "تشطيب" ? " is-active" : ""}`}
              onClick={() => setStage("تشطيب")}
            >
              التشطيب (<span className="num">{finishingCount}</span>)
            </button>
          </div>

          <div className="sysdir__pills" role="group" aria-label="تصفية حسب المصنّع">
            <button
              type="button"
              className={`fpill${brand === "all" ? " is-active" : ""}`}
              onClick={() => setBrand("all")}
            >
              كل المصنّعين
            </button>
            {BRANDS_ORDERED.map((b) => (
              <button
                key={b.slug}
                type="button"
                className={`fpill${brand === b.slug ? " is-active" : ""}${b.isExclusive ? " fpill--gold" : ""}`}
                onClick={() => setBrand(b.slug)}
              >
                {b.isExclusive ? b.badge : b.name} (
                <span className="num">{b.systemsCount}</span>)
              </button>
            ))}
          </div>
        </div>

        <div className="sysdir__meta">
          <span>
            عرض <b className="num">{filtered.length}</b> من{" "}
            <span className="num">{systems.length}</span> نظاماً هندسياً
          </span>
          {(query || stage !== "all" || brand !== "all") && (
            <button
              type="button"
              className="sysdir__reset"
              onClick={() => {
                setQuery("");
                setStage("all");
                setBrand("all");
              }}
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="sysgrid">
          {filtered.map((sys) => (
            <SystemCard key={sys.slug} system={sys} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>لم نجد نظاماً مطابقاً لعبارة «{query}»</h3>
          <p>
            جرّب كلمة أبسط مثل «ماسورة نصار» أو «بانينجر» أو «110»، أو أرسل طلبك
            مباشرة عبر واتساب لفريق المبيعات الهندسية.
          </p>
          <a
            className="btn btn--wa"
            href={waFallback}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WaIcon /> اسأل فريق نور القدس عبر واتساب
          </a>
        </div>
      )}

      {/* EGIC Code Decoder Reference — translates all 10 cryptic ERP codes to Arabic */}
      <details className="egicref">
        <summary className="egicref__sum">
          <span>دليل ترجمة أكواد أنظمة إيجيك (EGIC) إلى مسمياتها الهندسية العربية</span>
          <span className="num">10 أنظمة</span>
        </summary>
        <div className="egicref__grid">
          {EGIC_CODE_MAP.map((entry) => (
            <Link
              key={entry.code}
              href={`/systems/${entry.systemSlug}`}
              className="egicref__item"
            >
              <bdi className="egicref__code num" dir="ltr">
                {entry.code}
              </bdi>
              <span className="egicref__name">{entry.arabicName}</span>
              <span className="egicref__stage">{entry.stage}</span>
              <ArrowLeft aria-hidden="true" />
            </Link>
          ))}
        </div>
      </details>
    </div>
  );
}
