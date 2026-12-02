export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://familycladding.co.za";

export const SITE_NAME = "Family Cladding";

export const LOCALES = ["en", "pt", "fr", "es"] as const;
export type SeoLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: SeoLocale = "en";

export const LOCALE_TO_OG: Record<SeoLocale, string> = {
  en: "en_ZA",
  pt: "pt_PT",
  fr: "fr_FR",
  es: "es_ES",
};

export const LOCALE_HTML_LANG: Record<SeoLocale, string> = {
  en: "en-ZA",
  pt: "pt",
  fr: "fr",
  es: "es",
};

export function isIndexingEnabled(): boolean {
  if (process.env.SEO_INDEXING === "false") return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  if (process.env.NODE_ENV !== "production" && process.env.SEO_INDEXING !== "true") {
    return false;
  }
  return true;
}

export const DEFAULT_OG_IMAGE = "/og/og-default.jpg";
