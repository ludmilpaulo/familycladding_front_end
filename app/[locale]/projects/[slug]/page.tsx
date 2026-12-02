import type { Metadata } from "next";
import CmsImage from "@/components/CmsImage";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getProjectBySlug, getProjects } from "@/lib/api/public";
import { mediaUrl } from "@/lib/config";
import { absoluteUrl, normalizeLocale } from "@/lib/seo/canonical";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { webPageSchema } from "@/lib/seo/jsonld";

export async function generateStaticParams() {
  try {
    const projects = await getProjects();
    return projects
      .filter((p) => p.slug)
      .flatMap((p) =>
        ["en", "pt", "fr", "es"].map((locale) => ({ locale, slug: p.slug as string })),
      );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }> | { locale: string; slug: string };
}): Promise<Metadata> {
  const { locale: raw, slug } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  const title = project.seo_title || project.name;
  const description =
    project.meta_description ||
    project.description?.slice(0, 155) ||
    `${project.name} — Family Cladding project gallery.`;
  const image = mediaUrl(project.og_image || project.pictures?.[0]?.image) || undefined;
  return buildPageMetadata({
    locale,
    path: `/projects/${slug}`,
    title,
    description,
    image,
    index: project.robots_index !== false && (project.locale_status?.[locale] || "ready") === "ready",
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }> | { locale: string; slug: string };
}) {
  const { locale: raw, slug } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  setRequestLocale(locale);
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const url = absoluteUrl(locale, `/projects/${slug}`);
  const hero = mediaUrl(project.pictures?.[0]?.image);

  return (
    <div className="bg-stone-sheen min-h-screen">
      <JsonLd
        data={webPageSchema({
          name: project.name,
          description: project.meta_description || project.description,
          url,
          locale,
        })}
      />
      <section className="page-hero pt-28">
        <div className="page-hero-inner !pt-10 !pb-12">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: "Home", href: "/" },
              { label: "Projects", href: "/projects" },
              { label: project.name },
            ]}
          />
          <p className="eyebrow">Project</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            {project.name}
          </h1>
          <p className="mt-4 text-white/70 text-sm">
            {project.start_date} — {project.end_date}
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom space-y-10">
          {hero ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-sm border border-[var(--border-soft)] bg-neutral-200">
              <CmsImage
                src={hero}
                alt={project.name}
                fill
                priority
                className="object-cover"
                sizes="100vw"
              />
            </div>
          ) : null}
          <p className="text-lg text-[var(--text-secondary)] max-w-3xl leading-relaxed whitespace-pre-line">
            {project.description}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(project.pictures || []).slice(1).map((pic, index) => {
              const src = mediaUrl(pic.image);
              if (!src) return null;
              return (
                <div
                  key={`${pic.image}-${index}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[var(--border-soft)] bg-neutral-200"
                >
                  <CmsImage
                    src={src}
                    alt={`${project.name} photo ${index + 2}`}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                    loading="lazy"
                  />
                </div>
              );
            })}
          </div>
          <Link href="/contact" className="btn-accent inline-flex">
            Discuss a similar project
          </Link>
        </div>
      </section>
    </div>
  );
}
