"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import SerpPreview from "@/components/seo/SerpPreview";
import SocialPreview from "@/components/seo/SocialPreview";
import { adminFetch } from "@/lib/adminAPI";
import { SITE_URL } from "@/lib/seo/config";

type Post = {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: "draft" | "published";
  seo_title: string;
  meta_description: string;
  focus_keyword: string;
  featured_image_alt: string;
  author_name: string;
  robots_index: boolean;
  robots_follow: boolean;
};

const empty: Post = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  status: "draft",
  seo_title: "",
  meta_description: "",
  focus_keyword: "",
  featured_image_alt: "",
  author_name: "Family Cladding",
  robots_index: true,
  robots_follow: true,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState<Post>(empty);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    adminFetch("/blog/posts/")
      .then((r) => r.json())
      .then((data) => setPosts(Array.isArray(data) ? data : data.results || []))
      .catch((e) => setMessage(e.message));

  useEffect(() => {
    load();
  }, []);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    if (!form.title.trim()) errors.push("Title is required");
    if (form.status === "published") {
      if (!form.seo_title.trim()) errors.push("SEO title required to publish");
      if (!form.meta_description.trim()) errors.push("Meta description required to publish");
      if (!form.slug.trim()) errors.push("Slug required to publish");
    }
    return errors;
  }, [form]);

  const save = async () => {
    if (validationErrors.length) {
      setMessage(validationErrors.join(". "));
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.title),
        locale_status: { en: "ready", pt: "draft", fr: "draft", es: "draft" },
      };
      const path = form.id ? `/blog/posts/id/${form.id}/` : "/blog/posts/";
      const res = await adminFetch(path, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Unable to save post");
      setForm(empty);
      await load();
      setMessage("Post saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display text-brand-ink">Blog & article SEO</h1>
          <p className="text-slate-600 mt-1">
            Create educational content with full SEO controls and publish validation.
          </p>
        </div>

        {message ? <p className="text-sm text-brand-gold-deep">{message}</p> : null}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-soft space-y-3">
            <h2 className="font-display text-2xl">{form.id ? "Edit post" : "New post"}</h2>
            {(
              [
                ["title", "Title"],
                ["slug", "URL slug"],
                ["seo_title", "SEO title"],
                ["meta_description", "Meta description"],
                ["focus_keyword", "Focus keyword"],
                ["featured_image_alt", "Featured image alt"],
                ["author_name", "Author"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-sm">
                <span className="text-slate-600">{label}</span>
                <input
                  className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                  value={String(form[key] || "")}
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((f) => ({
                      ...f,
                      [key]: value,
                      ...(key === "title" && !f.id && !f.slug ? { slug: slugify(value) } : {}),
                    }));
                  }}
                />
              </label>
            ))}
            <label className="block text-sm">
              <span className="text-slate-600">Excerpt</span>
              <textarea
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2 min-h-[80px]"
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600">Body (HTML)</span>
              <textarea
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2 min-h-[160px] font-mono text-xs"
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              />
            </label>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="inline-flex items-center gap-2">
                Status
                <select
                  className="border border-slate-200 rounded-sm px-2 py-1"
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, status: e.target.value as Post["status"] }))
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.robots_index}
                  onChange={(e) => setForm((f) => ({ ...f, robots_index: e.target.checked }))}
                />
                Index
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.robots_follow}
                  onChange={(e) => setForm((f) => ({ ...f, robots_follow: e.target.checked }))}
                />
                Follow
              </label>
            </div>
            {validationErrors.length ? (
              <ul className="text-sm text-red-700 list-disc pl-5">
                {validationErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            ) : null}
            <div className="flex gap-2">
              <button type="button" className="btn-accent" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save post"}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setForm(empty)}>
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <SerpPreview
              title={form.seo_title || form.title}
              description={form.meta_description || form.excerpt}
              url={`${SITE_URL}/en/blog/${form.slug || "article-slug"}`}
            />
            <SocialPreview
              title={form.seo_title || form.title}
              description={form.meta_description || form.excerpt}
              image="/og/og-default.jpg"
            />
            <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-soft">
              <h3 className="font-display text-xl mb-3">Existing posts</h3>
              <ul className="space-y-2 text-sm">
                {posts.map((post) => (
                  <li key={post.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2">
                    <div>
                      <p className="font-medium">{post.title}</p>
                      <p className="text-slate-500">
                        /{post.slug} · {post.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-brand-gold-deep underline"
                      onClick={() => setForm({ ...empty, ...post })}
                    >
                      Edit
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
