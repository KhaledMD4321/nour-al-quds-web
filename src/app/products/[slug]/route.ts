import { NextResponse } from "next/server";
import { parseIdFromParam } from "@/lib/urls";

/**
 * Legacy `/products/[slug]` SEO handler (zero ERP calls):
 * - Returns HTTP `410 Gone` for leaked ERP test/QA items (e.g. `1612-tmatm-prd-01612`, `1611-snf-tgrb-algod-...`).
 * - Returns HTTP `301 Moved Permanently` to the matching `/systems/[slug]` page (or `/systems`).
 */
const GONE_PRODUCT_IDS = new Set<number>([1611, 1612]);

const GONE_SLUG_PATTERN =
  /tmatm|طماطم|tgrb|تجربه|تجربة|qa[-_]?test|test[-_]?item|prd-01611|prd-01612/i;

const SLUG_TO_SYSTEM: Array<[RegExp, string]> = [
  [/maazol|almaazol|معزول/i, "nassar-ppr-insulated"],
  [/boly-broblyn|alboly-broblyn|بولي-بروبلين/i, "nassar-ppr"],
  [/srf-bgoan-pph|bgoan-pph|pph/i, "nassar-drainage-gasket"],
  [/srf-bgoan|bgoan|جوان/i, "nassar-drainage-gasket"],
  [/alsrf-alabyd|abyd-114|114/i, "nassar-drainage-white"],
  [/sch40|sch80|gdol|جدول|almoasyr/i, "nassar-pressure-pipes"],
  [/(?:^|-)br(?:-|$)|banninger|lakor|blakor/i, "egic-banninger-ppr"],
  [/(?:^|-)sm(?:-|$)|smarthome|smart-home|galytrab|astanls/i, "egic-smarthome-pvc"],
  [/(?:^|-)ks(?:-|$)|kessel|sfay/i, "egic-kessel-drainage"],
  [/(?:^|-)mp(?:-|$)|(?:^|-)nc(?:-|$)|eg100|eg200|eg300|tlmb|wsl-mrn/i, "egic-pumps-connectors"],
  [/(?:^|-)sg(?:-|$)|(?:^|-)sl(?:-|$)|(?:^|-)bu(?:-|$)|orange-pvc|clear-pvc|bytokot|aazl/i, "egic-adhesives-waterproofing"],
  [/(?:^|-)mx(?:-|$)|khlat-dfn|ttoyl/i, "egic-concealed-mixers"],
  [/(?:^|-)ft(?:-|$)|kzan-dfn|ghaa-kzan/i, "egic-flush-plates"],
  [/dimatherm|dima-therm|alakhdr|mstr-khlat|bary/i, "dimatherm-ppr-green"],
  [/moasyr-pvc|abyd-110|pvc/i, "dimatherm-drainage-pvc"],
];

function resolveLegacySystem(slug: string): string | null {
  for (const [pattern, systemSlug] of SLUG_TO_SYSTEM) {
    if (pattern.test(slug)) return systemSlug;
  }
  return null;
}

export async function GET(
  req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    // Keep raw slug if malformed percent encoding
  }

  const id = parseIdFromParam(decoded);
  if ((id !== null && GONE_PRODUCT_IDS.has(id)) || GONE_SLUG_PATTERN.test(decoded)) {
    return new NextResponse("Gone", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  const targetSlug = resolveLegacySystem(decoded);
  const destination = targetSlug ? `/systems/${targetSlug}` : "/systems";

  return NextResponse.redirect(new URL(destination, req.url), {
    status: 301,
    headers: {
      "Cache-Control": "public, max-age=86400",
    },
  });
}
