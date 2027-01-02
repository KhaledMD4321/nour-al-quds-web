/**
 * Centralized brand identity registry for Nour Al Quds corporate catalog.
 * Ensures raw ERP slugs like "nsar" are never surfaced in UI copy and
 * guarantees Nassar Group's exclusive Beni Suef agency appears first.
 */

export type BrandSlug = "nsar" | "aygyk-egic" | "dyma-thyrm";

export interface BrandMeta {
  slug: BrandSlug;
  /** Legacy numeric ID from ERP (for redirect matching only). */
  erpId: number;
  name: string;
  shortName: string;
  badge: string;
  isExclusive: boolean;
  tagline: string;
  description: string;
  origin: string;
  order: number;
  accent: "gold" | "petrol" | "navy";
  systemsCount: number;
  searchAliases: string[];
  officialUrl?: string;
}

export const BRAND_REGISTRY: Record<BrandSlug, BrandMeta> = {
  nsar: {
    slug: "nsar",
    erpId: 1,
    name: "نصار جروب",
    shortName: "نصار جروب",
    badge: "نصار جروب — وكيل حصري",
    isExclusive: true,
    tagline: "الوكيل الحصري لمجموعة نصّار في بني سويف — توريد مباشر من المصنع",
    description:
      "أنظمة تغذية المياه بالبولي بروبلين (PPR العادي والمعزول)، وأنظمة الصرف الأبيض 110 و114، والصرف بجوان PVC وPPH، ومواسير الضغط BS وجدول 40 و80 — بفواتير رسمية وضمان المصنّع.",
    origin: "مصر",
    order: 1,
    accent: "gold",
    systemsCount: 5,
    searchAliases: ["نصار", "نصار جروب", "مجموعة نصار", "nassar", "nsar", "وكيل حصري"],
  },
  "aygyk-egic": {
    slug: "aygyk-egic",
    erpId: 3,
    name: "إيجيك (EGIC)",
    shortName: "EGIC",
    badge: "موزّع معتمد",
    isExclusive: false,
    tagline: "حلول البيت الكامل — أنظمة تغذية وصرف تأسيس وتشطيب من مصنّع واحد",
    description:
      "نوفّر خطوط إنتاج إيجيك الأصلية بالكامل: بانينجر لتغذية المياه (PPR)، سمارت هوم للصرف (PVC)، كيسيل للصرف الصامت والصفايات (PP)، طلمبات الرفع والوصلات المرنة، الغراء والعزل المائي، إضافة إلى أنظمة التشطيب من خلاطات الدفن وأغطية خزانات الدفن.",
    origin: "مصر / معايير أوروبية",
    order: 2,
    accent: "petrol",
    systemsCount: 7,
    searchAliases: [
      "ايجيك",
      "إيجيك",
      "egic",
      "aygyk",
      "بانينجر",
      "banninger",
      "سمارت هوم",
      "smart home",
      "كيسيل",
      "kessel",
    ],
    officialUrl: "https://www.egic.com.eg/ar/",
  },
  "dyma-thyrm": {
    slug: "dyma-thyrm",
    erpId: 2,
    name: "ديما ثيرم",
    shortName: "ديما ثيرم",
    badge: "موزّع معتمد",
    isExclusive: false,
    tagline: "أنظمة البولي بروبلين الأخضر (PPR) والصرف الأبيض 110 ومواسير PVC",
    description:
      "حلول عملية واعتمادية للمشاريع السكنية والتجارية: نظام ديما ثيرم PPR الأخضر للحام الحراري (مياه باردة وساخنة) ومنظومة الصرف الأبيض 110 ومواسير PVC بسماكات متعددة.",
    origin: "مصر",
    order: 3,
    accent: "navy",
    systemsCount: 2,
    searchAliases: ["ديما", "ديما ثيرم", "dimatherm", "dima therm", "dyma-thyrm", "dyma"],
  },
};

export const BRANDS_ORDERED: BrandMeta[] = Object.values(BRAND_REGISTRY).sort(
  (a, b) => a.order - b.order,
);

/** Normalizes any legacy or ERP brand slug into canonical BrandSlug. */
export function resolveBrandSlug(raw: string | null | undefined): BrandSlug | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  if (key === "nsar" || key === "nassar") return "nsar";
  if (key === "aygyk-egic" || key === "egic") return "aygyk-egic";
  if (key === "dyma-thyrm" || key === "dima-therm" || key === "dimatherm") return "dyma-thyrm";
  return null;
}

export function getBrandMeta(raw: string | null | undefined): BrandMeta | null {
  const slug = resolveBrandSlug(raw);
  return slug ? BRAND_REGISTRY[slug] : null;
}

export function isNassarExclusive(raw: string | null | undefined): boolean {
  return resolveBrandSlug(raw) === "nsar";
}

export function brandCanonicalHref(slug: BrandSlug): string {
  const meta = BRAND_REGISTRY[slug];
  return `/brands/${meta.erpId}-${meta.slug}`;
}
