import type { MetadataRoute } from "next";
import { SYSTEMS } from "@/data/systems";
import { BRANDS_ORDERED, brandCanonicalHref } from "@/lib/brands";
import { getBlogPosts } from "@/lib/cms";
import { site } from "@/lib/site";

// Regenerated daily via ISR; pulls dynamic blog posts from CMS with safe fallback.
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const posts = await getBlogPosts();
  const now = new Date();

  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/systems`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/brands`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/distribution`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/showroom`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...BRANDS_ORDERED.map((b) => ({
      url: `${base}${brandCanonicalHref(b.slug)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...SYSTEMS.map((s) => ({
      url: `${base}/systems/${s.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
