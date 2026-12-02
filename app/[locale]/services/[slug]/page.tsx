import type { Metadata } from "next";
import CmsImage from "@/components/CmsImage";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getServiceBySlug, getServices } from "@/lib/api/public";
import { mediaUrl } from "@/lib/config";
import { absoluteUrl, normalizeLocale } from "@/lib/seo/canonical";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { serviceSchema, webPageSchema } from "@/lib/seo/jsonld";
import { displayServiceTitle } from "@/lib/services/display";

export async function generateStaticParams() {
  try {
    const services = await getServices();
    return services
      .filter((s) => s.slug)
      .flatMap((s) =>
        ["en", "pt", "fr", "es"].map((locale) => ({ locale, slug: s.slug as string })),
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
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  const localeSeo = service.locale_seo?.[locale];
  const title =
    localeSeo?.seo_title || service.seo_title || displayServiceTitle(service.title);
  const description =
    localeSeo?.meta_description ||
    service.meta_description ||
    `Professional ${displayServiceTitle(service.title)} from Family Cladding — Cape Town and international projects.`;
  const image = mediaUrl(service.og_image || service.logo) || undefined;
  return buildPageMetadata({
    locale,
    path: `/services/${slug}`,
    title,
    description,
    image,
    index: service.robots_index !== false && (service.locale_status?.[locale] || "ready") === "ready",
    follow: service.robots_follow !== false,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }> | { locale: string; slug: string };
}) {
  const { locale: raw, slug } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  setRequestLocale(locale);
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const title = displayServiceTitle(service.title);
  const image = mediaUrl(service.og_image || service.logo);
  const url = absoluteUrl(locale, `/services/${slug}`);
  const plain = (service.meta_description || "").trim() || title;

  return (
    <div className="bg-stone-sheen min-h-screen">
      <JsonLd
        data={[
          webPageSchema({ name: title, description: plain, url, locale }),
          serviceSchema({
            name: title,
            description: plain,
            url,
            image: image || undefined,
          }),
        ]}
      />
      <section className="page-hero pt-28">
        <div className="page-hero-inner !pt-10 !pb-12">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: title },
            ]}
          />
          <p className="eyebrow">Service</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            {title}
          </h1>
          {service.meta_description ? (
            <p className="mt-5 text-white/75 text-lg max-w-2xl">{service.meta_description}</p>
          ) : null}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 prose prose-neutral max-w-none">
            <div dangerouslySetInnerHTML={{ __html: service.description || "" }} />
          </div>
          <aside className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[var(--border-soft)] bg-neutral-200">
              {image ? (
                <CmsImage
                  src={image}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width:1024px) 100vw, 40vw"
                  priority
                />
              ) : null}
            </div>
            <div className="mt-6 rounded-sm border border-[var(--border-soft)] bg-white/90 p-6 shadow-soft">
              <p className="font-display text-2xl text-brand-ink">Ready to specify this finish?</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Share drawings or site photos and we will advise on materials, detailing and programme.
              </p>
              <Link href="/contact" className="btn-accent mt-5 inline-flex">
                Request a quote
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
