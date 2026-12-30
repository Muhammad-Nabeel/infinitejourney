# Infinite Journey vs EasyTrip: Page-by-Page Fix List

Dec 7, 2026 · @Nabeel

This list compares every public page of Infinite Journey (`infinitejourney/web`, Next.js 16) with the matching page on EasyTrip (`travel-app`, easytrip.pk). EasyTrip is used only as a reference for patterns that already work. Nothing here means copying its brand, wording or design.

It adds to the 1 December audit ([SEO_TECHNICAL_AUDIT.md](SEO_TECHNICAL_AUDIT.md), [TECHNICAL_SEO_PHASES.md](TECHNICAL_SEO_PHASES.md), [DEV_FIXES_NON_SEO.md](DEV_FIXES_NON_SEO.md)) and repeats those items only where their status has changed. Findings come from reading the source. The app was not run.

**Owner key:** **SEO** = technical SEO lead · **Dev** = developers · **Content** = content team · **Mgmt** = management.

> **Update 28 December 2026.** Done since this list was written: guide text and FAQs on every hub, FAQs of their own on Umrah, visa, tour and route pages, intros for all but one flight route, a real baggage table, a real insurance section, and the Madinah hotels photo. Umrah tiers are gone: Umrah is a customized request. Still open for management: prices, licence numbers, bank account and photos (see [thingstodo.md](thingstodo.md) §5).

## Summary

Infinite Journey's page-level SEO is in good shape. Every page has its own title, a canonical URL, breadcrumbs with schema, and FAQ schema where it shows FAQs. The gaps against EasyTrip are in five areas:

1. **Hub pages are thin.** `/visa`, `/tours`, `/hotels`, `/consultancy`, `/blog`, `/tools` and `/deals` have a hero and cards but no guide text, no `ItemList` schema and no FAQ. EasyTrip puts a guide section (`PageGuide`) on every hub.
2. **A lot of placeholder data is live.** All Umrah, tour and visa prices, fees and "checked" dates are `null`. Deals and video testimonials are empty, yet `/deals` is indexed and in the menu. The trust numbers are still unconfirmed.
3. **The menu has duplicate and fake entries.** Contact appears twice in the desktop header. The five main services appear twice on mobile. "Insurance" and "Transport" are menu items that only jump to a section of another page.
4. **Content and schema are duplicated.** The same Umrah FAQs and `Product` schema appear on the hub and on every Umrah page. Tour FAQs come from one template. One photo, `umrah.jpg`, is used 14 times.
5. **No freshness signals.** There are no "Last updated" dates on pages and no `WebPage` or `WebSite` schema. The sitemap still uses the build time for every URL.

## Status of the 1 December SEO items

| Item | Status | Evidence |
| --- | --- | --- |
| `noindex` untranslated `/ur` pages, drop them from the sitemap and hreflang | **Done** | `isTranslated()` in `src/lib/seo.ts` and `src/app/sitemap.ts` |
| Titles ≤ 60 characters | **Done** | `fullTitle()` drops the brand when a title is too long |
| Remove hard-coded years | **Done** | `seasonYear()` helper |
| Google / Bing verification tags | **Done** | `metadata.verification` in `[lang]/layout.tsx` (values still need setting in Netlify) |
| 1200 × 630 share image | **Open** | Default is `/images/logo-og.jpg`, which is still **500 × 500**, used with a `summary_large_image` card |
| Real sitemap `lastModified` | **Open** | `const now = new Date()` is still in `sitemap.ts` |
| Remove self-sourced `aggregateRating` | **Open** | Still in `travelAgencySchema()` |
| `Product` → `TouristTrip`; `Article` → `BlogPosting`; add `WebSite` | **Open** | `productSchema()`, `articleSchema()` unchanged |
| Description length 120–160 + build test | **Open** | No test; 8 descriptions out of range (see below) |

## Site-wide fixes

### Header and menu duplication

