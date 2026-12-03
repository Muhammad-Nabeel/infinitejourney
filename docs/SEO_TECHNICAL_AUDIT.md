# Website Technical & SEO Audit

Dec 1, 2026 · @Nabeel

## Summary

The site is a **Next.js 16 (App Router) project with React 19 and TypeScript**, not a plain React app. It lives in the `web/` folder of the `infinitejourney` repository and deploys to Netlify with `@netlify/plugin-nextjs`. The old static HTML site is kept in `infinite journey/` but is no longer deployed.

**The attached "SEO Work Summary" does not describe this codebase.** It names the "EasyTrip" site, an Admin → SEO screen, `buildMetadata()`, `seo-copy.ts`, `/llms.txt`, insurance pages and work from April to November 2026. None of these exist here. This repository is "Infinite Journey" (DHA Lahore), has 11 commits, and the Next.js site was added on 29 November 2026. Treat the summary as a target list, not as a record of what is live.

Overall, the foundations are good: unique titles and descriptions on every page, canonical and hreflang tags, a generated sitemap and robots.txt, 301 redirects from the old HTML URLs, `next/image` everywhere, and JSON-LD for the agency, breadcrumbs, FAQs, packages and blog posts.

Top five issues to fix first:

1. **Urdu pages duplicate English content.** Every page is published at `/ur/...` and listed in the sitemap, but long content (guides, policies, routes) is still in English.
2. **Titles are too long.** At least 12 of the hand-written titles go over 60 characters once " | Infinite Journey" is added; the longest is 87.
3. **Sitemap `lastModified` is always "now"**, so Google learns to ignore it.
4. **Search Console is not connected for the new site** beyond the old HTML verification file. No Bing verification, no metadata verification tags.
5. **Weak social share image.** The Open Graph image is a 500 × 500 logo used with a large-image Twitter card; the recommended size is 1200 × 630.

## Stack and architecture

The app uses the Next.js App Router with server components, static generation for every detail page, and a small proxy for language routing and admin login.

| Area | What the code uses | Where |
| --- | --- | --- |
| Framework | Next.js 16.4.6, React 19.3, TypeScript 5 | `web/package.json` |
| Routing | App Router; all public pages under `src/app/[lang]/` | `src/app` |
| Languages | English at the root (`/visa`), Urdu under `/ur` (`/ur/visa`); `/en/...` 308-redirects to the root | `src/proxy.ts`, `src/lib/i18n.ts` |
| Rendering | Static: every dynamic route has `generateStaticParams` and `dynamicParams = false` (visa, tours, Umrah, flights, airlines, blog, tools, policies) | page files |
| Styling | Tailwind CSS 4 through Turbopack; Poppins and Noto Nastaliq Urdu via `next/font` | `next.config.ts`, `[lang]/layout.tsx` |
| Content | TypeScript data files, edited in code (no CMS): 15 visas, 18 tours, 13 Umrah pages, 20 flight routes, 2 blog posts | `src/data/` |
| Leads | `/api/leads` saves to Supabase, else Netlify Blobs, else a local JSON file | `src/lib/leads.ts` |
| Admin | `/admin/leads` behind HTTP Basic auth | `src/proxy.ts` |
| Analytics | GA4, Meta Pixel, Microsoft Clarity, each loaded only when its ID is set | `Analytics.tsx` |
| Reviews | Live Google rating via the Places API, cached 24 hours | `Reviews.tsx` |
| Hosting | Netlify, Node 22; previews and branch deploys get `noindex` | `netlify.toml` |

The code could not be built during this audit because `node_modules` is not installed; findings come from reading the source.

## Check of the SEO work summary

About a third of the summary's claims hold for this codebase, a third hold in a simpler form, and a third do not exist here.

