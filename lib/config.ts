export const baseAPI =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://127.0.0.1:8001';

/** Resolve media paths that may be relative or already absolute. */
export function mediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${baseAPI}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Normalize DRF list payloads that may be plain arrays or paginated. */
export function unwrapList<T>(data: T[] | { results?: T[] } | null | undefined): T[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  return [];
}