| # | Problem | Where | Fix | Owner |
| --- | --- | --- | --- | --- |
| M1 | **Contact shown twice on desktop:** a "Contact" button (xl screens) and "Contact" again inside the Menu dropdown | `Header` in `src/components/Chrome.tsx` (`more` list + the `xl:inline-flex` link) | Keep the button; remove Contact from the `more` list on xl, or drop the button | Dev |
| M2 | **Services listed twice on mobile:** the scroll strip shows 5 service tabs, and the Menu dropdown lists all 7 again above a divider | `Chrome.tsx`: `tabs.slice(0, 5)` strip + `lg:hidden` list in the dropdown | In the dropdown, show only the 2 tabs not in the strip (`tabs.slice(5)`), or drop the strip | Dev |
| M3 | **"Insurance" and "Transport" are not pages.** They link to `/flights#insurance` and `/umrah-packages#transport`, so the top menu promises services that are only a section of another page. EasyTrip has real `/travel-insurance` and `/transportation` pages | `tabs` in `Chrome.tsx` | Either remove both from the header (keep them as sections), or build real pages later (see "Pages EasyTrip has") | Dev + SEO decision |
| M4 | Two `<nav>` elements both labelled "Services" (desktop and mobile) | `Chrome.tsx` | Give the mobile strip a different label, or hide one from screen readers with `aria-hidden` when it isn't shown | Dev |
| M5 | No active-page state in the menu. EasyTrip highlights the current section (`isActive()` in `app/navbar.tsx`) | `Chrome.tsx` | Add `aria-current="page"` and a highlight style for the current section | Dev |
| M6 | The footer "Services" column repeats the header list, but leaves out Tools, and Deals is empty (see D2) | `Footer` in `Chrome.tsx` | Once M3 and D2 are decided, make header, footer and sitemap list the same set of pages | Dev |
| M7 | Footer link "Reviews" goes to `/about-us#reviews`; the reviews block renders only when the Google API key is set, so the anchor can be missing | `Footer`, `components/Reviews.tsx` | Hide the link when there are no reviews, or link to the Google profile | Dev |
| M8 | Site-wide followed outbound link "Developed by ASIF RANA" on every page | `Footer` in `Chrome.tsx` | Add `rel="nofollow noopener"`. A followed credit link on every page can look like a paid link | SEO |
| M9 | Call and WhatsApp buttons repeat. Desktop shows WhatsApp in the top bar and as a floating button. Mobile shows the phone number in the top bar and again in the bottom bar | `TopBar`, `WhatsAppFloat`, `MobileActionBar` | Not an SEO issue. Hide the top-bar phone on mobile, since the bottom bar already has Call | Dev |

### Admin menu duplication (not public, but confusing for staff)

- 19 of 24 admin sidebar items are placeholders (`built: false`) that open "This section isn't built yet" (`src/app/admin/(panel)/nav.ts`).
- Several were copied from EasyTrip but match no feature on this site: **Activities, Insurance Countries, Insurance Plans, Transport Locations, Vehicle Types, Transport Routes, Careers, Destinations**. The Bookings description mentions "Cash on Delivery and Pay at Branch", which this site does not offer.
- **Fix (Dev):** remove the items that match no public page. Keep SEO, Blog, Flight Routes, Umrah and Tour Packages, Visa and Reviews as the roadmap. The admin layout is already `noindex`.

### Metadata

| # | Problem | Where | Fix | Owner |
| --- | --- | --- | --- | --- |
| S1 | 8 meta descriptions outside 120–160 characters: home 164, `/visa` 176, `/deals` 106, `/tools` 118, PNR converter 116, baggage 111, Umrah calculator 99, visa checker 79 | page `generateMetadata` | Rewrite them. Add a test like EasyTrip's `src/lib/__tests__/seo-copy.test.ts` that fails the build | SEO |
| S2 | Titles and descriptions are scattered across page files. EasyTrip keeps them in one `seo-copy.ts` keyed by page, which admins can override | page files | Move the static-page copy into one `src/lib/seo-copy.ts`. This makes S1's test simple and gets the planned Admin → SEO screen ready | SEO |
| S3 | No `WebPage` schema with `dateModified` on any page; no `WebSite` schema | `src/lib/seo.ts` | Add `webPageSchema()` and `websiteSchema()`, as EasyTrip does with `createWebPageSchema` and `createWebsiteSchema` | SEO |
| S4 | No visible "Last updated" date on pages where prices and rules change (visa, Umrah, routes). EasyTrip shows `LastUpdated` with the same date as the schema | `visa/[slug]`, `umrah-packages/[slug]` | Show "Last updated" from each row's `checked`/`updated` date, only when set | SEO + Dev |
| S5 | Sitemap gives every URL `lastModified: now` and lists no images. EasyTrip sets `lastModified` only from real content dates and adds `images` | `src/app/sitemap.ts` | Add an `updated` date per data row. Leave `lastModified` out when there is none. Add each page's main image | SEO |

## Page-by-page

"EasyTrip has" lists only the patterns worth adopting. "Fix" lists what to change on Infinite Journey.

### Home `/`

