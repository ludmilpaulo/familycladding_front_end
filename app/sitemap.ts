import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/api/public";
import { LOCALES, SITE_URL } from "@/lib/seo/config";

const STATIC_PATHS = [
  "",
  "/about",
  "/services",
  "/projects",
  "/contact",
  "/faq",
  "/blog",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // Always include English static pages; other locales only when CMS marks ready
  for (const path of STATIC_PATHS) {
    const languages: Record<string, string> = {};
    for (const locale of LOCALES) {
      languages[locale] = `${SITE_URL}/${locale}${path}`;
    }
    languages["x-default"] = `${SITE_URL}/en${path}`;

    // Default: English always indexed for static shell
    entries.push({
      url: `${SITE_URL}/en${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : path === "/services" || path === "/projects" ? 0.9 : 0.7,
      alternates: { languages },
    });
  }

  try {
    const data = await getSitemapData();
    if (!data || data.indexing_enabled === false) {
      return entries;
    }

    const dynamic = [...(data.services || []), ...(data.projects || []), ...(data.blog_posts || [])];
    for (const item of dynamic) {
      if (!item.path) continue;
      entries.push({
        url: `${SITE_URL}${item.path}`,
        lastModified: item.lastModified ? new Date(item.lastModified) : now,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }

    for (const page of data.pages || []) {
      if (page.locale === "en") continue; // already added as static
      entries.push({
        url: `${SITE_URL}${page.path}`,
        lastModified: page.lastModified ? new Date(page.lastModified) : now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // API offline — static English sitemap still valid
  }

  return entries;
}
