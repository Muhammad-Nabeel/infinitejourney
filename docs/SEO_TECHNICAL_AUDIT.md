# Website Technical & SEO Audit

Audit Dec 1, 2026 · Status updated Dec 27, 2026 · @Nabeel

## Status on December 27, 2026

Eight of the 11 technical SEO tasks from December 1 are done. The other three are the share image, submitting the sitemap, and the full speed check after the next release. The bigger gaps are now elsewhere: a wrong country in the live business details, finished work that isn't released, analytics that isn't running, and thin content.

This status comes from three checks: a crawl of the live site (97 sitemap pages and the 138 other pages they link to, with no broken links), the code, and a production build of `develop-nabeel` ("the branch" below) with its uncommitted changes, run on the local database. Search Console, Bing, Netlify and the live admin were not opened. The previous follow-up is [SEO_AUDIT_2026-12-11.md](SEO_AUDIT_2026-12-11.md).

**To do next, in this order**

- [ ] **Correct the business details on live** (SEO lead). Every live page tells Google the agency is in `PA`, which is Panama, and gives the phone without its country code. In the live Admin → SEO → Business profile, set the country to `PK`, the phone to `+923111147247` and the street to "Plaza 8N, Sector N, DHA Phase 1 Commercial". The local database already has these values.
- [ ] **Release the branch** (developers). Live still runs `main` from December 16, 15 commits behind, so `/travel-insurance` and `/visa/umrah-visa` return 404. See "Before the release" below.
- [ ] **Turn on analytics with that release** (developers). The live build has no GA4, Meta Pixel or Clarity ID, so visits and conversions are not tracked. GA4: after the release, enter the Measurement ID in the live Admin → Settings → Site Analytics (no redeploy needed), and the Property ID and service account key under Dashboard Reports there, so the admin dashboard shows the numbers. Meta Pixel and Clarity: set `NEXT_PUBLIC_META_PIXEL_ID` and `NEXT_PUBLIC_CLARITY_ID` in Netlify before deploying, because they are read when the site is built.
- [ ] **Submit `/sitemap.xml`** in Search Console and Bing, if that isn't done yet (SEO lead). Google's verification file already works on live. Bing can import the site from Search Console, so its tag is optional.
- [ ] **Replace the share image.** 48 of the 97 live pages share a 500 × 500 logo. Developers make a 1200 × 630 JPG; the SEO lead then chooses it in Admin → SEO → Share image.
- [ ] **Make the near-duplicate Umrah pages different**, then lengthen the visa and airline pages (content team). The release does not fix these; see "Content depth" below.
- [ ] **Rate-limit `/api/leads`** (developers). It still has only a honeypot, so a script can flood Admin → Bookings.

**Before the release**

- Commit the pending fixes: the web manifest and touch icon (both 404 on live), section headings on the flight hub and tool pages, smaller `london-tower.jpg` and `airsial.png`, and two link clean-ups (footer Reviews, homepage tools).
- Get a clear yes on travel insurance. The branch publishes that section, but [thingstodo.md](thingstodo.md) still lists "Does Infinite Journey sell travel insurance?" as undecided.
- Follow Step 7 in [TODO.md](TODO.md): compare the local database with live, push it, then deploy. The build stops if the new tables are not on live first.
- Already checked on the branch: it builds, types and lint are clean, and `check:seo` and `check:seo-html` pass (192 pages, no new issues, no lost links).

**Speed** (Lighthouse, mobile, live site; median of three runs, lowest and highest in brackets)

| Page | Score | LCP (target 2.5 s) | Total blocking time | CLS (target 0.1) |
| --- | --- | --- | --- | --- |
| `/` | 80 (76–90) | 3.0 s | 490 ms (220–500) | 0 |
| `/umrah-packages` | 90 (82–93) | 3.0 s | 200 ms (160–460) | 0 |
| `/visa` | 96 (94–96) | 2.5 s | 100 ms (90–210) | 0 |

