# SEO Audit & QA Checklist

Use this checklist against a **production build** (`next build` + `next start`) with `SEO_INDEXING=true`.

## Technical

- [ ] `/robots.txt` allows public routes and disallows `/admin/`, `/client/`
- [ ] `/sitemap.xml` lists English static pages and published slug URLs
- [ ] Staging/preview returns `noindex` when `SEO_INDEXING` is not `true`
- [ ] `/en/...` routes resolve; bare `/` redirects into default locale
- [ ] Legacy `/serviceDetails?id=` and `/testimonial` redirect correctly
- [ ] `/admin/*` and `/client/*` send `noindex`
- [ ] `/en/review` is `noindex`

## Metadata

- [ ] Unique `<title>` and meta description on home, about, services, projects, contact, FAQ, blog, privacy, terms
- [ ] Service and project detail pages use `generateMetadata` with slug canonicals
- [ ] Open Graph + Twitter cards show title, description, 1200×630 image
- [ ] `hreflang` alternates present for en/pt/fr/es + x-default
- [ ] Canonical URLs use `https://familycladding.co.za`

## Structured data

- [ ] Organization / LocalBusiness / WebSite present sitewide
- [ ] FAQPage valid on FAQ
- [ ] Service schema on service details
- [ ] BlogPosting on published articles
- [ ] BreadcrumbList on detail pages
- [ ] Rich Results Test: no critical errors

## Content & URLs

- [ ] Public URLs lowercase and hyphenated (no `?id=` for services)
- [ ] Internal links point to slug routes
- [ ] Images have meaningful alt text on key templates
- [ ] Non-ready locales omitted from sitemap

## Performance / CWV (Lighthouse / PageSpeed)

- [ ] LCP hero uses `next/image` with `priority` where appropriate
- [ ] Below-fold images lazy-loaded
- [ ] No major CLS from unsized media
- [ ] Marketing pages remain usable on mobile

## Analytics

- [ ] GA4 and/or GTM scripts load when env IDs are set
- [ ] Search Console verification meta present when configured
- [ ] Sitemap submitted in GSC and Bing Webmaster Tools

## Evidence log

| Check | Date | Result | Notes |
|-------|------|--------|-------|
| Production build | | | |
| robots.txt | | | |
| sitemap.xml | | | |
| Rich Results Test | | | |
| Lighthouse mobile | | | |
| GSC sitemap submit | | | |

## Disclaimer

This audit confirms technical readiness. Rankings depend on content quality, competition, links and ongoing optimisation—not technical setup alone.
