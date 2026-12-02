import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import HomeClient from "./HomeClient";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.home[locale];
  return buildPageMetadata({
    locale,
    path: "",
    title: copy.title,
    description: copy.description,
    keywords: copy.keywords,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return <HomeClient />;
}
