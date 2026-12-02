import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import ContactClient from "./ContactClient";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.contact[locale];
  return buildPageMetadata({
    locale,
    path: "/contact",
    title: copy.title,
    description: copy.description,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return <ContactClient />;
}