INP needs real visitors, so it is not measured here; total blocking time is the lab stand-in. Part of the lab LCP comes from how Lighthouse simulates a slow phone (see "LCP render delay" in [TODO.md](TODO.md)), so judge the result on the Core Web Vitals report in Search Console. The release should help: it cuts about 40 KB of JavaScript from pages with the search box and no longer makes the hero photo wait for a stylesheet.

**Content depth** (live pages in the sitemap)

| Pages | Number | Median words | Problem |
| --- | --- | --- | --- |
| Umrah "from city" | 5 | 578 | On average 92% the same text |
| Umrah by length of stay, Ramadan, December | 6 | 602 | On average 89% the same text |
| Visas | 13 | 229 | Too short for pages that sell |
| Airlines | 14 | 117 | Too short; some pairs are 94% the same text |
| Flight routes | 6 | 733 | The other 28 of 34 routes have no intro, so they are hidden from Google |
| Blog posts | 3 | 505 | One new post since December 1; no named authors |

Words are counted in the main part of each page. After the release the 11 Umrah pages will be shorter (about 450 to 475 words) and still 85–90% the same.

## Summary of the December 1 audit

The site is a **Next.js 16 (App Router) project with React 19 and TypeScript**, not a plain React app. It lives in the `web/` folder of the `infinitejourney` repository and deploys to Netlify with `@netlify/plugin-nextjs`. The old static HTML site is kept in `infinite journey/` but is no longer deployed.

**The attached "SEO Work Summary" does not describe this codebase.** It names the "EasyTrip" site, an Admin → SEO screen, `buildMetadata()`, `seo-copy.ts`, `/llms.txt`, insurance pages and work from April to November 2026. None of these exist here. This repository is "Infinite Journey" (DHA Lahore), has 11 commits, and the Next.js site was added on 29 November 2026. Treat the summary as a target list, not as a record of what is live. (Most of that list has been built since; see "Check of the SEO work summary".)

Overall, the foundations are good: unique titles and descriptions on every page, canonical and hreflang tags, a generated sitemap and robots.txt, 301 redirects from the old HTML URLs, `next/image` everywhere, and JSON-LD for the agency, breadcrumbs, FAQs, packages and blog posts.

Top five issues to fix first:

1. **Urdu pages duplicate English content.** Every page is published at `/ur/...` and listed in the sitemap, but long content (guides, policies, routes) is still in English. **Dec 27: done.** Urdu pages are `noindex` and out of the sitemap until they are translated.
2. **Titles are too long.** At least 12 of the hand-written titles go over 60 characters once " | Infinite Journey" is added; the longest is 87. **Dec 27: done.** All 97 pages are at 60 characters or less.
3. **Sitemap `lastModified` is always "now"**, so Google learns to ignore it. **Dec 27: done.** Only real dates are sent.
4. **Search Console is not connected for the new site** beyond the old HTML verification file. No Bing verification, no metadata verification tags. **Dec 27: partly.** The code reads both verification values, but live shows neither tag.
5. **Weak social share image.** The Open Graph image is a 500 × 500 logo used with a large-image Twitter card; the recommended size is 1200 × 630. **Dec 27: open.**

## Stack and architecture

This table shows the code on December 27. The app uses the Next.js App Router with server components, static generation for every detail page, and a small proxy for language routing and admin login.

