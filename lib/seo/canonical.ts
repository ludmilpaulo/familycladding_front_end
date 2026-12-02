import { DEFAULT_LOCALE, LOCALES, SITE_URL, type SeoLocale } from "./config";

export function localePath(locale: string, path = ""): string {
  const clean = path.startsWith("/") ? path : path ? `/${path}` : "";
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export function absoluteUrl(locale: string, path = ""): string {
  return `${SITE_URL}${localePath(locale, path)}`;
}

export function hreflangAlternates(path = ""): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = absoluteUrl(locale, path);
  }
  languages["x-default"] = absoluteUrl(DEFAULT_LOCALE, path);
  languages["en-ZA"] = absoluteUrl("en", path);
  return languages;
}

export function normalizeLocale(locale?: string): SeoLocale {
  if (locale && (LOCALES as readonly string[]).includes(locale)) {
    return locale as SeoLocale;
  }
  return DEFAULT_LOCALE;
}
