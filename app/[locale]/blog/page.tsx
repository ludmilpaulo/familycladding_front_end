import type { Metadata } from "next";
import CmsImage from "@/components/CmsImage";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { getBlogPosts } from "@/lib/api/public";
import { mediaUrl } from "@/lib/config";
import { normalizeLocale } from "@/lib/seo/canonical";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.blog[locale];
  return buildPageMetadata({
    locale,
    path: "/blog",
    title: copy.title,
    description: copy.description,
  });
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  setRequestLocale(locale);
  const posts = await getBlogPosts(locale);

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28">
        <div className="page-hero-inner !pt-10 !pb-12">
          <Breadcrumbs
            locale={locale}
            items={[{ label: "Home", href: "/" }, { label: "Insights" }]}
          />
          <p className="eyebrow">Insights</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Cladding guides and project insights
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Practical articles on stone cladding, façade materials and project planning from the
            Family Cladding team.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.length === 0 ? (
            <p className="text-[var(--text-secondary)] col-span-full">
              New articles are on the way. Explore our{" "}
              <Link href="/services" className="text-brand-gold-deep underline">
                services
              </Link>{" "}
              in the meantime.
            </p>
          ) : (
            posts.map((post) => {
              const image = mediaUrl(post.featured_image || post.og_image);
              return (
                <article
                  key={post.id}
                  className="rounded-sm border border-[var(--border-soft)] bg-white shadow-soft overflow-hidden flex flex-col"
                >
                  <Link href={`/blog/${post.slug}`} className="flex flex-col h-full">
                    <div className="relative h-48 bg-neutral-200">
                      {image ? (
                        <CmsImage
                          src={image}
                          alt={post.featured_image_alt || post.title}
                          fill
                          className="object-cover"
                          sizes="(max-width:768px) 100vw, 33vw"
                        />
                      ) : null}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h2 className="font-display text-2xl text-brand-ink leading-tight">
                        {post.title}
                      </h2>
                      <p className="mt-3 text-sm text-[var(--text-secondary)] flex-1">
                        {post.excerpt || post.meta_description}
                      </p>
                      <span className="mt-4 text-sm font-semibold text-brand-ink">Read article →</span>
                    </div>
                  </Link>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
