import type {
  Brand,
  Paginated,
} from "@/types/erp";
import { BRANDS_ORDERED } from "@/lib/brands";

/**
 * Lightweight, zero-throttle ERP client (server-side only).
 * Used exclusively by optional CMS endpoints (`src/lib/cms.ts`) with strict
 * fast-fail timeouts so builds NEVER stall or hit ERP rate limits (429).
 */

export const REVALIDATE = 300;

export class ErpError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ErpError";
  }
}

const DEFAULT_TIMEOUT_MS = Number(process.env.ERP_API_TIMEOUT_MS ?? 2500);

export interface ErpFetchOptions {
  noStore?: boolean;
  timeoutMs?: number;
  retries?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function erpFetch<T>(path: string, opts: ErpFetchOptions = {}): Promise<T> {
  const base = process.env.ERP_API_URL;
  const token = process.env.ERP_API_TOKEN;
  if (!base || !token) {
    throw new ErpError("ERP_API_URL / ERP_API_TOKEN are not configured.");
  }

  const maxRetries = opts.retries ?? 0;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let lastError: ErpError | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${base.replace(/\/$/, "")}${path}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        signal: controller.signal,
        ...(opts.noStore
          ? { cache: "no-store" as const }
          : { next: { revalidate: REVALIDATE } }),
      });

      if (res.ok) return (await res.json()) as T;

      const retryable = (res.status === 429 || res.status >= 500) && attempt < maxRetries;
      if (retryable) {
        clearTimeout(timer);
        await sleep(Math.min(1000 * 2 ** attempt, 4000));
        continue;
      }

      throw new ErpError(`ERP API ${res.status} @ ${path}`, res.status);
    } catch (e) {
      if (e instanceof ErpError) throw e;
      lastError = new ErpError(`ERP API unreachable @ ${path}`, undefined);
      if (attempt >= maxRetries) throw lastError;
      await sleep(Math.min(500 * 2 ** attempt, 2000));
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError ?? new ErpError(`ERP API failed @ ${path}`);
}

/**
 * Deterministic brand list derived from the curated brand registry.
 * Avoids hitting the ERP during `next build`.
 */
export async function getBrands(): Promise<Brand[]> {
  return BRANDS_ORDERED.map((b) => ({
    id: b.erpId,
    name: b.name,
    slug: b.slug,
    logo_url: null,
    catalog_pdf_url: null,
    products_count: b.systemsCount,
  }));
}

export async function getBrand(id: number): Promise<Brand | null> {
  const brands = await getBrands();
  return brands.find((b) => b.id === id) ?? null;
}

/** Optional live catalog PDF URL lookup from ERP (fast-fail, zero retries). */
export async function getBrandCatalogPdfUrl(brandId: number): Promise<string | null> {
  if (
    process.env.DATA_SOURCE !== "erp" ||
    process.env.SKIP_CMS_AT_BUILD === "1"
  ) {
    return null;
  }
  try {
    const res = await erpFetch<Paginated<Brand>>("/brands?per_page=100", {
      timeoutMs: 2000,
      retries: 0,
    });
    const hit = res.data.find((b) => b.id === brandId);
    return hit?.catalog_pdf_url ?? null;
  } catch {
    return null;
  }
}