| Claim in the summary | In this code? | What is actually here |
| --- | --- | --- |
| One helper, `buildMetadata()` in `src/lib/seo.ts` | Partial | The helper is `pageMeta()` in the same file, used on 23 pages |
| Titles ≤ 60 chars, descriptions 120–160, enforced by a test | No | No `seo-copy.ts` and no tests; 12+ titles exceed 60 chars |
| `{year}` placeholder in titles | No | Years are typed by hand ("Umrah Packages 2027") |
| Admin → SEO overrides, suggested copy | No | Admin has only a Leads screen; SEO text lives in code |
| Canonical URL on every page | Yes | Plus hreflang for en, ur and x-default |
| Open Graph and Twitter tags | Yes | One static logo image; no generated `opengraph-image.tsx` |
| `noindex` on private and thin pages; only `/admin/` blocked | Partial | Thin flight routes and empty airline pages are `noindex`; robots.txt blocks `/admin` and `/api/` |
| Sitemap uses real update dates, rebuilt on admin save | No | `lastModified` is the build time for every URL |
| JSON-LD: TravelAgency, BreadcrumbList, FAQPage, BlogPosting, TouristTrip, Offer, ItemList, Service, WebSite | Partial | TravelAgency, BreadcrumbList, FAQPage, Article and Product + Offer only |
| `/llms.txt` | No | Not present |
| Google and Bing verification in metadata | No | Only the old Google HTML file in `public/` |
| WebP images via `next/image`, hero preloaded | Yes | AVIF and WebP enabled; hero uses `priority` |
| Insurance country pages, visa consultancy country pages | No | No insurance pages; consultancy is one page |
| Blog category hubs at `/blog/category/[name]` | No | Blog has 2 posts and no categories |
| Visa pages with documents, steps, FAQs | Yes | 15 visa pages |
| Flight route pages (e.g. Lahore to Jeddah) | Yes | 20 routes plus "from" and "to" city hubs |

The tense guide at the end of the summary is not code-dependent and can be used as-is for this site's copy.

## Technical SEO findings

The largest risks are the half-translated Urdu pages and long titles; the rest are quick fixes.

**Working well**

- Every public page sets its own title, description and canonical through `pageMeta()`.
- Old HTML URLs (`/islmaic.html`, `/about.html`, `/tour-packages` and 11 more) 301-redirect to the new pages in `next.config.ts`, so old rankings carry over.
- `/en/...` redirects to the root, so each English page has one public URL.
- Flight routes without a hand-written intro are `noindex` and left out of the sitemap. Airline pages with no routes are `noindex`.
- Previews and branch deploys send `X-Robots-Tag: noindex` and a blocking robots.txt.
- JSON-LD output escapes `<`, so content cannot break out of the script tag.

**Issues**

| # | Issue | Evidence | Fix |
| --- | --- | --- | --- |
| 1 | Urdu pages repeat English body text | `ur.ts` covers only interface labels; guides, routes and policies stay English. Sitemap lists every page twice | Until a page is translated, mark `/ur` versions `noindex`, drop them from the sitemap and hreflang |
| 2 | Titles over 60 characters | e.g. "Visit Visa Services from Pakistan: Dubai, Saudi, UK, Schengen & More \| Infinite Journey" = 87; homepage 74 | Shorten; drop the brand suffix on long titles; add a length test |
| 3 | Sitemap `lastModified` is build time | `const now = new Date()` in `sitemap.ts` | Add an `updated` date to each data row and use it |
| 4 | Hard-coded years | "Umrah Packages 2027", "Ramadan Umrah Packages 2027" | Compute the season year in one helper |
| 5 | Self-sourced `aggregateRating` on TravelAgency | Google ignores self-serving review markup for local businesses | Remove it from the schema; keep the visible rating widget |
| 6 | Packages marked as `Product` | `productSchema()` on Umrah and tour pages | Use `TouristTrip` with `offers` |
| 7 | Blog `Article` author is an organisation | author "Infinite Journey team" | Named authors with a bio page; `BlogPosting` type; real `dateModified` |
| 8 | No `WebSite` schema | Only TravelAgency site-wide | Add `WebSite` with the same `@id` link to the agency |
| 9 | No Search Console / Bing verification in metadata | `verification` not set in `layout.tsx` | Add both, submit `/sitemap.xml` |
| 10 | City hub pages may be thin | `/flights/from-*` and `/flights/to-*` are in the sitemap whatever their route count | Index a hub only when it lists 3+ routes or has an intro |

## Performance and images

The page setup is fast by design (static pages, `next/image`, no hero video), but a few source images are oversized or undersized. No Core Web Vitals were measured in this audit; run PageSpeed Insights on the live URL to confirm.

**Working well**

- All images go through `next/image` (0 raw `<img>` tags), with AVIF and WebP output and `sizes` set.
- The hero and logo use `priority`, so the LCP image is preloaded.
- The homepage uses one photo, no loader or background video.
- Fonts load through `next/font` with `display: swap`.
- Analytics scripts load only when their ID is set, after the page is interactive.

**Issues**

