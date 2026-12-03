# Infinite Journey: Technical SEO Plan in Weekly Phases

Dec 1, 2026 · @Nabeel

This plan splits the site's technical SEO work into four one-week phases, starting with images. The developer builds each task; the SEO lead reviews it and checks it in Search Console. The code is the Next.js 16 app in `web/` of the `infinitejourney` repository, deployed on Netlify.

How to work through it:

- One pull request per phase, titled "SEO week N". Tick each task when it is merged and live.
- Each task has a "Done when" check. Run it on a Netlify deploy preview before asking for review.
- Security, accessibility and content items are in the separate developer fixes list and are not repeated here.

## Week 1: Images

Goal: every image is WebP at the source, sized for its slot, and served and resized by Cloudflare at the edge.

- [ ] **1.1 Convert PNGs to WebP.** Convert the 21 PNGs in `web/public/images/`: `logo.png`, `logo-white.png` and the 19 airline logos in `images/airlines/`. Keep transparency (`cwebp -q 85 -alpha_q 100`, or Squoosh). Update every path in `src/data/airlines.ts` and `src/components/Chrome.tsx`, then delete the old PNGs. **Done when:** `find web/public/images -name "*.png"` returns nothing and no page shows a broken image.
- [ ] **1.2 Convert and resize photos to WebP.** Convert the JPG photos too, resizing on the way: `london-tower.jpg` (4000 × 6000 px) to 1600 px on the long side, `support.jpg` (1976 px) to 1200 px. **Done when:** every photo is WebP and under 200 KB.
- [ ] **1.3 Sharper homepage hero.** Replace `umrah.jpg` (960 px wide) with a 1920 px WebP photo. **Done when:** the hero is sharp on a 1920 px screen and under 250 KB.
- [ ] **1.4 Serve all images through Cloudflare.** A `next/image` loader for Cloudflare Image Transformations is ready in `src/lib/cloudflare-image-loader.ts` and switches on with `NEXT_PUBLIC_CF_IMAGES=1` (see `next.config.ts`). Steps:
    1. Move the `infinitejourney.com.pk` DNS to Cloudflare and set the site records to Proxied (orange cloud).
    2. In Cloudflare, enable Images → Transformations for the zone.
    3. In Netlify, set `NEXT_PUBLIC_CF_IMAGES=1` for the **Production** context only. Previews stay on the built-in optimizer, because `/cdn-cgi/` exists only behind Cloudflare.
    4. Redeploy production.

    **Done when:** image URLs on the live site start with `/cdn-cgi/image/`, return `cf-cache-status: HIT` on a second load, and come back as AVIF or WebP in Chrome.
- [ ] **1.5 Social share image.** Make a 1200 × 630 image with logo and tagline as `og-default.jpg`. Keep this one as JPG: Facebook, WhatsApp and LinkedIn previews do not reliably show WebP. **Done when:** the file is in `web/public/images/` and the SEO lead has the path.

Leave the favicons and `apple-touch-icon` as PNG; browsers and phones expect that format.

## Week 2: Indexing and page tags

Goal: Google sees one clean version of each page, with a short title and the right language signals.

- [ ] **2.1 Hide untranslated Urdu pages.** Add a `translated` flag (default false) and, while it is false, set `noindex` on the `/ur` page, remove its `ur` hreflang in `pageMeta()` (`src/lib/seo.ts`) and leave it out of `src/app/sitemap.ts`. **Done when:** `/ur/visa` has `noindex`, `/visa` has no `ur` alternate, and the sitemap lists only English URLs.
- [ ] **2.2 Shorten titles.** Every title, including " | Infinite Journey", must be 60 characters or less. Twelve are over now; the longest is 87 (the visa hub). The SEO lead will send the new wording. **Done when:** no `<title>` on the site is over 60 characters.
- [ ] **2.3 Remove hard-coded years.** Replace "2027" in Umrah titles with one helper that returns the coming season year. **Done when:** a search for `2027` in `src/` finds no titles.
- [ ] **2.4 Search engine verification.** Read `NEXT_PUBLIC_GOOGLE_VERIFICATION` and `NEXT_PUBLIC_BING_VERIFICATION` into `metadata.verification` in `src/app/[lang]/layout.tsx`; set them in Netlify. Keep `public/googlea43a634efa6695b5.html`. **Done when:** both meta tags are in the homepage source.
- [ ] **2.5 One canonical domain.** `http://` and `www.` redirect with one 301 to `https://infinitejourney.com.pk` (Cloudflare redirect rule or Netlify domain settings). **Done when:** `curl -I` on each variant returns one 301 to the main URL.
- [ ] **2.6 Real 404s.** **Done when:** `curl -I` on `/does-not-exist` and `/ur/does-not-exist` returns 404, not 200.
- [ ] **2.7 Old URLs redirect.** Test every entry in the `old` list in `next.config.ts` on production. **Done when:** each returns a single 301 or 308 to its new page.
- [ ] **2.8 Use the new share image.** Set the default `image` in `pageMeta()` to `/images/og-default.jpg`. **Done when:** the Facebook Sharing Debugger shows the 1200 × 630 image.

