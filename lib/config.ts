const LOCAL_API = "http://127.0.0.1:8001";
const PRODUCTION_API = "https://lopes.pythonanywhere.com";

function resolveApiBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (fromEnv) {
    // Never ship a localhost API URL to the public Vercel site.
    if (
      process.env.NODE_ENV === "production" &&
      /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/i.test(fromEnv)
    ) {
      return PRODUCTION_API;
    }
    return fromEnv;
  }
  return process.env.NODE_ENV === "production" ? PRODUCTION_API : LOCAL_API;
}

export const baseAPI = resolveApiBase();

/** Rewrite absolute localhost media URLs to the active API host. */
function rewriteLocalhost(url: string): string {
  return url.replace(/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i, baseAPI);
}

/** Resolve media paths that may be relative or already absolute. */
export function mediaUrl(path?: string | null): string {
  if (!path) return "";
  let url = String(path).trim();
  if (!url) return "";
  url = rewriteLocalhost(url);
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("//")) return `https:${url}`;
  return `${baseAPI}${url.startsWith("/") ? url : `/${url}`}`;
}

/** Normalize DRF list payloads that may be plain arrays or paginated. */
export function unwrapList<T>(data: T[] | { results?: T[] } | null | undefined): T[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  return [];
}
