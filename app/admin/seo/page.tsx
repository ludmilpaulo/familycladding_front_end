"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";
import SerpPreview from "@/components/seo/SerpPreview";
import SocialPreview from "@/components/seo/SocialPreview";
import { adminFetch, adminEndpoints } from "@/lib/adminAPI";
import { SITE_URL } from "@/lib/seo/config";

type Settings = {
  site_name?: string;
  default_title_template?: string;
  default_meta_description?: string;
  google_site_verification?: string;
  bing_site_verification?: string;
  ga_measurement_id?: string;
  gtm_id?: string;
  indexing_enabled?: boolean;
  include_blog_in_sitemap?: boolean;
  include_services_in_sitemap?: boolean;
  include_projects_in_sitemap?: boolean;
  require_seo_on_publish?: boolean;
};

export default function AdminSeoPage() {
  const [settings, setSettings] = useState<Settings>({});
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      adminFetch("/seo/settings/").then((r) => r.json()),
      adminFetch("/seo/report/").then((r) => r.json()),
    ])
      .then(([s, r]) => {
        setSettings(s || {});
        setReport(r || null);
      })
      .catch((err) => setMessage(err.message || "Failed to load SEO data"));
  }, []);

  const missingCount = useMemo(() => {
    if (!report) return 0;
    const services = report.services as { missing_seo_title?: number; missing_meta_description?: number };
    const projects = report.projects as { missing_seo_title?: number; missing_meta_description?: number };
    const posts = report.blog_posts as { missing_seo_title?: number; missing_meta_description?: number };
    return (
      (services?.missing_seo_title || 0) +
      (services?.missing_meta_description || 0) +
      (projects?.missing_seo_title || 0) +
      (projects?.missing_meta_description || 0) +
      (posts?.missing_seo_title || 0) +
      (posts?.missing_meta_description || 0)
    );
  }, [report]);

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await adminFetch("/seo/settings/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Save failed");
      setSettings(await res.json());
      setMessage("SEO settings saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display text-brand-ink">SEO management</h1>
            <p className="text-slate-600 mt-1">
              Global metadata, indexing controls, completeness and performance links.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/blog" className="btn-secondary !py-2 !px-4 text-sm">
              Blog SEO
            </Link>
            <Link href="/admin/redirects" className="btn-secondary !py-2 !px-4 text-sm">
              Redirects
            </Link>
            <Link href="/admin/services" className="btn-secondary !py-2 !px-4 text-sm">
              Services
            </Link>
          </div>
        </div>

        {message ? <p className="text-sm text-brand-gold-deep">{message}</p> : null}

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-slate-500">Missing SEO fields</p>
            <p className="text-3xl font-display mt-2">{missingCount}</p>
          </div>
          <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-slate-500">Duplicate titles</p>
            <p className="text-3xl font-display mt-2">
              {Array.isArray(report?.duplicate_seo_titles)
                ? (report?.duplicate_seo_titles as string[]).length
                : 0}
            </p>
          </div>
          <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-slate-500">Indexing</p>
            <p className="text-3xl font-display mt-2">
              {settings.indexing_enabled === false ? "Off" : "On"}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-soft space-y-4">
            <h2 className="font-display text-2xl">Site settings</h2>
            {(
              [
                ["site_name", "Site name"],
                ["default_title_template", "Title template"],
                ["default_meta_description", "Default meta description"],
                ["google_site_verification", "Google site verification"],
                ["bing_site_verification", "Bing site verification"],
                ["ga_measurement_id", "GA4 measurement ID"],
                ["gtm_id", "GTM container ID"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-sm">
                <span className="text-slate-600">{label}</span>
                <input
                  className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                  value={(settings[key] as string) || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                />
              </label>
            ))}
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {(
                [
                  ["indexing_enabled", "Allow indexing"],
                  ["include_services_in_sitemap", "Services in sitemap"],
                  ["include_projects_in_sitemap", "Projects in sitemap"],
                  ["include_blog_in_sitemap", "Blog in sitemap"],
                  ["require_seo_on_publish", "Require SEO on publish"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(settings[key])}
                    onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))}
                  />
                  {label}
                </label>
              ))}
            </div>
            <button type="button" className="btn-accent" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save settings"}
            </button>
          </div>

          <div className="space-y-4">
            <SerpPreview
              title={settings.site_name || "Family Cladding"}
              description={settings.default_meta_description || ""}
              url={SITE_URL}
            />
            <SocialPreview
              title={settings.site_name || "Family Cladding"}
              description={settings.default_meta_description || ""}
              image="/og/og-default.jpg"
            />
            <div className="rounded-sm border border-slate-200 bg-white p-5 shadow-soft space-y-2 text-sm">
              <h3 className="font-display text-xl">Performance & webmaster tools</h3>
              <a
                className="block text-brand-gold-deep underline"
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noreferrer"
              >
                Open Google Search Console
              </a>
              <a
                className="block text-brand-gold-deep underline"
                href="https://analytics.google.com/"
                target="_blank"
                rel="noreferrer"
              >
                Open Google Analytics 4
              </a>
              <a
                className="block text-brand-gold-deep underline"
                href="https://www.bing.com/webmasters"
                target="_blank"
                rel="noreferrer"
              >
                Open Bing Webmaster Tools
              </a>
              <p className="text-slate-500 pt-2">
                Submit sitemap: <code>{SITE_URL}/sitemap.xml</code>
              </p>
              <p className="text-slate-500">
                Services API: <code>{adminEndpoints.services}</code>
              </p>
            </div>
          </div>
        </div>

        {report ? (
          <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="font-display text-2xl mb-4">Completeness report</h2>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              {(["services", "projects", "blog_posts"] as const).map((key) => {
                const block = report[key] as {
                  count?: number;
                  missing_seo_title?: number;
                  missing_meta_description?: number;
                  missing_slug?: number;
                };
                return (
                  <div key={key} className="border border-slate-100 rounded-sm p-4">
                    <p className="uppercase tracking-wide text-xs text-slate-500">{key}</p>
                    <p className="mt-2">Items: {block?.count ?? 0}</p>
                    <p>Missing titles: {block?.missing_seo_title ?? 0}</p>
                    <p>Missing descriptions: {block?.missing_meta_description ?? 0}</p>
                    <p>Missing slugs: {block?.missing_slug ?? 0}</p>
                  </div>
                );
              })}
            </div>
            {Array.isArray(report.duplicate_seo_titles) &&
            (report.duplicate_seo_titles as string[]).length > 0 ? (
              <div className="mt-4">
                <p className="font-semibold text-sm">Duplicate SEO titles</p>
                <ul className="list-disc pl-5 text-sm text-slate-600 mt-1">
                  {(report.duplicate_seo_titles as string[]).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