| Area | What the code uses | Where |
| --- | --- | --- |
| Framework | Next.js 16.4.6, React 19.3, TypeScript 5 | `web/package.json` |
| Routing | App Router; all public pages under `src/app/[lang]/` | `src/app` |
| Languages | English at the root (`/visa`), Urdu under `/ur` (`/ur/visa`); `/en/...` 308-redirects to the root | `src/proxy.ts`, `src/lib/i18n.ts` |
| Rendering | Static. Flight routes, airlines, tools, blog topics and policies are fixed at build (`dynamicParams = false`). New blog posts appear without a deploy; on the branch, so do visas, tours and Umrah packages | page files |
| Styling | Tailwind CSS 4 through Turbopack; Poppins and Noto Nastaliq Urdu via `next/font` | `next.config.ts`, `[lang]/layout.tsx` |
| Content | Supabase, edited in admin: blog, page text, policies, SEO text and contact details; on the branch also visas, tours, Umrah packages and travel insurance. Still in code: flight routes, airlines, Umrah topic pages and deals | Supabase, `src/data/` |
| Leads | `/api/leads` saves to Supabase, else Netlify Blobs, else a local JSON file | `src/lib/leads.ts` |
| Admin | `/admin` with its own login: `users` table, hashed passwords, signed session cookie | `src/proxy.ts`, `src/lib/admin-auth.ts` |
| Analytics | GA4 or Google Tag Manager (Admin → Settings → Site Analytics, on the branch), Meta Pixel, Microsoft Clarity, each loaded only when its ID is set. None is set on live | `src/lib/site-tag.ts`, `src/components/client/Analytics.tsx` |
| Reviews | Google rating via the Places API, cached 24 hours. No rating shows on live | `Reviews.tsx` |
| Hosting | Netlify, Node 22; previews and branch deploys get `noindex` | `netlify.toml` |

On December 1 the code could not be built because `node_modules` was not installed, so the December 1 findings come from reading the source.

## Check of the SEO work summary

On December 1, about a third of the summary's claims held for this codebase, a third held in a simpler form, and a third did not exist here. The last column shows what has changed.

| Claim in the summary | Dec 1 | What was there on Dec 1 | Dec 27 |
| --- | --- | --- | --- |
| One helper, `buildMetadata()` in `src/lib/seo.ts` | Partial | The helper is `pageMeta()` in the same file, used on 23 pages | Same helper, plus `seoMeta()`, which reads Admin → SEO |
| Titles ≤ 60 chars, descriptions 120–160, enforced by a test | No | No `seo-copy.ts` and no tests; 12+ titles exceed 60 chars | Yes. A long title fails the build; a description outside the range only warns. Admin → SEO refuses both |
| `{year}` placeholder in titles | No | Years are typed by hand ("Umrah Packages 2027") | Yes, filled in by `seasonYear()` |
| Admin → SEO overrides, suggested copy | No | Admin has only a Leads screen; SEO text lives in code | Yes. Defaults are in `seo-copy.ts` |
| Canonical URL on every page | Yes | Plus hreflang for en, ur and x-default | Yes. `ur` is left out until a page is translated |
| Open Graph and Twitter tags | Yes | One static logo image; no generated `opengraph-image.tsx` | Yes, still with a 500 × 500 logo, now chosen in admin |
| `noindex` on private and thin pages; only `/admin/` blocked | Partial | Thin flight routes and empty airline pages are `noindex`; robots.txt blocks `/admin` and `/api/` | Yes. Also city hubs with under 3 routes, blog topics with under 3 posts and all Urdu pages; robots.txt is unchanged |
| Sitemap uses real update dates, rebuilt on admin save | No | `lastModified` is the build time for every URL | Yes. 22 of the 97 live pages have a real date; the rest send none |
| JSON-LD: TravelAgency, BreadcrumbList, FAQPage, BlogPosting, TouristTrip, Offer, ItemList, Service, WebSite | Partial | TravelAgency, BreadcrumbList, FAQPage, Article and Product + Offer only | All but `Service`. An `Offer` appears once a package has a price |
| `/llms.txt` | No | Not present | No |
| Google and Bing verification in metadata | No | Only the old Google HTML file in `public/` | The code is ready, but no values are set on live |
| WebP images via `next/image`, hero preloaded | Yes | AVIF and WebP enabled; hero uses `priority` | Yes |
| Insurance country pages, visa consultancy country pages | No | No insurance pages; consultancy is one page | Insurance is on the branch, with country pages `noindex` until each has its own intro. Consultancy is still one page |
| Blog category hubs at `/blog/category/[name]` | No | Blog has 2 posts and no categories | Yes, `noindex` until a topic has 3 posts |
| Visa pages with documents, steps, FAQs | Yes | 15 visa pages | Yes: 13 on live, 14 on the branch |
| Flight route pages (e.g. Lahore to Jeddah) | Yes | 20 routes plus "from" and "to" city hubs | Yes: 34 routes, 6 of them indexable |

