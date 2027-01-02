import { NextResponse } from "next/server";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";

const BRAND_RE = /^[a-z0-9-]{1,64}$/;
const FILE_RE = /^[a-zA-Z0-9_-]{1,128}\.(webp|png|jpg|jpeg)$/;
const BASE_DIR = path.resolve(process.cwd(), "product-images");

const MIME_BY_EXT: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

/**
 * Hardened local image resolver: /img/{brandSlug}/{file}
 * Enforces strict segment/extension allowlists, canonical path containment,
 * symlink-safe realpath checks, and nosniff headers.
 */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ brand: string; file: string }> },
) {
  const { brand, file } = await ctx.params;

  // 1) Strict allowlist rejects "..", "/", "\\", null bytes, dotfiles, and non-image extensions
  if (!BRAND_RE.test(brand) || !FILE_RE.test(file)) {
    return new NextResponse("Bad request", {
      status: 400,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  }

  // 2) Canonical path.resolve containment check
  const candidate = path.resolve(BASE_DIR, brand, file);
  if (!candidate.startsWith(BASE_DIR + path.sep)) {
    return new NextResponse("Bad request", {
      status: 400,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  }

  const ext = file.slice(file.lastIndexOf(".") + 1).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return new NextResponse("Bad request", {
      status: 400,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  }

  try {
    // 3) Symlink-safe realpath containment check
    const [realBase, realTarget] = await Promise.all([
      realpath(BASE_DIR),
      realpath(candidate),
    ]);
    if (!realTarget.startsWith(realBase + path.sep)) {
      return new NextResponse("Forbidden", {
        status: 403,
        headers: { "X-Content-Type-Options": "nosniff" },
      });
    }

    const buf = await readFile(realTarget);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  }
}