| Issue | Evidence | Fix |
| --- | --- | --- |
| Very large source photo | `london-tower.jpg` is 4000 × 6000 px, 888 KB | Resize to 1600 px on the long side |
| Large PNG | `logo-white.png` is 388 KB | Export as SVG or a compressed PNG under 30 KB |
| Hero photo too small for desktop | `umrah.jpg` is 960 px wide but shown at `100vw` | Use a 1920 px source so it stays sharp on large screens |
| Oversized square photo | `support.jpg` is 1976 × 1976 px | Resize to 1200 px |
| Urdu font on every locale | Noto Nastaliq Urdu is declared in the shared layout | Confirm in the network tab that it loads only on `/ur` pages |
| Third-party scripts | GA4, Meta Pixel and Clarity all run `afterInteractive` | Load Pixel and Clarity with `lazyOnload` to protect INP |

## Content, accessibility and security

Content volume is the biggest gap for rankings; accessibility basics are in place; the lead form needs abuse protection. Developer-owned items are detailed in [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md).

**Content**

- Only 2 blog posts exist, both dated 29 November 2026. The summary's blog plan (one intent per article, answer in the first 100 words, 3+ internal links) has not started here.
- Only 7 of 20 flight routes have a hand-written intro, so 13 are hidden from Google.
- Trust numbers in `site.ts` (11 years, 100,000 travellers, 1,200 tours, 90% visa success) are copied from the old site and marked "confirm before launch".
- No licence numbers are listed (for example a DTS or IATA licence). These strongly help trust for an Umrah and visa agency.
- The public email is a Gmail address; a domain address (for example info@infinitejourney.com.pk) reads as more credible.

**Accessibility**

- Good: `lang` and `dir="rtl"` set per locale, a skip-to-content link, alt text on content images, decorative hero images use empty alt.
- To check in a browser: colour contrast of sky-blue buttons on white, keyboard focus in the airport search dropdown, and the mobile action bar not covering content.

**Security**

| Issue | Where | Fix |
| --- | --- | --- |
| Lead API has a honeypot but no rate limit | `src/app/api/leads/route.ts` | Add a per-IP limit or a Turnstile check |
| Admin uses HTTP Basic auth with plain string compare and no lockout | `src/proxy.ts` | Long random password now; move to a proper login later |
| No security headers set by the app | `next.config.ts` | Add `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` and a basic CSP |

## Action list

Technical SEO items are owned by the SEO lead; everything else goes to the company's other developers or content team. The first group takes about two days.

**Technical SEO: this week**

- [ ] `noindex` untranslated `/ur` pages and remove them from the sitemap and hreflang
- [ ] Shorten all titles to 60 characters or less, including the brand suffix
- [ ] Submit `/sitemap.xml` in Google Search Console and Bing once developers add the verification tags
- [ ] Point `pageMeta()` at the new 1200 × 630 `og-default.jpg` once developers make it
- [ ] Remove `aggregateRating` from the TravelAgency schema

**Technical SEO: this month**

- [ ] Real `lastModified` dates per data row in the sitemap
- [ ] Swap `Product` for `TouristTrip`; add `WebSite` schema; switch `Article` to `BlogPosting`
- [ ] Add a title and description length test that fails the build
- [ ] Replace hard-coded years in titles with one season-year helper
- [ ] Index `/flights/from-*` and `/flights/to-*` hubs only when they list 3+ routes
- [ ] Run PageSpeed Insights on the top 10 URLs after the developers' image and script fixes, and record LCP, INP and CLS

**Given to developers (see [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md)):** image resizing and a 1920 px hero, the 1200 × 630 share image file, `lazyOnload` for Pixel and Clarity, Google and Bing verification tags, one canonical domain, 404 status, old-URL redirects, broken-link check.

**Hand off to other developers and the content team**

| Item | Hand to | Why it matters for SEO |
| --- | --- | --- |
| Rate-limit `/api/leads`; add security headers (HSTS, CSP) | Developers | Spam and HTTPS signals |
| Replace Basic auth on `/admin` with a proper login | Developers | Security only |
| Admin screen for SEO titles and descriptions (if wanted) | Developers | Lets SEO edit without a deploy |
| Accessibility checks: contrast, keyboard focus, mobile bar | Developers | Usability |
| Intros for the 13 hidden flight routes | Content team | Each one unlocks an indexable page |
| 2–4 blog posts a month with named authors | Content team | Topical authority |
| Urdu translation of the top 10 pages | Content team | Re-enables `/ur` indexing |
| Confirm trust stats; add licence numbers; domain email | Management | E-E-A-T trust signals |
| Google Business Profile matching the schema NAP | Management | Local pack rankings |

**Open question:** which project is the attached summary from? If it describes another site (EasyTrip), its code could be reused here for the admin SEO screen and the title test.
