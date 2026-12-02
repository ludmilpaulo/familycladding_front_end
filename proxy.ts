import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  // Filled at build/runtime via env optional map; CMS redirects preferred.
};

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const fullPath = `${pathname}${search}`;

  // Never locale-prefix admin/client/api assets
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Legacy serviceDetails?id=N — try CMS redirects via edge-safe static map first
  if (pathname === "/serviceDetails" || pathname === "/serviceDetails/") {
    const id = request.nextUrl.searchParams.get("id");
    if (id && LEGACY_SERVICE_REDIRECTS[id]) {
      return NextResponse.redirect(
        new URL(LEGACY_SERVICE_REDIRECTS[id], request.url),
        301,
      );
    }
    // Soft fallback: list page until slug map known
    if (id) {
      return NextResponse.redirect(new URL(`/en/services?fromId=${id}`, request.url), 302);
    }
    return NextResponse.redirect(new URL("/en/services", request.url), 301);
  }

  if (pathname === "/testimonial" || pathname === "/testimonial/") {
    return NextResponse.redirect(new URL("/en/review", request.url), 301);
  }

  // Attempt live redirect lookup for exact path matches (best-effort, short timeout)
  try {
    const api =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") &&
      !/^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/i.test(
        process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, ""),
      )
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")
        : process.env.NODE_ENV === "production"
          ? "https://lopes.pythonanywhere.com"
          : "http://127.0.0.1:8001";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 400);
    const res = await fetch(`${api}/redirects/active/`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const rules = Array.isArray(data) ? data : data.results || [];
      const match = rules.find(
        (r: { from_path: string; to_path: string; status_code: number }) =>
          r.from_path === fullPath || r.from_path === pathname,
      );
      if (match?.to_path) {
        const target = match.to_path.startsWith("http")
          ? match.to_path
          : new URL(match.to_path, request.url).toString();
        return NextResponse.redirect(target, match.status_code || 301);
      }
    }
  } catch {
    // ignore redirect API failures
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