- **EasyTrip has:** `WebPage` + `WebSite` + organisation schema on the page. Sections for reviews, destinations, airlines and blog.
- **Fix:**
  - Description is 164 characters; cut it to ≤ 160 (**SEO**).
  - Add `WebSite` schema (S3) (**SEO**).
  - There is no blog or "latest guides" section, so the 2 posts get no link from the homepage. Add a small latest-posts strip; the component already exists as `LatestPosts` in `sections.tsx` (**Dev**).
  - The trust strip shows unconfirmed numbers; see D4 (**Mgmt**).
  - The hero `umrah.jpg` is 960 px wide; see the earlier image tasks (**Dev**).

### Umrah hub `/umrah-packages`

- **EasyTrip has:** `ItemList` schema linking to each package, a `PageGuide` and FAQ.
- **Fix:**
  - The hub outputs **3 `Product` schemas**, one per tier (line 34), and each tier page outputs the same `Product` again. A hub should output an `ItemList` that points to the tier URLs. Keep one `TouristTrip` on each detail page (**SEO**).
  - All 3 hub schemas use `/images/umrah.jpg` whatever the tier (**SEO**).
  - Every tier shows "Price on request" because `fromPKR: null` (D1) (**Mgmt**).

### Umrah detail `/umrah-packages/[slug]` (13 pages + Hajj)

- **EasyTrip has:** `TouristTrip` schema, `LastUpdated`, related packages, contact CTA.
- **Fix:**
  - **Duplicate FAQ:** each page shows `[...p.faqs, ...umrahFaqs]`, so the hub's whole FAQ list and its `FAQPage` schema repeat on every Umrah page. Keep the shared FAQs on the hub only and give each page 3–5 questions of its own (**Content**, **SEO** to wire up).
  - **Near-duplicate tier pages:** Economy, Standard and Premium share the same `included` list, the same `umrahItinerary` ("sample 14-night plan"), the same `umrahTierFaqs` and the same 2 images. Only the hotel lines differ. Give each tier its own copy and its own hotel photos (**Content**).
  - Swap `Product` for `TouristTrip` and add "Last updated" (S4) (**SEO**).

### Flights hub `/flights`

- **EasyTrip has:** `PageGuide`, FAQ + `FAQPage`, breadcrumb schema.
- **Fix:**
  - No FAQ and no guide text. Add 4–6 FAQs (baggage, refunds, group fares, how booking works) (**Content**).
  - The `#insurance` section is reached from the header as if it were a page (M3) (**Dev**).

### Flight routes `/flights/[slug]`, hubs `from-*` / `to-*`, airlines `/airlines/[airline]`

- **EasyTrip has:** `ItemList` schema for the related-routes block; ISR (`revalidate`) so route data refreshes without a deploy.
- **Fix:**
  - Only 7 routes have an intro, so the rest are correctly `noindex` (**Content**: write intros).
  - City hubs are in the sitemap even with 1–2 routes (open from 1 Dec) (**SEO**).
  - Add `ItemList` schema to the related-routes block (**SEO**).
  - When Sabre is off, flight search shows **sample fares** (admin → Settings note). Make sure no sample price is ever printed into a page that Google indexes (**Dev**).

### Visa hub `/visa`

- **EasyTrip has:** `ItemList` + `FAQPage` + breadcrumb schema, `PageGuide`.
- **Fix:**
  - The description is 176 characters (S1) (**SEO**).
  - No FAQ, no intro text and no `ItemList` (**SEO** for schema, **Content** for the text).
  - Card text is the first sentence of each country summary, so the cards repeat the detail pages word for word (**Content**).

### Visa detail `/visa/[slug]` (15 pages)

- **EasyTrip has:** `LastUpdated`, FAQ, `WebPage` with `dateModified`.
- **Fix:**
  - **All 15 visas have `fee: null, processing: null, checked: null`**. Pages give no fee or processing time, which are the two things searchers look for. Fill in at least "processing time" and a "checked" date (**Content/Mgmt**).
  - Show "Last updated" from `checked` (S4) (**SEO**).

### Visa consultancy `/consultancy` (removed 30 Dec 2026)

The client only handles visas, so this page now redirects to `/visa`. Nothing below is still to do.

- **EasyTrip has:** a hub plus one page per country (`/visa-consultancy/[slug]`) with FAQ.
- **Fix:**
  - **Overlaps `/visa`:** both pages target the same countries and link to the same `/visa/*` pages, so they compete for "UK visa Lahore"-type searches. Make `/consultancy` clearly about the service (file review, refusals, interview prep), add a FAQ, and link to the visa pages rather than repeating them (**Content**, **SEO** to review).
  - Country consultancy pages are not worth building until there is real content for each one.

### Tours hub `/tours`, detail `/tours/[slug]`, `/tours/pakistan/[slug]`

