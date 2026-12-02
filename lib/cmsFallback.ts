type FallbackKey =
  | "aboutus"
  | "services"
  | "projects"
  | "carousels"
  | "testimonials"
  | "teams";

type FallbackPayload = Partial<Record<FallbackKey, unknown[]>>;

let cache: FallbackPayload | null = null;

async function loadFallback(): Promise<FallbackPayload> {
  if (cache) return cache;
  try {
    const res = await fetch("/cms/fallback.json", { cache: "force-cache" });
    if (!res.ok) return {};
    cache = (await res.json()) as FallbackPayload;
    return cache;
  } catch {
    return {};
  }
}

/** Prefer live API data; fall back to shipped CMS snapshot when API is empty/unreachable. */
export async function withCmsFallback<T>(
  key: FallbackKey,
  loader: () => Promise<T[]>,
): Promise<T[]> {
  try {
    const live = await loader();
    if (Array.isArray(live) && live.length > 0) return live;
  } catch {
    // continue to fallback
  }
  const fallback = await loadFallback();
  const rows = fallback[key];
  return Array.isArray(rows) ? (rows as T[]) : [];
}

export async function withCmsFallbackOne<T>(
  key: FallbackKey,
  loader: () => Promise<T | null>,
): Promise<T | null> {
  try {
    const live = await loader();
    if (live) return live;
  } catch {
    // continue to fallback
  }
  const fallback = await loadFallback();
  const rows = fallback[key];
  return Array.isArray(rows) && rows.length > 0 ? (rows[0] as T) : null;
}
