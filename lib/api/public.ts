import { baseAPI, unwrapList } from "@/lib/config";
import type { Project, Service } from "@/types";
import { readFile } from "fs/promises";
import path from "path";

const revalidate = 120;

type FallbackKey = "services" | "projects" | "aboutus" | "carousels" | "testimonials" | "teams";

async function readFallback<T>(key: FallbackKey): Promise<T[]> {
  try {
    const file = path.join(process.cwd(), "public", "cms", "fallback.json");
    const raw = await readFile(file, "utf8");
    const json = JSON.parse(raw) as Record<string, unknown>;
    const rows = json[key];
    return Array.isArray(rows) ? (rows as T[]) : [];
  } catch {
    return [];
  }
}

async function apiGet<T>(pathName: string): Promise<T | null> {
  try {
    const res = await fetch(`${baseAPI}${pathName}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getServices(): Promise<Service[]> {
  const data = await apiGet<Service[] | { results?: Service[] }>("/service/services/");
  const list = unwrapList(data);
  if (list.length > 0) return list;
  return readFallback<Service>("services");
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const live = await apiGet<Service>(`/service/services/slug/${encodeURIComponent(slug)}/`);
  if (live) return live;
  const all = await readFallback<Service>("services");
  return all.find((s) => s.slug === slug) || null;
}

export async function getProjects(): Promise<Project[]> {
  const data = await apiGet<Project[] | { results?: Project[] }>("/project/projects/");
  const list = unwrapList(data);
  if (list.length > 0) return list;
  return readFallback<Project>("projects");
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const live = await apiGet<Project>(`/project/projects/slug/${encodeURIComponent(slug)}/`);
  if (live) return live;
  const all = await readFallback<Project>("projects");
  return all.find((p) => p.slug === slug) || null;
}

export type BlogPost = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  featured_image?: string | null;
  featured_image_alt?: string;
  author_name?: string;
  status: string;
  published_at?: string | null;
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  og_image?: string | null;
  robots_index?: boolean;
  locale_status?: Record<string, string>;
  updated_at?: string;
};

export async function getBlogPosts(locale?: string): Promise<BlogPost[]> {
  const qs = locale ? `?locale=${encodeURIComponent(locale)}` : "";
  const data = await apiGet<BlogPost[] | { results?: BlogPost[] }>(`/blog/posts/${qs}`);
  return unwrapList(data);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  return apiGet<BlogPost>(`/blog/posts/${encodeURIComponent(slug)}/`);
}

export async function getSitemapData() {
  return apiGet<{
    indexing_enabled: boolean;
    services: { locale: string; slug: string; path: string; lastModified?: string }[];
    projects: { locale: string; slug: string; path: string; lastModified?: string }[];
    blog_posts: { locale: string; slug: string; path: string; lastModified?: string }[];
    pages: { locale: string; page_key: string; path: string; lastModified?: string }[];
  }>("/seo/sitemap-data/");
}

export async function getActiveRedirects() {
  const data = await apiGet<
    | { from_path: string; to_path: string; status_code: number }[]
    | { results?: { from_path: string; to_path: string; status_code: number }[] }
  >("/redirects/active/");
  return unwrapList(data);
}

export async function getSeoSettings() {
  return apiGet<Record<string, unknown>>("/seo/settings/");
}

export async function getSeoReport() {
  return apiGet<Record<string, unknown>>("/seo/report/");
}