The tense guide at the end of the summary is not code-dependent and can be used as-is for this site's copy.

## Technical SEO findings

On December 1 the largest risks were the half-translated Urdu pages and long titles. Eight of those ten issues are now fixed and two are partly fixed. Rows 11 and 12 were found later.

**Working well**

- Every public page sets its own title, description and canonical through `pageMeta()`.
- Old HTML URLs (`/islmaic.html`, `/about.html`, `/tour-packages` and 13 more) redirect permanently to the new pages in `next.config.ts`, so old rankings carry over. All 16 were tested on live on December 27: each reaches the right page in one hop.
- `/en/...` redirects to the root, so each English page has one public URL.
- Flight routes without a hand-written intro are `noindex` and left out of the sitemap. Airline pages with no routes are `noindex`.
- Previews and branch deploys send `X-Robots-Tag: noindex` and a blocking robots.txt.
- JSON-LD output escapes `<`, so content cannot break out of the script tag.

**Issues**

| # | Issue | Evidence | Fix | Status Dec 27 |
| --- | --- | --- | --- | --- |
| 1 | Urdu pages repeat English body text | `ur.ts` covers only interface labels; guides, routes and policies stay English. Sitemap lists every page twice | Until a page is translated, mark `/ur` versions `noindex`, drop them from the sitemap and hreflang | **Done.** No page is translated yet |
| 2 | Titles over 60 characters | e.g. "Visit Visa Services from Pakistan: Dubai, Saudi, UK, Schengen & More \| Infinite Journey" = 87; homepage 74 | Shorten; drop the brand suffix on long titles; add a length test | **Done** |
| 3 | Sitemap `lastModified` is build time | `const now = new Date()` in `sitemap.ts` | Add an `updated` date to each data row and use it | **Done** |
| 4 | Hard-coded years | "Umrah Packages 2027", "Ramadan Umrah Packages 2027" | Compute the season year in one helper | **Done** |
| 5 | Self-sourced `aggregateRating` on TravelAgency | Google ignores self-serving review markup for local businesses | Remove it from the schema; keep the visible rating widget | **Done.** Not in the live output. The branch removes the code that would add it if the Google reviews key were set |
| 6 | Packages marked as `Product` | `productSchema()` on Umrah and tour pages | Use `TouristTrip` with `offers` | **Done** |
| 7 | Blog `Article` author is an organisation | author "Infinite Journey team" | Named authors with a bio page; `BlogPosting` type; real `dateModified` | **Partly.** Type and dates are done; all 3 posts still have the agency as author |
| 8 | No `WebSite` schema | Only TravelAgency site-wide | Add `WebSite` with the same `@id` link to the agency | **Done** |
| 9 | No Search Console / Bing verification in metadata | `verification` not set in `layout.tsx` | Add both, submit `/sitemap.xml` | **Partly.** The code is ready; the values and the submission are not confirmed |
| 10 | City hub pages may be thin | `/flights/from-*` and `/flights/to-*` are in the sitemap whatever their route count | Index a hub only when it lists 3+ routes or has an intro | **Done.** 8 hubs are in the sitemap |
| 11 | Wrong country in the live business schema (found Dec 27) | `addressCountry` is `PA` on all 97 pages, and `telephone` has no country code | Correct both in Admin → SEO → Business profile | **Open** on live; correct in the local database |
| 12 | Web manifest and touch icon missing (found Dec 11) | `/site.webmanifest` and `/apple-touch-icon.png` return 404 | Add both files and link them in `layout.tsx` | **Ready**, not committed |

