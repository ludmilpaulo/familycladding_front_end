import type { Metadata } from "next";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.privacy[locale];
  return buildPageMetadata({
    locale,
    path: "/privacy",
    title: copy.title,
    description: copy.description,
  });
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
