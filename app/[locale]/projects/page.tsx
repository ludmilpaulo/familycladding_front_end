import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import ProjectsClient from "./ProjectsClient";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.projects[locale];
  return buildPageMetadata({
    locale,
    path: "/projects",
    title: copy.title,
    description: copy.description,
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return <ProjectsClient />;
}
