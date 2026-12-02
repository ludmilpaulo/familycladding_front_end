import type { Metadata } from "next";
import CmsImage from "@/components/CmsImage";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/api/public";
import { mediaUrl } from "@/lib/config";
import { absoluteUrl, normalizeLocale } from "@/lib/seo/canonical";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema } from "@/lib/seo/jsonld";

export async function generateStaticParams() {
  try {
    const posts = await getBlogPosts();
    return posts
      .filter((p) => p.slug)
      .flatMap((p) =>
        ["en", "pt", "fr", "es"].map((locale) => ({ locale, slug: p.slug })),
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
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  return buildPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: post.seo_title || post.title,
    description: post.meta_description || post.excerpt || post.title,
    image: mediaUrl(post.og_image || post.featured_image) || undefined,
    type: "article",
    publishedTime: post.published_at || undefined,
    modifiedTime: post.updated_at,
    authors: [post.author_name || "Family Cladding"],
    index: post.robots_index !== false && (post.locale_status?.[locale] || "ready") === "ready",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }> | { locale: string; slug: string };
}) {
  const { locale: raw, slug } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  setRequestLocale(locale);
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const url = absoluteUrl(locale, `/blog/${slug}`);
  const image = mediaUrl(post.featured_image || post.og_image);

  return (
    <article className="bg-stone-sheen min-h-screen">
      <JsonLd
        data={blogPostingSchema({
          title: post.title,
          description: post.meta_description || post.excerpt || post.title,
          url,
          image: image || undefined,
          datePublished: post.published_at || undefined,
          dateModified: post.updated_at,
          authorName: post.author_name,
        })}
      />
      <section className="page-hero pt-28">
        <div className="page-hero-inner !pt-10 !pb-12">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: "Home", href: "/" },
              { label: "Insights", href: "/blog" },
              { label: post.title },
            ]}
          />
          <p className="eyebrow">Article</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-4xl">
            {post.title}
          </h1>
          <p className="mt-4 text-white/70 text-sm">
            {post.author_name || "Family Cladding"}
            {post.published_at
              ? ` · ${new Date(post.published_at).toLocaleDateString(locale)}`
              : ""}
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-3xl">
          {image ? (
            <div className="relative aspect-[16/9] mb-10 overflow-hidden rounded-sm border border-[var(--border-soft)]">
              <CmsImage
                src={image}
                alt={post.featured_image_alt || post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width:768px) 100vw, 768px"
              />
            </div>
          ) : null}
          {post.excerpt ? (
            <p className="text-xl text-[var(--text-secondary)] mb-8 leading-relaxed">{post.excerpt}</p>
          ) : null}
          <div
            className="prose prose-neutral max-w-none"
            dangerouslySetInnerHTML={{ __html: post.body || "" }}
          />
        </div>
      </section>
    </article>
  );
}