## Performance and images

The page setup is fast by design (static pages, `next/image`, no hero video), but a few source images are oversized or undersized. No Core Web Vitals were measured on December 1; the first measurements are under "Speed" above.

**Working well**

- All images go through `next/image` (0 raw `<img>` tags), with AVIF and WebP output and `sizes` set.
- The hero and logo use `priority`, so the LCP image is preloaded.
- The homepage uses one photo, no loader or background video.
- Fonts load through `next/font` with `display: swap`.
- Analytics scripts load only when their ID is set, after the page is interactive.

**Issues**

| Issue | Evidence | Fix | Status Dec 27 |
| --- | --- | --- | --- |
| Very large source photo | `london-tower.jpg` is 4000 × 6000 px, 888 KB | Resize to 1600 px on the long side | **Ready**, not committed: 1920 × 2880 px, 334 KB |
| Large PNG | `logo-white.png` is 388 KB | Export as SVG or a compressed PNG under 30 KB | **Open**, low priority: visitors get a 16–29 KB WebP copy |
| Hero photo too small for desktop | `umrah.jpg` is 960 px wide but shown at `100vw` | Use a 1920 px source so it stays sharp on large screens | **Partly.** The homepage has a 1946 px wide photo (129 KB). Most other main pages still stretch a 704–1280 px photo, e.g. `/umrah-packages` (960 px) and `/hotels` (704 px); staff can change these in Admin → Page Content |
| Oversized square photo | `support.jpg` is 1976 × 1976 px | Resize to 1200 px | **No longer needed:** no live page uses it |
| Urdu font on every locale | Noto Nastaliq Urdu is declared in the shared layout | Confirm in the network tab that it loads only on `/ur` pages | **Done.** English pages no longer preload it or use it |
| Third-party scripts | GA4, Meta Pixel and Clarity all run `afterInteractive` | Load Pixel and Clarity with `lazyOnload` to protect INP | **Done on the branch**, not released |

## Content, accessibility and security

Content volume is the biggest gap for rankings; accessibility basics are in place; the lead form needs abuse protection. Developer-owned items are detailed in [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md).

**Content**

- Only 2 blog posts exist, both dated 29 November 2026. The summary's blog plan (one intent per article, answer in the first 100 words, 3+ internal links) has not started here. **Dec 27:** 3 posts, the latest from December 16. Staff can now publish from Admin → Blog.
- Only 7 of 20 flight routes have a hand-written intro, so 13 are hidden from Google. **Dec 27:** 6 of 34 routes have one, so 28 are hidden.
- Trust numbers in `site.ts` (11 years, 100,000 travellers, 1,200 tours, 90% visa success) are copied from the old site and marked "confirm before launch". **Dec 27:** hidden on the site until management confirms them.
- No licence numbers are listed (for example a DTS or IATA licence). These strongly help trust for an Umrah and visa agency. **Dec 27:** still missing.
- The public email is a Gmail address; a domain address (for example info@infinitejourney.com.pk) reads as more credible. **Dec 27: done.** The site shows info@infinitejourney.com.pk.

**Accessibility**

- Good: `lang` and `dir="rtl"` set per locale, a skip-to-content link, alt text on content images, decorative hero images use empty alt.
- To check in a browser: colour contrast of sky-blue buttons on white, keyboard focus in the airport search dropdown, and the mobile action bar not covering content. **Dec 27:** Lighthouse gives 100 for accessibility on the homepage, `/umrah-packages` and `/visa`. The checks by hand are still open in [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md).

**Security**

