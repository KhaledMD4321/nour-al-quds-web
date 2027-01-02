/**
 * Pure sanitization helpers for JSON-LD, external CMS URLs, and phone/WhatsApp links.
 * Safe for both Server and Client Components (no secrets or Node-only imports).
 */

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "mailto:", "tel:"]);

/**
 * Escapes characters that can break out of an inline `<script type="application/ld+json">`
 * tag or JS string literal (`<`, `>`, `&`, U+2028, U+2029) to prevent Stored XSS (CWE-79).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Validates CMS/external URLs, permitting only `https:`, `mailto:`, and `tel:`.
 * Rejects `javascript:`, `data:`, `vbscript:`, `http:`, and malformed URLs.
 */
export function safeExternalUrl(
  raw: string | null | undefined,
  fallback?: string,
): string | null {
  if (!raw) return fallback ?? null;
  const trimmed = raw.trim();
  if (!trimmed) return fallback ?? null;
  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }
  return fallback ?? null;
}

/**
 * Strict `https:`-only validator for links opened in a new browser tab (`target="_blank"`).
 */
export function safeHttpsUrl(
  raw: string | null | undefined,
  fallback?: string,
): string | null {
  const valid = safeExternalUrl(raw, undefined);
  if (!valid) return fallback ?? null;
  return valid.startsWith("https://") ? valid : (fallback ?? null);
}

/** Keeps only ASCII digits for `https://wa.me/<digits>` URLs. */
export function sanitizeWaDigits(raw: string): string {
  return raw.replace(/\D+/g, "");
}

/** Keeps only an optional leading `+` and ASCII digits for `tel:` URIs. */
export function sanitizePhoneHref(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D+/g, "");
  return digits ? `${hasPlus ? "+" : ""}${digits}` : "";
}