## Week 3: Structured data and sitemap

Goal: the schema describes the business and its trips accurately, and the sitemap tells Google what really changed.

- [ ] **3.1 Remove self-sourced rating.** Drop `aggregateRating` from `travelAgencySchema()`; keep the visible Google rating widget. **Done when:** the homepage JSON-LD has no `aggregateRating`.
- [ ] **3.2 Packages as trips.** Change `productSchema()` to output `TouristTrip` with `offers` (price only when real) and `itinerary` where the data has days. **Done when:** an Umrah and a tour page pass the [Schema Markup Validator](https://validator.schema.org/) with no errors.
- [ ] **3.3 Add `WebSite` schema.** Site-wide, with `publisher` pointing to the agency `@id` (`/#agency`). **Done when:** it appears once on every page.
- [ ] **3.4 Blog posts.** Switch `articleSchema()` to `BlogPosting`, with a `Person` author when the post names one and a real `dateModified`. **Done when:** both posts pass the [Rich Results Test](https://search.google.com/test/rich-results).
- [ ] **3.5 Real sitemap dates.** Add an `updated: "YYYY-MM-DD"` field to each row in `src/data/` and use it for `lastModified` in `src/app/sitemap.ts` instead of `new Date()`. **Done when:** two builds a day apart give the same dates.
- [ ] **3.6 Thin hub pages.** Index `/flights/from-*` and `/flights/to-*` hubs only when they list 3 or more routes; otherwise `noindex` and leave them out of the sitemap. **Done when:** no hub with fewer than 3 routes is in the sitemap.

## Week 4: Speed, checks and Search Console

Goal: lock in the gains with automatic checks, measure Core Web Vitals, and hand the site to Search Console.

- [ ] **4.1 Lighter third-party scripts.** In `src/components/client/Analytics.tsx`, load Meta Pixel and Clarity with `strategy="lazyOnload"`; keep GA4 as `afterInteractive`. **Done when:** events still reach GA4 and Meta, and the scripts load after the page is idle.
- [ ] **4.2 Urdu font only on Urdu pages.** **Done when:** the network tab on `/visa` shows no Noto Nastaliq Urdu font file.
- [ ] **4.3 Title and description test.** Add a test that fails the build when a title is over 60 characters or a description is outside 120–160. **Done when:** a deliberately long title breaks `npm run build`.
- [ ] **4.4 Broken links.** Run `npx linkinator <preview-url> --recurse` and fix every broken internal link. **Done when:** zero broken internal links.
- [ ] **4.5 Clean build.** **Done when:** `npm run build` and `npm run lint` finish with no warnings.
- [ ] **4.6 Measure speed.** Run [PageSpeed Insights](https://pagespeed.web.dev/) on the homepage, `/umrah-packages`, `/visa`, `/flights` and one route page, on mobile. Targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1. **Done when:** scores are recorded in the table below.
- [ ] **4.7 Search Console handover.** SEO lead submits `/sitemap.xml` to Google and Bing and checks the Pages report after 7 days.

| Page | LCP (s) | INP (ms) | CLS |
| --- | --- | --- | --- |
| `/` |  |  |  |
| `/umrah-packages` |  |  |  |
| `/visa` |  |  |  |
| `/flights` |  |  |  |
| One route page |  |  |  |