| Issue | Where | Fix | Status Dec 27 |
| --- | --- | --- | --- |
| Lead API has a honeypot but no rate limit | `src/app/api/leads/route.ts` | Add a per-IP limit or a Turnstile check | **Open.** Turnstile keys can be saved in Admin → Settings, but the forms don't use them yet |
| Admin uses HTTP Basic auth with plain string compare and no lockout | `src/proxy.ts` | Long random password now; move to a proper login later | **Done:** own login with hashed passwords. A wrong password waits one second; there is still no lockout |
| No security headers set by the app | `next.config.ts` | Add `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` and a basic CSP | **Partly.** Live sends the first two; `Referrer-Policy` and a CSP are missing |

## Action list

Technical SEO items are owned by the SEO lead; everything else goes to the company's other developers or content team. This is the December 1 list, ticked off on December 27; the current list is at the top.

**Technical SEO: this week** (from December 1)

- [x] `noindex` untranslated `/ur` pages and remove them from the sitemap and hreflang
- [x] Shorten all titles to 60 characters or less, including the brand suffix
- [ ] Submit `/sitemap.xml` in Google Search Console and Bing once developers add the verification tags (no need to wait for the tags; see the top list)
- [ ] Point `pageMeta()` at the new 1200 × 630 `og-default.jpg` once developers make it (no code change needed now: choose it in Admin → SEO)
- [x] Remove `aggregateRating` from the TravelAgency schema

**Technical SEO: this month** (from December 1)

- [x] Real `lastModified` dates per data row in the sitemap
- [x] Swap `Product` for `TouristTrip`; add `WebSite` schema; switch `Article` to `BlogPosting`
- [x] Add a title and description length test that fails the build (descriptions only warn)
- [x] Replace hard-coded years in titles with one season-year helper
- [x] Index `/flights/from-*` and `/flights/to-*` hubs only when they list 3+ routes
- [ ] Run PageSpeed Insights on the top 10 URLs after the developers' image and script fixes, and record LCP, INP and CLS (first numbers for 3 pages are under "Speed"; repeat after the release)

**Given to developers (see [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md)):**

- [x] A 1920 px homepage hero (other pages still need larger photos)
- [x] One canonical domain (only `http://www.` takes two hops instead of one)
- [x] 404 status
- [x] Old-URL redirects
- [x] Broken-link check
- [ ] `lazyOnload` for Pixel and Clarity (done on the branch, not released)
- [ ] Image resizing (`london-tower.jpg` ready but not committed; `logo-white.png` open)
- [ ] Google and Bing verification tags (code ready, values not set)
- [ ] The 1200 × 630 share image file

**Hand off to other developers and the content team**

| Item | Hand to | Why it matters for SEO | Status Dec 27 |
| --- | --- | --- | --- |
| Rate-limit `/api/leads`; add security headers (HSTS, CSP) | Developers | Spam and HTTPS signals | **Partly.** HSTS is live; no rate limit or CSP |
| Replace Basic auth on `/admin` with a proper login | Developers | Security only | **Done** |
| Admin screen for SEO titles and descriptions (if wanted) | Developers | Lets SEO edit without a deploy | **Done** |
| Accessibility checks: contrast, keyboard focus, mobile bar | Developers | Usability | **Partly.** Automatic checks pass on 3 pages; checks by hand are open |
| Intros for the 13 hidden flight routes | Content team | Each one unlocks an indexable page | **Open.** Now 28 routes |
| 2–4 blog posts a month with named authors | Content team | Topical authority | **Started.** 1 new post in December, no named author |
| Urdu translation of the top 10 pages | Content team | Re-enables `/ur` indexing | **Open** |
| Confirm trust stats; add licence numbers; domain email | Management | E-E-A-T trust signals | **Partly.** Domain email is done |
| Google Business Profile matching the schema NAP | Management | Local pack rankings | **Open.** Correct the live schema first (issue 11), then compare it with the Google Maps listing it links to |

**Open question, now answered:** the attached summary describes EasyTrip, a separate project. Its admin SEO screen, title checks and insurance section have since been the model for the ones here.
