# TODO

## Cut unused JavaScript (done 2026-12-17)

Lighthouse: "Reduce unused JavaScript". Baseline measured 2026-12-16 from a production build (Next 16, Turbopack).

**Why:** technical SEO / Core Web Vitals. Unused JavaScript slows LCP and INP and lowers the Lighthouse score.

**Rules:** changes must still pass the SEO checks for every section (`npm run check:seo`, `npm run check:seo-html`). Commit on `develop-nabeel` only, then push to `origin` and `nabeel`.

### Baseline (compressed JS, modern browsers)

| Pages | JS |
|---|---|
| Content pages (about, blog, visa, tours, umrah, …) | ~149 KB |
| Pages with the search box: home, `/flights`, `/flights/[slug]` (~110 pages, en + ur), `/hotels` | ~207 KB |

- About 135 KB of that is React and Next.js itself, which can't be cut.
- The ~56 KB extra on search pages is the search box. It loads its date picker and pop-ups as soon as the page opens:
  - the `react-day-picker` calendar and its date libraries (`date-fns`, `@date-fns/tz`), about two-thirds of it
  - Radix Popover / floating-ui for the date and passenger pickers, most of the rest
  - `HotelSearchForm`, which is imported even on flights-only pages
- Not worth chasing:
  - The ~38 KB polyfill chunk is `noModule`, so modern browsers skip it.
  - The site's own shared code (header, analytics, newsletter, mobile bar) is under 10 KB.
  - Admin code never loads on public pages.

### Plan

- [x] Load the calendar and popover only when someone opens a date or passenger field (`web/src/components/search/DateField.tsx`, `CountPopover.tsx`, `calendar.tsx`, `popover.tsx`).
- [x] Load `HotelSearchForm` only when the hotels tab is shown (`web/src/components/client/SearchBox.tsx`).
- [x] Keep the fields that are first painted the same size and look, so there is no layout shift (CLS) and the server-rendered HTML doesn't change.
- [x] Rebuild and re-measure the home page, a flight route page and `/hotels`. Target: about −56 KB on search pages.
- [x] Run `npm run check:seo` and `npm run check:seo-html`, then Lighthouse on the home page and a flight route page.

### Result (2026-12-17)

| Pages | Before | After |
|---|---|---|
| Home, `/flights`, `/flights/[slug]`, `/hotels` (en + ur) | 206.7 KB | 166.5 KB (−40 KB) |
| Content pages (e.g. `/about-us`) | 149.2 KB | 149.4 KB |

- Lighthouse (mobile), home and `/flights/lahore-to-dubai`: "unused JavaScript" 65 → 28 KiB; script transfer 212 → 171 KiB; CLS 0; TBT 150 → 70 ms (home), 150 → 140 ms (route).
- The rest of the gap to −56 KB is the flight form itself (airport search, form logic, icons, ~16 KB): it renders the visible box, so it stays.
- Server HTML unchanged apart from attribute order. `check:seo` and `check:seo-html` pass (no new issues, no lost links).
- Browser-tested on `/`, a route page, `/hotels`, `/ur/hotels` (desktop and phone width): open, pick a day, toggle, Escape, outside click, focus return, travellers steppers, no console errors.

### How to measure

- `next build` doesn't print route sizes with Turbopack. Use `npx next analyze -o`, then `npx next analyze export --route '<route>'` to get the size of each module in each chunk.
- If a local `next start` is serving `web/.next`, build in a copy so you don't break it.

## LCP render delay (investigated 2026-12-18)

PageSpeed / Lighthouse (mobile) puts LCP at about 3.4 s on the homepage and the hubs, over the 2.5 s target. It reports about 2.4 s of that as "element render delay": time after the hero photo has arrived.

**Finding:** that render delay comes from how Lighthouse simulates a slow phone, not from the page. Real throttled loads don't show it.