- **EasyTrip has:** `ItemList` and `PageGuide` on the hub; related tours and a contact CTA on details.
- **Fix:**
  - Hub: no `ItemList`, no FAQ, no intro (**SEO** + **Content**).
  - **`/tours/pakistan` uses `redirect()`, which sends a temporary 307.** Use `permanentRedirect()` or a `next.config.ts` redirect (308) (**SEO**).
  - **Templated FAQs:** all 18 tours use `tripFaqs(name, visaNote)`, the same questions with the country name swapped. Add at least 2 questions per tour that are specific to it (**Content**).
  - All 18 tours have `fromPKR: null` and `checked: null` (D1).

### Hotels `/hotels`

- **EasyTrip has:** `PageGuide`, FAQ, a contact CTA.
- **Fix:**
  - The page is 4 cities with 3 tips each, which is thin (**Content**: add a FAQ and a short guide).
  - **Wrong photos:** Makkah uses `umrah.jpg`, **Madinah uses `hajj.jpg`**, and Dubai's photo is also the page hero (**Dev/Content**).
  - The 4 city sections have `id` anchors but no page of their own. That's fine for now; don't build city pages until there is content for them.

### Deals `/deals`

- **Fix:** **`deals` is an empty array**, so the page is an empty shell. It is still indexed, listed in the sitemap at priority 0.7, and linked from the menu and footer. Until there are real group seats, `noindex` the page, leave it out of the sitemap and hide the menu links. Switch all three on automatically when `activeDeals().length > 0` (**SEO** + **Dev**). The description is also 106 characters.

### Tools `/tools`, `/tools/[tool]`

- **Fix:**
  - 4 tool descriptions are under 120 characters (S1) (**SEO**).
  - The **"Visa checker"** tool ("pick a country to see documents and steps") does the same job as the `/visa` hub. Either make it do something different (passport + destination → answer) or `noindex` it and link to `/visa` (**SEO**).
  - **"Baggage allowance"** tells users to confirm with the agency rather than giving allowances. Check it is not thin (**Content**).

### Blog `/blog`, `/blog/[slug]`

- **EasyTrip has:** `BlogPosting` with a `Person` author, category hubs, related posts by category, cover images in the sitemap.
- **Fix:**
  - 2 posts, both dated 2026-11-29, author "Infinite Journey team" (an organisation, not a person) (**Content**: named author).
  - The blog index uses `t.home.blogTitle` as its H1 and has no intro text (**SEO**).
  - Category hubs are not needed until there are about 10 posts.

### About `/about-us`

- **Fix:**
  - The trust stats are unconfirmed (D4).
  - The licence list is empty, so no licence number is shown (**Mgmt**).
  - There is no team or office proof beyond the directors' names; office photos exist (`office.jpg`, `office-day.jpg`) and could be used. Add an `AboutPage` / `WebPage` schema (**SEO**).

### Contact `/contact`

- **EasyTrip has:** `WebPage` schema. Also a separate "Arrange a call" page.
- **Fix:**
  - `bankAccount: null`, so no company account is shown. The FAQ says "pay by bank transfer to the company account", so add the real account or change that FAQ answer (**Mgmt**).
  - Add `ContactPage` schema (**SEO**).

### Policies `/[policy]`

- Fine. They are low priority in the sitemap and show an `updated` date. Check that the `umrah-terms` page is not a near copy of the terms page (**Content**).

### 404 `not-found`

- Covered in the earlier docs (confirm it returns a real 404 status).

## Placeholder and dummy data

None of this is "fake" content shown as real. The code hides most empty values. But it leaves pages that look unfinished, and some placeholders still reach the live site.

