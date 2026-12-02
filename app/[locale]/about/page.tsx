import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import AboutClient from "./AboutClient";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.about[locale];
  return buildPageMetadata({
    locale,
    path: "/about",
    title: copy.title,
    description: copy.description,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return <AboutClient />;
}
