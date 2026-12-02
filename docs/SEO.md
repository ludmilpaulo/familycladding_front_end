# Family Cladding SEO Administration Guide

This document explains how administrators manage SEO for the Family Cladding platform.

## Goals

The SEO system provides:

- Unique metadata and Open Graph/Twitter cards for public pages
- Locale-aware URLs (`/en`, `/pt`, `/fr`, `/es`) with hreflang alternates
- Slug-based service, project and blog URLs
- Dynamic `sitemap.xml` and `robots.txt`
- JSON-LD structured data (Organization, LocalBusiness, WebSite, Service, FAQPage, BlogPosting, BreadcrumbList)
- GA4 / GTM hooks and Search Console / Bing verification tags
- An admin SEO dashboard with completeness reporting

**Important:** SEO foundations improve discoverability over time. They do **not** guarantee first-page rankings.

## Environment variables

Configure in hosting (and copy from `.env.example`):

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (default `https://familycladding.co.za`) |
| `NEXT_PUBLIC_API_URL` | Django API origin |
| `SEO_INDEXING` | `true` to allow indexing; staging/local should stay `false` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 measurement ID |
| `NEXT_PUBLIC_GTM_ID` | Optional Google Tag Manager ID |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console HTML tag token |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Bing Webmaster verification token |

## Locales and translation policy

- Supported locales: English (default), Portuguese, French, Spanish.
- UI chrome is translated via `messages/*.json`.
- CMS entities use `locale_status` (`ready` / `draft`).
- **Only `ready` locale variants are included in the sitemap.**
- Do not publish machine-only translations. Mark a locale ready only after professional review.

## Admin areas

| Path | Use |
|------|-----|
| `/admin/seo` | Global settings, completeness report, webmaster links |
| `/admin/blog` | Blog posts with SEO fields, SERP/social preview, publish validation |
| `/admin/redirects` | 301/302 redirect rules |
| `/admin/services` | Service content (SEO fields also available via API/Django admin) |
| `/admin/projects` | Project content |

### Publishing checklist

Before publishing a blog post or marking a locale ready:

1. Unique SEO title (~50–60 characters)
2. Unique meta description (~140–155 characters) with a clear value proposition
3. Clean hyphenated slug
4. Focus keyword used naturally in title/body
5. Featured image with descriptive alt text
6. Indexing enabled only when content is final

## Search Console & Bing

1. Deploy production with `SEO_INDEXING=true`.
2. Add verification tokens via env vars (or Site SEO settings).
3. In Google Search Console, add the domain/URL property.
4. Submit `https://familycladding.co.za/sitemap.xml`.
5. In Bing Webmaster Tools, import from Google or verify and submit the same sitemap.

## Structured data

Implemented in the Next.js app:

- Global Organization + LocalBusiness + WebSite
- FAQPage on `/faq`
- Service schema on service detail pages
- BlogPosting on articles
- BreadcrumbList via the Breadcrumbs component

Validate with [Rich Results Test](https://search.google.com/test/rich-results) after deploy.

## Redirects

Legacy paths such as `/serviceDetails?id=` and `/testimonial` are redirected. Additional rules can be managed in `/admin/redirects`. Prefer 301 for permanent moves.

## Monitoring

Track in GA4/GSC:

- Organic sessions, countries, languages
- Landing pages, CTR, average position
- Contact/quote conversions (`quote_cta_click`, `phone_click`, form submits)

Use `/admin/seo` completeness cards to find missing titles, descriptions and duplicate titles.
