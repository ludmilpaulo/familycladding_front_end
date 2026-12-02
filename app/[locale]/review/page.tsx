import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import ReviewClient from "./ReviewClient";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.review[locale];
  return buildPageMetadata({
    locale,
    path: "/review",
    title: copy.title,
    description: copy.description,
    index: false,
    follow: false,
  });
}

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return <ReviewClient />;
}