| # | Data | Where | What visitors see | Fix | Owner |
| --- | --- | --- | --- | --- | --- |
| D1 | All prices `null`: 3 Umrah tiers, all Umrah pages, 18 tours | `src/data/umrah.ts`, `src/data/tours.ts` | "Price on request" on every card. Price is the main thing people search for ("Umrah package price 2027") | At least one real "from" price per tier with a `checked` date | Mgmt |
| D2 | `deals: []` | `src/data/deals.ts` | An empty `/deals` page that is in the menu and the sitemap | See the Deals section | SEO + Dev |
| D3 | `testimonials: []` | `src/data/testimonials.ts` | No video testimonials anywhere | 2–3 real Umrah group videos, with permission | Mgmt |
| D4 | Trust stats `11 / 100,000 / 1,200 / 90%` marked "confirm before launch" | `src/lib/site.ts` `stats` | Numbers shown on the homepage and About page that nobody has confirmed | Confirm each, or set to `null` | Mgmt |
| D5 | All 15 visas: `fee`, `processing`, `checked` = `null` | `src/data/visas.ts` | No fee or timeline on any visa page | Fill in processing time at least, with a date | Content/Mgmt |
| D6 | `licences: []`, `bankAccount: null` | `src/lib/site.ts` | No licence numbers (weakens trust for an Umrah agency); payment FAQ points to an account that isn't shown | Add real values | Mgmt |
| D7 | Currency rates all `null`, `updated: ""` | `src/lib/site.ts` `currency` | Nothing: the switch hides itself until a rate is set (`switchers.tsx`). Note that admin → Settings → Currency saves separate options the site never reads | Move rates into admin settings (step 1 of the dynamic-data plan) | Dev |
| D8 | "Sample" itineraries: one 14-night plan shared by all 3 Umrah tiers; tours marked "sample plan" | `umrahItinerary`, `tours.ts` | The same day-by-day plan on 3 pages | Fine to keep as "sample", but write one per tier | Content |
| D9 | Sample fares in flight search when Sabre is off | admin Settings → Sabre | Prices that are not real | Show "call for fare" instead of sample prices on the public site | Dev |
| D10 | Photos used as stand-ins: `umrah.jpg` ×14, `dubai.jpg` ×7 (also used for Sharjah), `turkey.jpg` ×6, `hajj.jpg` ×5 (also used for Madinah hotels), `uk.jpg` for Manchester and Birmingham | `src/data/*` | The same photo on many pages; Sharjah shows Dubai | Real photos per city/package, with descriptive file names | Content + Dev |

## Pages EasyTrip has that Infinite Journey doesn't

Build a page only when it has its own content. An empty page hurts more than a missing one.

| EasyTrip page | Recommendation for Infinite Journey |
| --- | --- |
| `/faq` (central FAQ + `FAQPage`) | **Yes, low effort.** Collect the shared FAQs here and link to it from the footer. This also fixes the duplicated Umrah FAQs |
| `/travel-insurance`, `/transportation` | **Only if the business sells them.** If yes, build them and keep them in the header. If no, remove them from the header (M3) |
| `/visa-consultancy/[slug]` country pages | **No**: visa consultancy was removed (30 Dec 2026) |
| `/blog/category/[category]` | **Later**, at about 10 posts |
| `/activities`, `/destinations/[slug]` | **No** for now; the tours cover this |
| `/careers`, `/arrange-a-call` | **No**; not needed for SEO. WhatsApp covers "arrange a call" |
| `/llms.txt` (in EasyTrip's SEO summary) | **Optional, low effort**: a short text file listing the main services and pages |

## Action list

**Technical SEO (owner: SEO lead)**

- [ ] `/deals`: `noindex`, leave out of the sitemap and hide menu links while `deals` is empty (with Dev)
- [ ] `/tours/pakistan`: permanent redirect (308) instead of `redirect()` (307)
- [ ] Umrah hub: replace the 3 `Product` schemas with one `ItemList`; one `TouristTrip` per detail page
- [ ] Stop appending `umrahFaqs` to every Umrah detail page (with Content)
- [ ] Add `WebSite`, `WebPage` (with `dateModified`) and `ItemList` schema to the hubs
- [ ] Rewrite the 8 out-of-range descriptions; move static-page copy into `seo-copy.ts` with a length test
- [ ] `rel="nofollow"` on the footer developer credit
- [ ] Visa checker tool: make it different from `/visa`, or `noindex` it
- [ ] Still open from 1 Dec: sitemap dates, `aggregateRating`, `BlogPosting`, thin city hubs

**Developers**

- [ ] Header: remove the duplicate Contact (M1) and the duplicate mobile service list (M2); add an active-page state (M5)
- [ ] Decide on Insurance and Transport in the header (M3), then align header, footer and sitemap (M6)
- [ ] No sample fares on the public site (D9)
- [ ] Fix the Madinah, Sharjah, Manchester and Birmingham photos (D10)
- [ ] Remove admin sidebar items copied from EasyTrip that match no feature here
- [ ] Optional: a central `/faq` page

**Content team**

- [ ] Guide text plus 4–6 FAQs for `/flights`, `/visa`, `/tours`, `/hotels`
- [ ] Separate copy, FAQs and photos for the Economy, Standard and Premium Umrah tiers
- [ ] 2 tour-specific FAQs per tour, on top of the template ones
- [ ] Intros for the flight routes that don't have one; a named author for blog posts

**Management**

- [ ] Real "from" prices for the Umrah tiers and top tours, with a `checked` date (D1)
- [ ] Confirm the trust stats (D4), licence numbers and company bank account (D6)
- [ ] Visa processing times (D5); 2–3 video testimonials (D3)