- Lighthouse loads the page at full speed, then estimates 4G and a 4× slower CPU from that trace. For LCP, it counts every script that finished downloading and started running before the LCP paint as something the paint waited for (Lantern's `LargestContentfulPaint.js`).
- At full speed, the CSS and the photo arrive by ~60 ms and the JS by ~80 ms. The first frame (style, layout 68 ms, paint) runs from 64 to 162 ms and is on screen at 217 ms. React and Next (~170 KB) start running at 165 ms, before that. So Lighthouse charges their download at 1.6 Mbps and their run time ×4 to LCP. That is the ~2.4 s.
- Proof: a proxy that holds the `.js` files back 300 ms (same bytes, same work) gives LCP 1.52 s and performance 100 on `/` and on `/visa`, instead of 3.36 s and 92.
- Real Chrome with throttling applied (DevTools throttling, 4 runs): LCP 2.5–2.6 s, and the JS finishes at 3.6 s, after the paint. The photo (in at 1.5 s) waits for the render-blocking stylesheet (in at 2.3 s), then ~260 ms of style and layout. DevTools throttling adds 562 ms to every request, so this overstates the stylesheet's cost; a real 4G connection pays about one round trip for it.
- Fast network with a 4× slower CPU: LCP 0.26–0.44 s.

### Options

| Option | Throttled Chrome | Lighthouse (simulated) | Cost |
|---|---|---|---|
| `experimental.inlineCss` | FCP 2.6 → 1.1 s, LCP 2.6 → 1.6 s | LCP 3.4 → 3.5 s, score 89–92 → 86–88 | The CSS is sent twice in the first HTML (`<style>` and RSC payload, a known Next limitation): `/` grows 29 → 53 KB Brotli. Experimental flag. |
| `content-visibility: auto` on sections below the fold | First layout 1,245 → 185 objects; cold layout ~55 → ~32 ms (unthrottled) | Small | The numbered eyebrows use a CSS counter, which style containment would reset to "01" in every section. |
| Start Next's scripts after the first paint | Small | LCP ~1.5 s, score 100 | Hacks the framework's bootstrap to move a lab number. Not recommended. |

`experimental.inlineCss` turned on 2026-12-18 (`web/next.config.ts`); the other two are not done.

### Next

- Check field data, which is what Google ranks on: the "real users" part of PageSpeed Insights and the Core Web Vitals report in Search Console, once the redesign is live.
- Decide whether `inlineCss` is worth the bigger HTML. Measure it on a Netlify preview first: Netlify serves Brotli, and its HTTP/2 prioritisation decides how much the stylesheet really waits.

### How to measure

- The hero is optimized only when the build knows the storage URL (`SUPABASE_STORAGE_URL`, or `SUPABASE_STORAGE_PUBLIC_URL` for read-only tests). Without it, the photo is served full size (127 KB) from Supabase and "load time" dominates instead.
- Lighthouse's LCP breakdown table shows simulated phases. The `lcp-breakdown-insight` in the JSON shows the real, unthrottled ones. Use `--throttling-method=devtools` to see what a throttled Chrome actually does.

## Travel insurance: its own page, built from admin (planned 2026-12-21)

Today insurance is only a band on `/flights` (`#insurance`, `InsuranceBand` in `web/src/components/hubs/HubSections.tsx`), and the header's Insurance link goes there. Admin has two "not built yet" items: Insurance Countries and Insurance Plans (`web/src/app/admin/(panel)/nav.ts`).

**Goal:** a separate `/travel-insurance` section, as EasyTrip has (`travel-app/src/app/travel-insurance/`), where every price, plan, country and line of text comes from admin. Build it **one admin section at a time**: each step adds one admin area, makes the page read it, and is tested and committed before the next one starts.

**What we take from EasyTrip:** the page layout, the plan and country data model, the price rules (`travel-app/src/lib/insurance.ts`), the guide sections and the country pages.
**What we leave out:** Prisma (we use Supabase over REST), the online booking form and payment (`/travel-insurance/book`). Here, choosing a plan opens the request form on the website with the trip and plan filled in; it is saved in Admin → Bookings with the customer's name and phone, and an adviser then follows up on WhatsApp (changed 2026-12-24: it used to open WhatsApp first). No sample prices: a plan with no price is not shown.

**Rules for every step:** `docs/ADMIN_DRIVEN_SITE_PLAN.md` rules 1–9 (one source of truth, seed before switch, fallback, empty hides, validate in admin, Media picker for images); SEO rules (`docs/FRONTEND_REDESIGN_PLAN.md` §7, `npm run check:seo`, `npm run check:seo-html`); test admin locally (`next start -H localhost`, local DB only); commit on `develop-nabeel`, push to `origin` and `nabeel`.

### Step 0: Inputs and decisions (before any code)

- [x] Management supplied the United Insurance price sheet (Aug 2023 PDF, 2026-12-22): 6 plans in 3 regions (Schengen & Turkey: Diamond, Gold; rest of the world, not USA/Canada/Turkey/Australia: Silver, Standard; worldwide: Platinum, Gold Plus), single and family prices for 7 days to 2 years, +50/75/100% for ages 66–75/76–80/81–85, family = husband + wife + 3 children under 18. Loaded by `web/supabase/insurance-seed.sql`.
- [x] Prices are in PKR (confirmed 2026-12-24); the seed and the admin default already use it.
- [ ] **To confirm with management:** the sheet's "Silver (Oman/South Africa)" heading (entered as an ordinary rest-of-the-world plan); whether family plans with a parent over 65 cost more (the site says the adviser confirms); whether Iran, Iraq, Syria and other high-risk countries should stay in the list (only Israel is left out).
- [x] URL: `/travel-insurance` (EasyTrip's, matches searches such as "travel insurance Pakistan"). Country pages at `/travel-insurance/<country>`. (Default taken 2026-12-21.)
- [x] `/flights#insurance` band: kept as a short teaser with a link to the new page; its id stays `insurance`, so old links still land on it.
- [x] Urdu: English only at first (`isTranslated` keeps `/ur/travel-insurance` noindex and out of the sitemap and hreflang until translated). The quote form's strings are in both dictionaries.

### Step 1: Page shell from the existing admin areas (no new tables) — done 2026-12-21, not committed yet

The page exists and is fully editable before any insurance data does.

- [x] Route `web/src/app/[lang]/travel-insurance/page.tsx`, built like the other hubs (`visa/page.tsx`): hero → sections → FAQ.
- [x] Admin → Page Content: add `insurance` to `bannerPages` (`web/src/lib/page-banners.ts`), `guidePages` (`web/src/lib/page-guide-blocks.ts`) and the FAQ groups (`web/src/lib/service-faqs.ts`), and to `contentPages` (`web/src/lib/page-content.ts`). Defaults written from EasyTrip's `travelInsurance` guide (`travel-app/src/lib/page-guide-defaults.ts`) in our own words and plain text format: intro, "What does travel insurance cover?" (cards), "Who it is for" (text), "Documents needed" (checklist), related links.
- [x] Admin → SEO: add `insurance` to `seoPages` (`web/src/lib/seo-copy.ts`): title 54, description 153.
- [x] Hero has a quote form (`web/src/components/search/InsuranceSearchForm.tsx`: plan type, travellers by age band, destination, trip length, month) that goes to `/enquiry?kind=insurance` like the other searches. Its destinations are a fixed list until Step 3; Step 4 adds the plan results.
- [x] Schema: `BreadcrumbList`, `FAQPage` when there are FAQs, as the other hubs. No `WebPage` (EasyTrip has one): redesign plan §7 rule 24 says no new schema types without a separate decision.
- [x] Header Insurance link and a footer services link (`web/src/components/Chrome.tsx`), and `go.insurance` (`web/src/lib/page-guides.ts`) → `/travel-insurance`. `/flights#insurance` band is a teaser linking to it.
- [x] Local DB `page_guides` row: the 4 saved "Plan the rest of your trip" cards (visa, tours, hotels, consultancy) repointed from `/flights#insurance` to `/travel-insurance`. Live since 2026-12-28.
- [x] Sitemap entry (`check:seo-html` reads its pages from the sitemap).
- **Done when:** banner, sections, FAQs and SEO for the page can all be changed in admin, and `check:seo` / `check:seo-html` pass.
- **Result (2026-12-21):** production build against the local DB; `check:seo` and `check:seo-html` pass (no new issues, no lost internal links); lint and types clean. Browser test, 26 checks passed: form validation and focus, picks, family plan, travellers, enquiry details, Change search link, flights teaser, header active state, no sideways scroll at 390px, admin Page Content shows the page, a save shows on the site without a deploy, reset restores the default, no console errors. Test edits undone in the local DB.
- Noticed: saving any page in Page Content also stores every untouched default banner in `page_banners` (it saves the merged list). Harmless, but it means defaults stop updating from code for those pages after any save.

### Step 2: Admin → Insurance Plans — done 2026-12-22, not committed yet

- [ ] Table `insurance_plans` in `web/supabase/schema.sql`: `id`, `insurer`, `name`, `regions` (schengen / usa / worldwide), `coverage` (text, e.g. "EUR 30,000"), `currency`, `prices` (json: duration → individual, family), `features` (json: label, value), `discount_percent` (0–90), `insurer_logo` + alt (Media), `is_active`, `sort_order`, `created_at`, `updated_at`.
- [ ] `web/src/lib/insurance.ts`: durations, types, regions and price rules ported from `travel-app/src/lib/insurance.ts` (no DB access, usable by client code). Unit-test the price and discount maths.
- [ ] Admin screen `web/src/app/admin/(panel)/insurance-plans/` (list, add, edit, duplicate, activate, reorder, delete), like the Blog admin. Validation: at least one region and one price, discount 0–90, logo alt text. Mark `built: true` in `nav.ts`.
- [ ] Public read through the data cache with a tag; save calls `updateTag()` + `revalidatePath()` for the insurance pages.
- [ ] Page reads it: auto blocks `insurance-prices` (starting prices per region and duration) and `insurance-companies` (insurers with logos). Empty → hidden.
- **Done when:** adding or repricing a plan in admin changes the price table on `/travel-insurance` with no deploy; an inactive plan disappears.

### Step 3: Admin → Insurance Countries — done 2026-12-22, not committed yet

- [ ] Table `insurance_countries`: `code` (ISO-2, key), `name`, `slug`, `region`, `is_active`, `indexable`, `seo_title`, `seo_description`, `intro`, `requirements` (plain text), `faqs` (json), `details` (plain text format, no HTML), `created_at`, `updated_at`.
- [ ] Admin screen `web/src/app/admin/(panel)/insurance-countries/`: list with search and region filter, edit form, "Import starting list" (EasyTrip's default codes; region worked out from Schengen / high-cost lists). Validation as SEO rules. Mark `built: true`.
- [ ] Page reads it: auto blocks `insurance-destinations` (popular countries), `insurance-countries` (all, grouped by region) and `schengen-insurance` (Schengen countries, linked to our Schengen visa page).
- **Done when:** a country can be added, edited, hidden or set to noindex in admin and the hub lists update.

### Step 4: Search and plan comparison (WhatsApp, not online booking) — done 2026-12-22, not committed yet

- [ ] `web/src/components/search/InsuranceSearchForm.tsx` in the hero, using the same fields and styles as the other search forms (`OptionField`, `CountPopover`): destination country, duration, individual / family, travellers. Loads its pop-ups only when opened (keep the JS budget in "Cut unused JavaScript").
- [ ] `/travel-insurance/search` (noindex, not in sitemap): plans that match the region, duration and type, price after discount, features. Each plan has "Get this plan on WhatsApp" with the trip and plan in the message, plus the enquiry form (`web/src/components/search/enquiry.ts`).
- [ ] Only offer durations and types that have a plan (as EasyTrip does).
- **Done when:** searching "Germany, 15 days, family, 4" shows the right Schengen plans at the admin prices, and the WhatsApp message carries those details.

**Changed 2026-12-24: the website first, then WhatsApp.** "Get this plan on WhatsApp" saved a lead with no name or phone. Now, as on EasyTrip, "Book this plan" opens `/enquiry?kind=insurance` (`requestPath` in `web/src/lib/insurance.ts`): name and phone required, saved as a lead with a reference, WhatsApp offered only after that. The country pages ("Compare plans", "Send a request") and the insurance band on `/flights` follow the same rule, and the default texts no longer send people to WhatsApp for a quote. EasyTrip also asks for each traveller's passport number, date of birth and CNIC, an address and a nominee; we don't (the FAQ says those are only needed when we book). Browser test 23/23 on the production build and the dev server.

**The rest of the site too (2026-12-24).** Umrah, Hajj and tour packages (booking card; the phone bar's "Get a quote" goes to the card), deals, flight route and airline pages, the baggage links and the Umrah calculator now open `/enquiry` with the details filled in (`enquiryPath` in `web/src/lib/enquiry.ts`; new kinds `hajj`, `deals`, `question`). The visa and consultancy forms save the request themselves, with name and phone required (`QuoteForm`). Default texts and the matching saved texts in the local DB no longer say to ask on WhatsApp; **live keeps the old saved texts** until the local content is pushed. Still direct WhatsApp, as general contact: top bar, menu, footer, floating button, phone bar, homepage adviser card, office map, contact page. Tested on the production build: 45 checks for these pages, 23 for insurance, `check:seo-html` clean.

### Step 5: Country pages `/travel-insurance/<country>` — done 2026-12-22, not committed yet

- [ ] Page per active country, rendered on first visit and cached; admin saves revalidate it. Detail layout from `web/src/components/ij/DetailKit.tsx`.
- [ ] Content: title and intro (admin, else generated from the country name, as `travel-app/src/lib/insurance-country-content.ts`), starting prices for its region, requirements, what's covered, details, FAQs, link to the country's visa page, other countries in the region.
- [ ] SEO: `indexable = false` → `noindex` and left out of the sitemap; `updated_at` → "Last updated" and sitemap `lastModified`. `FAQPage` only when the page has FAQs. Breadcrumbs Home → Travel insurance → Country.
- [ ] Start with few indexable countries (Schengen members, UK, USA, Canada, Saudi Arabia, UAE, Turkey) that have hand-written intros; the rest stay noindex until written (thin-page risk).
- **Done when:** editing a country's requirements in admin updates its page and "Last updated"; noindex countries are not in the sitemap.

**Result of Steps 2–5 (2026-12-22):** tables `insurance_plans` and `insurance_countries` in `schema.sql`, created and seeded in the **local DB only** (live untouched; `push-db-to-live.sh` now copies both, newer `updated_at` wins). Differences from the plan above:
- Regions follow the sheet: `schengen` (Schengen countries & Turkey), `world` (rest of the world), `usa` (USA, Canada & Australia); a worldwide plan covers all three. Durations are the sheet's (7, 10, 15, 21, 31, 62, 92, 180 days, 1 and 2 years).
- Plans also store `age_loadings` (percent per age band, empty = not sold) and a `note`. The search counts travellers by age band and prices each one; family = up to 2 adults and 3 children.
- Countries have `revised_at` ("Last updated", sitemap date: moves only when the page text changes) besides `updated_at` (any save), like the blog's `revised_on`. No `slug` lock until a page has been in Google; "In Google" needs the country's own intro (≥120 characters). All 160 countries start noindex, so the sitemap has none until someone writes intros.
- Hub automatic sections: `insurance-plans`, `insurance-prices`, `insurance-schengen`, `insurance-destinations`, `insurance-countries` (no separate insurer list: one insurer; the plan cards show the logo when set).
- Country pages: no `Service`/`AggregateOffer` schema (EasyTrip has it; §7 rule 24), only breadcrumbs and FAQPage.
- Tested: types, lint, `check:seo` and `check:seo-html` (no new issues, no lost links, Germany page included while indexable), price maths against the sheet, and a browser test against the local DB, 27/27: form errors and focus, country search, family travellers, results and prices, length links, WhatsApp message and lead, enquiry link, 390px width, admin save/validate/hide reflected on the site without a deploy, "In Google" rule, sitemap. Test edits undone in the local DB.

### Step 6: Internal links and release

- [ ] Link from the Schengen, UK, USA and Canada visa pages, the visa and Umrah hubs' related cards, and the footer services list.
- [ ] Run `npm run check:seo`, `npm run check:seo-html`, Lighthouse on `/travel-insurance` and one country page (mobile), and a browser test of the search at phone width.
- [ ] Admin test while signed in: save, reset and reorder on each insurance admin area (local DB only).
- [ ] Update `docs/ADMIN_DRIVEN_SITE_PLAN.md` (Phase 0 table: Insurance built) once live.

## Catalogue sections in admin (planned 2026-12-24)

**State on 2026-12-29:** every section of the admin sidebar is built. The last ten (Destinations, Activities, Visa Consultancy, Transport Locations, Vehicle Types, Transport Routes, Reviews, Flight Routes, Airline Partners, Careers) are on `develop-nabeel`, with their tables on the local database only: not live yet. See Steps 4 to 6. Visa Consultancy was removed again on 2026-12-30 (last section of this file), so nine are left.

**Goal:** staff add, edit and hide these items in admin, as on EasyTrip, and the website updates without a deploy.

**Relation to the other plan:** this is the working plan for Phases 3 and 4 of [ADMIN_DRIVEN_SITE_PLAN.md](ADMIN_DRIVEN_SITE_PLAN.md). Its rules 1–9 apply here.

**Approach:** copy the pattern of our own Insurance Countries (`web/src/app/admin/(panel)/insurance-countries/`, `web/src/lib/insurance-data.ts`). From EasyTrip (`travel-app`) take only the field lists and rules, not the code: it uses Prisma, API routes and DaisyUI.

### Steps for every section

One section at a time; commit each before starting the next.

- [ ] **Snapshot:** production build on the local DB; save the text of the affected pages and run `npm run check:seo-html`.
- [ ] **Table:** add it to `web/supabase/schema.sql`, above the `grant` lines, with row level security on. Columns: the item's own fields plus `slug`, `is_active`, `sort_order`, `seo_title`, `seo_description`, `revised_at`, `created_at`, `updated_at`.
- [ ] **Seed:** `web/supabase/<name>-seed.sql` with the rows now in code, same slugs and text. Leave `revised_at` empty unless the page already shows a date, so the sitemap doesn't claim an update that didn't happen.
- [ ] **Read and write:** `web/src/lib/<name>-data.ts`, cached with its own tag. A failed read throws, so the last good page stays up; it must never look like an empty list or a 404.
- [ ] **Admin screen:** `page.tsx`, `actions.ts` and a list with an edit form. Every action calls `requireAdmin()`, checks the input, then `updateTag()` and `revalidatePath()`. Set `built: true`.
- [ ] **Website:** public pages, sitemap and internal links read the table. Remove `dynamicParams = false`, or a new item gives a 404 until the next deploy. Then delete the rows from `web/src/data/`.
- [ ] **Live script:** add the table to `web/scripts/push-db-to-live.sh` (newer `updated_at` wins).

**Done when:**
- The affected pages have the same text as the snapshot, and `check:seo` and `check:seo-html` show no new issues or lost links.
- In admin on the local DB: add, edit, hide, reorder and delete all show on the site without a deploy. Test edits undone.
- Lint and types are clean.

**Rules that are easy to miss:**
- The slug is locked once a page has been live. EasyTrip adds a random code to new Umrah slugs; we don't.
- "Last updated" and the sitemap date (`revised_at`) move only when the page's own content changes.
- An empty price shows "price on request". A price needs its basis and the date it was checked.
- Buttons go to `/enquiry` first, WhatsApp only after that.

### Step 0: Before any code

- [x] Commit the finished work on `develop-nabeel`: the redesign (`6b7c7df`), then travel insurance on its own (`6be5072`). Not pushed yet.
- [ ] Confirm the server uses the local DB (`SUPABASE_URL=http://127.0.0.1:54321`). `web/.env.local` points to live.
- [ ] Ask management for real prices, visa fees and processing times. None of the Umrah packages, tours, visas or flight routes has one. The build can start without them.
- [x] Move the database helper (`rest`, `RestError`), copied in `blog.ts` and `insurance-data.ts`, to one shared file, so the new sections don't add more copies: `web/src/lib/supabase-rest.ts` (2026-12-24).

### Step 1: Umrah Packages (`umrah_packages`) — built 2026-12-24, not live yet

- [x] Fields as in `UmrahTier` (`web/src/data/umrah.ts`): name, stars, distance, summary, images, nights, hotels, includes, excludes, itinerary, departures, price, sharing, date checked, FAQs. EasyTrip's model is one dated group trip, so keep ours.
- [x] Seed the 3 tiers. The itinerary and FAQs they share today are copied into each one.
- [x] Hajj goes in the same table with a `kind` column (`umrah` / `hajj`); its page stays at `/hajj-packages`.
- [x] The 11 topic pages (`7-nights`, `ramadan`, `from-lahore` …) stay in code. They share `/umrah-packages/<slug>` with the packages, so admin must refuse a slug they already use.
- [x] Used by: Umrah hub and detail pages, Hajj page, homepage, tour pages (related), sitemap. `web/src/lib/packages.ts` becomes async, and so do its callers.
- [x] Not included: the Umrah calculator's rates (`calculatorRates`), all still empty. Move them once there are real rates.

**Result (2026-12-24):** Admin → Umrah Packages (`web/src/app/admin/(panel)/umrah-packages/`), table `umrah_packages`, `web/src/lib/umrah-packages.ts` (rules) and `umrah-packages-data.ts` (reads and writes). The 3 packages and Hajj left `web/src/data/umrah.ts`; the topic pages, calculator rates and general FAQs stay there.
- **Staff can** add, copy, edit, hide, reorder and delete packages. Hajj has one row, which can only be edited; its Google title stays in Admin → SEO.
- **Prices:** still empty, so the site says the price is on request, as before. A price needs the date it was checked.
- **Dates:** "Last updated" and the sitemap date move only when the page's text or price changes. A package that has been live keeps its address.
- **Departures** that have passed drop off the page within a day, without a deploy.
- **Hidden packages:** 404, and links to them disappear from the hub, homepage, tour pages, blog posts and the link cards in Page Content.
- **Checked** (production build, local DB): 306 pages compared before and after, with the same text, links, images, schema and sitemap; `check:seo` and `check:seo-html` with no new issues or lost links; 45 browser checks. The new block in `push-db-to-live.sh` was tried on the local database only. Test edits undone.

**Still to do:**
- [x] Reword "Three hotel levels" (`umrahSub` in both dictionaries): done with the change below.
- [ ] Management: departure dates, and prices for full packages with hotels if we want to show them.
- [ ] Release (Step 7): table and code are live since 2026-12-28; Step 7 checks (admin save, Lighthouse, Rich Results) still to do.

**Changed 2026-12-24: packages by length of stay instead of three hotel levels.** The Economy, Standard and Premium packages are deleted. In their place are five packages (5, 10, 15, 21 and 28 days), priced per person in PKR with the visa included. They were first called "Umrah Visa"; an Umrah package already includes the visa, so the visa is no longer sold or named on its own. Addresses: `/umrah-packages/10-day-umrah-package`. The cards show the price and a "Get a quote" button that opens `/enquiry` with the package filled in.
- **Prices** are only in the database, not in `umrah-seed.sql`. They were converted once from SAR, so they do not follow the exchange rate: update them in Admin → Umrah Packages.
- **No hotel in the price:** a new choice under Room sharing, `none`. Such a package needs no hotels, and its price says "per person".
- **Text:** the Umrah page, its FAQs and the homepage say that flights, hotels and transport are quoted separately (code defaults and the stored rows).
- **Old addresses** forward (308) to `/umrah-packages` (`retiredSlugs` in `web/src/lib/umrah-packages.ts`), and admin refuses to use them again.
- [x] Delete the three old packages on live (`push-db-to-live.sh` does not delete rows): done 2026-12-28.

**Changed 2026-12-24 (later): the prices moved to the Visa section.** The five prices by length of stay are now visa types on a visa of their own, "Umrah visa" (`/visa/umrah-visa`, Admin → Visa Settings). `/visa/saudi-visit-visa` keeps its address and is only about visit visas ("Saudi Arabia visit visa"); the two pages link to each other.
- **Visa search:** "Umrah visa" is the first choice and opens `/visa/umrah-visa`, with the list of fees. The request form on a visa with several types asks which one. Flight and insurance pages for Saudi Arabia still link to the visit visa; Umrah pages link to the Umrah visa.
- **Umrah packages:** the five are hidden drafts without a price, so their pages give a 404 (never public, so not forwarded). The Umrah page, homepage and nights, month and city pages show no prices.
- **Umrah search:** with packages shown in admin, it lists them under the form, the closest length of stay first, each with "Get a quote". With none, it goes to the enquiry form as before.
- [ ] The service charge on the five Umrah visas is 0, so customers see the converted rate itself. Enter the charge in Admin → Visa Settings before release if there is one.
- [ ] Confirm whether the first transport leg (Shirka) is in the visa fee.

**Fixed 2026-12-24: the website still showed the deleted packages.** The package read was cached for a year and only an admin save cleared it, so rows changed outside admin (SQL, seed file, `push-db-to-live.sh`) never reached the pages.
- **Cache:** the package read now also expires after an hour (`umrah-packages-data.ts`), so pages that show packages are rebuilt at most once an hour. Tours, visas, insurance, blog and `site_settings` still wait for an admin save or a deploy.
- **SEO:** the price is in the Google description; the sitemap dates `/umrah-packages` by its newest package; each package links to the nearest lengths of stay, so the 28-day package is linked too.
- **Text:** SEO titles "10-Day Umrah Package Price from Pakistan" (local rows) and a new title ("Umrah Packages {year} from Pakistan with Prices") and description for `/umrah-packages` (code default and local `seo` row). The nights, city and December pages say "online" instead of "on WhatsApp".

### Step 2: Tour Packages (`tour_packages`) — built 2026-12-24, not live yet

- [x] Fields as in `Tour` (`web/src/data/tours.ts`). Seed 16 tours: 10 international, 6 in Pakistan.
- [x] Domestic / international decides the URL (`/tours/pakistan/<slug>` or `/tours/<slug>`), so lock it with the slug. Refuse the slug `pakistan`.
- [x] Used by: tour hubs and detail pages, homepage, Hajj and Umrah pages (related), visa pages, flight route pages, blog links, sitemap. A link to a hidden tour must disappear, not lead to a 404.

**Result (2026-12-24):** Admin → Tour Packages (`web/src/app/admin/(panel)/tour-packages/`), table `tour_packages`, `web/src/lib/tours.ts` (rules) and `tours-data.ts` (reads and writes). `web/src/data/tours.ts` is gone.
- **Type:** abroad, Islamic heritage or northern Pakistan. It sets the label on the photo and the address (`/tours/…` or `/tours/pakistan/…`), so a tour that has been live can't move in or out of Pakistan.
- **Prices, "Last updated", departures, locked address:** the same rules as Umrah Packages.
- **Hidden tours:** 404, and links to them disappear from the hubs, homepage, Hajj and Umrah pages, visa pages, flight routes, blog posts and the link cards in Page Content. A tour that a visa page links to can be hidden but not deleted.
- **Shared code:** the editor sections and checks that Umrah and tours have in common are in `package-editor.tsx` and `package-checks.ts`.
- **Checked** (production build, separate test database): 308 pages compared before and after, with the same text, links, images, schema and sitemap; `check:seo` and `check:seo-html` with no new issues or lost links; 52 browser checks for tours, and the 45 for Umrah again. The new block in `push-db-to-live.sh` was tried on the test database only.

**Still to do:**
- [ ] Management: real prices and departure dates.
- [ ] The 6 Pakistan tours have no hotels, inclusions, day-by-day plan, FAQs or photos, but the /tours/pakistan page and its Google description promise a day-by-day plan and hotels.
- [ ] Baku has no photo, so it is missing from the homepage.
- [ ] Release (Step 7): table and code are live since 2026-12-28; Step 7 checks (admin save, Lighthouse, Rich Results) still to do.

### Step 3: Visa Settings (`visas`) — built 2026-12-24, not live yet

- [x] Fields as in `Visa` (`web/src/data/visas.ts`): documents, steps, fee, processing time, date checked, FAQs, linked tour. Seed 13 visas with their current "Last updated" date (2026-11-29).
- [x] Use EasyTrip's checks: `stampUpdatedAt()`, `findVisaGuideIssue()` and `findVisaSeoIssue()` in `travel-app/src/lib/admin-settings/visa-settings.ts`.
- [x] Used by: visa hub and detail pages, tools, insurance country pages, blog links, sitemap. Flight routes and packages link to visa pages by slug, so hiding a visa must remove those links too.

**Result (2026-12-24):** Admin → Visa Settings (`web/src/app/admin/(panel)/visa/`), table `visas`, `web/src/lib/visas.ts` (rules) and `visas-data.ts` (reads and writes). `web/src/data/visas.ts` is gone.
- **Prices:** each visa has a list of visa types. Staff enter our rate (B2B) and the service charge; the website shows only the sum. While either is empty the page says the fee is on request, as before. A price needs the date it was checked.
- **Rates:** the 21 rates of the B2B price list (13 countries, confirmed 2026-12-24) are in the **databases only** (local, and live since 2026-12-24). They are trade prices, so they are not in `visas-seed.sql` or anywhere else in the repository; `push-db-to-live.sh` copies them to live.
- **Hidden drafts:** Indonesia, Sri Lanka, Kenya, Vietnam, Cambodia, Bahrain, Nepal and Tajikistan have their types and rates, but no page until someone writes the summary, documents and steps. Kenya needed a new region, Africa.
- **Dates:** `revised_on` ("Last updated", sitemap) moves only when the page's text or customer price changes. A visa that has one has been live, so its address is locked.
- **Hidden visas:** links to them disappear from flight routes, packages, Umrah topic pages, insurance pages, blog posts and the link cards in Page Content.
- **Checked** (production build, local DB): 308 pages compared before and after, with the same text, links, images and schema; `check:seo` and `check:seo-html` with no new issues or lost links; 32 browser checks, including that no rate reaches the HTML. Test edits undone.

**Still to do:**
- [ ] Management: the service charge per visa type. No price shows until it is entered.
- [ ] Management: documents, steps and processing times for the 8 drafts, and visa types and rates for the 8 visas the price list doesn't cover (Dubai, Saudi Arabia, UK, Schengen, Turkey, Canada, Australia, Japan).
- [ ] Release (Step 7): table and code are live since 2026-12-28; Step 7 checks (admin save, Lighthouse, Rich Results) still to do.

### Steps 4 to 6: the last nine sections — built 2026-12-29, not live yet

All nine share one editor and one set of actions. `web/src/lib/catalog.ts` defines each section (table, fields, list columns); `web/src/app/admin/(panel)/catalog/` holds the editor, the checks (`check.ts`) and the actions; `web/src/lib/catalog-data.ts` reads and writes the tables. To add a field: a column in `schema.sql`, a line in `catalog.ts`, and the place on the website that shows it.

| Section | Table | Starts with | On the website |
|---|---|---|---|
| Airline Partners | `airlines` | 24 airlines | Logo wall, baggage tool, `/airlines/<address>` |
| Flight Routes | `flight_routes` | 34 routes | `/flights/<from>-to-<to>`, city pages, route lists |
| Activities | `activities` | 9 activities | "Things to do" on the homepage; `/activities/<address>` once it has a description |
| Destinations | `destinations` | empty | `/destinations/<address>`, linked from `/tours` |
| Reviews | `reviews` | empty | Homepage and About page, beside the Google rating; never review schema |
| Transport Locations, Vehicle Types, Transport Routes | `transport_locations`, `transport_vehicles`, `transport_routes` | empty | `/transport` with a search; the header link opens it once a route with a price is shown |
| Careers | `job_openings` | empty | `/careers`; footer link while a job is open; applications arrive in Bookings |

- Empty sections stay hidden: `/transport` and `/careers` are `noindex` and out of the sitemap until they have content.
- The Google rules are the same as before: a route without an introduction is `noindex`, and a city page is indexed from 3 routes. Cities stay in `web/src/data/places.ts`.
- Something in use (an airline on a route, a location, a vehicle, a destination with activities) can be hidden but not deleted.
- Tested on a separate database: all 620 pages are the same as before except the order of the cards on `/consultancy`; add, edit, hide, reorder and delete in the admin; saving every existing row again changes nothing.

**Still to do:**
- [ ] Content: transport prices, real reviews, destination guides, job openings (see [thingstodo.md](thingstodo.md) §3).
- [ ] Release (Step 7). The nine tables must be on live **before** the deploy, because the build reads them. `push-db-to-live.sh` creates and fills them; never run `flights-seed.sql` or `catalog-seed.sql` on live, or the rows get other ids than local.

### Step 7: Release (after each section or group)

- [ ] Before pushing, compare local with live: the script replaces every live `site_settings` row with the local one, not only the new tables.
- [ ] With approval, run `push-db-to-live.sh`, then deploy straight away. The tables must be on live first, because the build reads them.
- [ ] On live: check the pages, save one item in admin, check the sitemap, and run Lighthouse and the Rich Results Test on one page of each type.
- [ ] Tick the section off in `ADMIN_DRIVEN_SITE_PLAN.md`.

**State on 2026-12-28:** database and code are live. Checked on live: all 139 sitemap pages, images, internal links and redirects. Still to do: one admin save, Lighthouse and the Rich Results Test. Redirects from an address that matches a page route belong in `web/src/proxy.ts`, not `next.config.ts`: on Netlify the proxy's rewrite comes first.

### Not planned now

- **Bookings:** requests already arrive in Leads.
- **Deals:** in Phase 3 of the older plan, but it has no sidebar item and no deals exist. Decide after Step 2, since packages already have departure dates.

## Frontend and SEO content (2026-12-27/28)

Homepage: EasyTrip's sections plus our own; nothing removed yet. Umrah: no fixed packages, only the customized request (`/umrah-packages/customize`, saved in Bookings). Insurance: search, compare and booking as on EasyTrip (passport number, optional CNIC, address, nominee), saved as a pending booking; those personal details are not copied into alert emails.

Where the page texts live:

| Pages | Text |
|---|---|
| Hubs, homepage | `web/src/lib/{page-banners,page-guides,service-faqs,seo-copy}.ts`, overridden by the `site_settings` rows (Admin → Page Content, SEO). Change both. |
| Umrah topics | `web/src/data/umrah.ts` |
| Visas | table `visas` (Admin → Visa Settings); longer guides in `web/src/data/visa-guides.ts` |
| Flight routes, airlines, baggage table | tables `flight_routes`, `airlines` (Admin → Flight Routes, Airline Partners) |
| Flight city pages | `web/src/data/flight-hub-texts.ts` |
| Tours, Hajj | tables `tour_packages`, `umrah_packages`; `web/src/data/pakistan-tours.ts` |
| Insurance countries | table `insurance_countries` (12 countries have their own text and are in Google; `{price}` in the SEO description is the current starting price) |

`seo-baseline/` was saved again on 2026-12-28. Links removed on purpose: Serene Air (not flying; page is noindex), airlines no longer on a route, other cities' flights on the Umrah city pages, the Saudi visit visa on the Hajj page (it is not valid for Hajj).

## Ad clicks, lead counting, no visa consultancy (2026-12-30) — not live yet

- **Ad clicks:** `web/src/lib/ad-click.ts` keeps the Google click ID and the UTM tags of the first page in a cookie for 90 days. `/api/leads` and `/api/insurance-booking` save them with the booking: Admin → Bookings → Details.
- **Lead counting:** `generate_lead` is sent only when a request form is saved. A newsletter sign-up sends `newsletter_signup`; a tap on the WhatsApp button sends only `whatsapp_click`. The Tag Manager container on live already accepts all three.
- **Visa consultancy removed:** the client only handles visas. The page, its admin section, links, FAQs and texts are gone, in the code and in the local database. `/consultancy` redirects to `/visa` (`web/src/proxy.ts`). The local table `consultancy_visas` is no longer used; it was never on live.
- **Checked** on a production build with the local data: 620 pages with no mention and no broken link, `check:seo-html` with no new issues or lost links, and the tracking of the contact form, insurance booking, newsletter and WhatsApp button.
- [ ] Release with the other pending work (Step 7). The live database keeps the old consultancy texts until `push-db-to-live.sh` runs.
