# Front-End Redesign Plan: EasyTrip's sections, Infinite Journey's own look

Dec 16, 2026 · @Nabeel · **Status: approved. Phases 0–3 done; Phase 4 under way (package pages done), on `develop-nabeel`.**

## Goal

1. **Same sections as EasyTrip.** Every public page gets the same sections in the same order as the matching EasyTrip page (`travel-app`). EasyTrip's sections already work for this audience, so we reuse its structure.
2. **A completely different look.** Infinite Journey gets its own visual identity, taken from its logo and its original site (`infinite journey/style.css`): deep navy with a sky-to-cyan "horizon" gradient and the infinity loop. No EasyTrip colours, fonts, card styles, sliders, icons or wording are reused.
3. **No SEO loss.** URLs, `<h1>`s, JSON-LD, breadcrumbs, canonicals, hreflang and admin-edited content stay the same. Only the way pages look and the order of sections change.

Related docs: [EASYTRIP_COMPARISON_FIXES.md](EASYTRIP_COMPARISON_FIXES.md) (page-by-page gaps), [ADMIN_DRIVEN_SITE_PLAN.md](ADMIN_DRIVEN_SITE_PLAN.md), [TECHNICAL_SEO_PHASES.md](TECHNICAL_SEO_PHASES.md).

---

## 1. How the two sites differ in look

| | EasyTrip (do **not** copy) | Infinite Journey (new) |
| --- | --- | --- |
| Palette | Light page, navy `#1e426f`, **gold** `#b8913a` accent, pastel icon tiles in many colours | **Night navy** `#001f3f` / `#00142a`, **horizon gradient** `#1E90FF → #00c6ff` (from the original IJ site), sky blue `#0f7cc0` for buttons, warm sand `#f6f3ee` for light bands. Never gold. |
| Type | Montserrat, "display-font" headings | **Poppins** (already loaded): 700 for display (no 800: it would add another font file), 400/500 for body. Noto Nastaliq for Urdu stays. |
| Page rhythm | All-white page, one card row after another | **Dark and light bands that alternate** (night → sand → white → night). Each band has a clear edge. |
| Lists of cards | Horizontal **JS sliders** (`CardCarousel`) | **Bento grids** on desktop and **CSS scroll-snap rows** on phones. No carousel JS, and every link is in the server HTML. |
| Cards | White card, image on top, text below, thin border | **Image cards with the text on the photo** (gradient scrim at the bottom). Route cards look like **boarding passes**: a stub, a dashed tear line and IATA codes. |
| Icons | Pastel tiles, a different colour for each service | One colour: thin-line lucide icons in sky blue inside an **outlined circle**. White on dark bands. |
| Section headings | Centred or left `h2` + muted subtitle | Left-aligned. A small numbered eyebrow (`01 · Umrah`), the `h2`, and a thin gradient rule that **ends in an ∞ mark**. |
| Hero | Photo backdrop + white search card | Night-sky hero: one photo at 40% under a navy gradient, a **horizon glow** along the bottom edge, a **frosted-glass search panel**, and a **segmented pill** for service tabs. |
| Signature motif | none | **Flight-arc lines.** A thin dashed SVG arc (an ∞ curve) links sections and sits behind the route cards and the "How to book" steps. It is drawn once on scroll and is off when reduced motion is set. |

### Design tokens (changes to `web/src/app/globals.css`)

Keep the existing tokens and add:

```css
--color-horizon-from: #1e90ff;
--color-horizon-to:   #00c6ff;
--color-night:        #00142a;      /* = navy-950, used for dark bands */
--color-glass:        rgb(255 255 255 / 0.08);
--radius-card:        1.25rem;      /* unchanged */
--radius-pill:        999px;
--shadow-lift:        0 12px 32px -12px rgb(0 31 63 / 0.35);
```

New component classes: `.band-night`, `.band-sand`, `.band-white`, `.glass-panel`, `.eyebrow`, `.rule-infinity`, `.card-photo`, `.card-pass` (boarding pass), `.chip`, `.icon-ring`, `.snap-row`. Before release, every text/background pair is checked for WCAG AA contrast (4.5:1). The existing tokens already pass.

### Shared building blocks (new, in `web/src/components/ij/`)

| Component | Replaces / used by |
| --- | --- |
| `Band` | Wraps a section in a night, sand or white band, with an optional curved top edge |
| `SectionHeader` | eyebrow + `h2` + subtitle + "View all" link + ∞ rule (replaces `SectionTitle`) |
| `PhotoCard` | Tours, destinations, Umrah, blog (replaces `CardLink` and the look of `PackageCard`) |
| `PassCard` | Flight routes (replaces the look of `RouteList`) |
| `IconFeature` | "Why book", trust points, how it works |
| `SnapGrid` | Bento grid on desktop, scroll-snap row on phones (replaces every slider) |
| `FlightArc` | Decorative SVG arc (`aria-hidden`) |
| `DetailKit` | Title block, gallery, sticky booking card, fact grid, inclusions, itinerary timeline, mobile booking bar (see §4) |

---

## 2. Header and footer (`Chrome.tsx`)

| EasyTrip section | Infinite Journey now | Plan |
| --- | --- | --- |
| Sticky navbar with 9 services | Top bar + header with 7 icon tabs. "Insurance" and "Transport" are only jump links into other pages. | **Top bar** (call, WhatsApp, currency, language) stays, restyled night. **Header:** logo, a service **pill rail** (Flights · Umrah · Tours · Hotels · Visa · Consultancy), a "More" menu and a **"Plan my trip"** gradient button. **Remove the Insurance and Transport items** (decided Dec 16: IJ sells neither). Contact appears once. |
| Mobile menu | `<details>` dropdown | Full-height **bottom sheet**: services as an icon grid, then company links, then call/WhatsApp buttons. |
| Footer: Company · Explore · Help · Policies + badges row + bottom bar | Newsletter · brand block · Services · Company · Policies | Keep the newsletter band (horizon gradient). Columns: **Company · Explore · Help** (contact, WhatsApp, enquiry, tools) **· Policies**. Add a **badges row** (IATA/DTS licence numbers from `getBusiness()`, payment/trust marks if supplied). The bottom bar keeps the current credits, including the uncommitted "Powered by" line. |
| Floating review widget | WhatsApp float + phone action bar | Keep **WhatsApp float** and **MobileActionBar** (restyled). No review widget: the reviews section covers it. |

---

## 3. Homepage (`web/src/app/[lang]/page.tsx`)

EasyTrip order: Hero + search → Why book → Reviews → Destinations (domestic + international) → Promo banner → Things to do → Airlines → Blog.

| # | Section (EasyTrip order) | IJ source | Band | Notes |
| --- | --- | --- | --- | --- |
| 1 | **Hero + tabbed search** | `SearchBox`, `getBanner("home")` | night | Glass panel with tabs Flights · Umrah · Visa · Hotels · Tours. Below it, **service pills** like EasyTrip's product tabs, linking to each hub. One hero photo, no video (LCP budget). |
| 2 | **Why book with us** | `WhyUs` + `TrustStrip` merged | white | 4 `IconFeature`s + trust numbers + call/WhatsApp CTA. The trust numbers stay hidden until management confirms them (already the case). |
| 3 | **Customer reviews** | `Reviews` (Google) | night | Large rating number + stars on the left, a masonry of review quotes on the right. |
| 4 | **Destinations: Pakistan + international** | `cities` (`data/places.ts`), `tours` | white | Two `SnapGrid` bento grids of `PhotoCard`s, linking to existing tour/route pages. |
| 5 | **Promo banner** | `activeDeals()` / admin banner | gradient | Full-width banner with a curved clip. **Hidden when there is no active deal**, so nothing empty is shown (deals are empty today). |
| 6 | **Things to do → Umrah packages + Tours** | `UmrahTiers`, `ToursGrid` | sand | IJ does not sell activities. This slot holds IJ's own strengths: Umrah tiers (3-column "ladder") and tour `PhotoCard`s. |
| 7 | **Airlines** | `AirlineLogos` | white | Logo wall in a grid (not a marquee) linking to `/airlines/[airline]`. |
| 8 | **Blog** | `LatestPosts` | white | `SnapGrid` of `PhotoCard`s. |
| + | **Popular routes** (IJ extra) | `PopularRoutes` | sand | Kept for internal links to `/flights/[slug]`. Shown as `PassCard`s. |
| + | **How to book + FAQ** (IJ extra) | `HowToBook`, `Faq` | white | Kept: the FAQ schema and the text help SEO. Steps are joined by a `FlightArc`. |

---

## 4. Service hubs and detail pages

### 4a. Hubs: EasyTrip pattern = tool at the top → results/listing → admin guide → cross-sell rows

| Page | EasyTrip sections | IJ plan (in order) |
| --- | --- | --- |
| `/flights` | Search engine → guide → Destinations → Things to do → Blog | Hero with glass `SearchBox` (Flights) → popular routes (`PassCard`) → `PageGuideBlocks` → insurance note band → airlines wall → destinations → blog → FAQ |
| `/umrah-packages` | **Umrah configurator** → guide | Hero with an **Umrah planner** (the `UmrahQuote` fields restyled as a step panel: nights → hotel level → month → city → send on WhatsApp) → tiers ladder → package `PhotoCard`s → `PageGuideBlocks` → how to book → FAQ |
| `/tours`, `/tours/pakistan` | Filterable package list → guide | Hero → **filter chips** (region, duration; client-side over the server-rendered list, so links stay crawlable) → `PhotoCard` grid → guide → FAQ |
| `/visa` | Visa search + results → guide | Hero with **country search** (type-ahead over `visas`) → country `PhotoCard` grid → guide → FAQ |
| `/hotels` | Search engine → guide → Destinations → Things to do → Blog | Hero with glass `HotelSearchForm` → guide → destinations → blog → FAQ |
| `/consultancy` | Service request page (form + call/WhatsApp) → guide | Two columns: intro + `IconFeature`s on the left, `QuoteForm` on the right → guide → FAQ |
| `/deals` | (no direct match) | Hero → deals grid → guide. Empty state links to Umrah/Tours (no "no deals" dead end). |
| `/hajj-packages` | (no direct match) | Uses the new `DetailKit` (see 4b) |

### 4b. Detail pages: one `DetailKit` for every page type, following EasyTrip's detail layout

Order: **Breadcrumbs → title block** (title, duration/location chips, "last updated") **→ gallery** (1 large + 4 small, lightbox) **→ two columns:** main content | **sticky booking card** (price or "price on request", summary rows, WhatsApp/enquire buttons, trust notes) **→ fact grid → inclusions/exclusions → itinerary timeline** (vertical, joined by a `FlightArc`) **→ hotels / dates → enquiry section → FAQ → related `PhotoCard`s → mobile booking bar** (replaces the action bar on these pages).

| Page | Changes |
| --- | --- |
| `/umrah-packages/[slug]`, `/tours/[slug]`, `/tours/pakistan/[slug]`, `/hajj-packages` | `PackageDetail` rebuilt on `DetailKit`. Its sections (highlights, hotels, day-by-day, included/not included, dates, enquiry, FAQ, related) map one to one. |
| `/visa/[slug]` | Title + trust notes → sticky card (fee, processing time) → fact grid → **document checklist** → how it works → `QuoteForm` → FAQ → related |
| `/flights/[slug]` | Title (`LHE → JED` in boarding-pass style) → prefilled `SearchBox` → sticky fare card → airlines on route → good to know → FAQ → related routes |
| `/airlines/[airline]` | Airline header with logo → routes as `PassCard`s |

---

## 5. Other pages (restyle only, sections unchanged)

| Page | Plan |
| --- | --- |
| `/contact` | EasyTrip-style single panel: contact methods as `IconFeature` cards, office map/photo, `QuoteForm`, FAQ |
| `/about-us` | Night hero → who we are → directors → licences → what we arrange → why us → reviews → office |
| `/blog`, `/blog/category/*`, `/blog/[slug]` | `BlogHub` restyled with `PhotoCard`s. **Add a blog search box** (EasyTrip has one; it filters on the client over the server-rendered list). Post page: reading column, sticky sidebar, "plan your trip" CTA band. |
| `/tools`, `/tools/[tool]` | `IconFeature` grid; tool pages get a glass panel |
| `/[policy]`, `/enquiry` | Typography and spacing only |

---

## 6. EasyTrip pages that Infinite Journey does not have: **your decision needed**

These sections and pages would only "match EasyTrip" if Infinite Journey actually offers the service. Thin pages would hurt SEO, so the plan **does not build them** unless you approve each one:

| EasyTrip page | Recommendation |
| --- | --- |
| `/activities` (Things to do) | **Skip.** IJ does not sell activities. The home slot goes to Umrah + Tours (§3 #6). |
| `/travel-insurance` | **Not built** (decided Dec 16: IJ does not sell insurance). The header item stays and links to `/flights#insurance`. |
| `/transportation` | **Not built** (decided Dec 16: IJ does not sell transport). The header item stays and links to `/umrah-packages#transport`. |
| `/destinations/[slug]` | **Skip for now.** Destination cards link to existing tour/route pages. |
| `/faq` | **Skip.** FAQs already sit on each page with schema. A central page would duplicate them. |
| `/careers`, `/arrange-a-call` | Skip unless management asks. "Arrange a call" can be a WhatsApp link. |
| Sign-in, dashboard, booking, payment | **Out of scope.** IJ is enquiry-led (WhatsApp/form). |

---

## 7. SEO rules for every section

Every section and component built in this redesign must meet these rules. Phase 0 builds them into the shared building blocks, so a page that uses the blocks meets them by default. The automated check in §7.4 enforces them, and a section is not done until it passes.

### 7.1 Rules that apply to every section

**Markup and headings**
1. **One `<h1>` per page**, in the hero or the title block. A section never adds an `<h1>`.
2. **Each section is a `<section aria-labelledby="…">` with a visible `<h2>`.** Card titles inside it are `<h3>`. Levels are never skipped (`h2 → h4`).
3. **Headings are for structure, not looks.** The eyebrow (`01 · Umrah`), subtitles, prices, stats and badges are `<p>` or `<span>`, never `h*`. Footer column titles become `<p>` (today they are `<h2>`, which adds 4 extra `h2`s on every page).
4. **Real landmarks:** `<header>`, `<nav aria-label>`, `<main>`, `<footer>`. Breadcrumbs stay an `<ol>` inside `<nav aria-label="Breadcrumb">`.

**Content in the HTML**
5. **Server-rendered.** Every text, card and link is in the first HTML response. Sections are Server Components. `"use client"` is only for the interactive part (search form, filter chips, menu toggle), never for the content around it.
6. **Nothing that matters is hidden behind JavaScript.** FAQs use `<details>`/`<summary>`, so the answers are in the DOM. Search tabs only switch forms. Filter chips hide cards with CSS, and every card is still in the HTML.
7. **Text is text.** Headlines, prices and promo copy are HTML text over the image, never baked into a picture.
8. **Empty sections are not rendered at all** (no deals → no promo banner, no `display:none` shell, no "coming soon").
9. **Same content on phones and desktops** (mobile-first indexing). Layouts change with CSS. There is no separate mobile copy of a section with different text.
10. **No repeated boilerplate.** Shared blocks (why book, trust points, how to book) are short and appear in full only on the homepage. Hubs link to them or use page-specific text from Admin → Page Content, so pages do not repeat each other.

**Links**
11. **Real `<a href>` links** through `next/link` and `href(locale, path)`. Never `href="#"`, never `onClick` navigation, never `<button>` used as a link.
12. **Descriptive anchor text.** Write "All Umrah packages", not a bare "View all", "Read more" or "Click here". Google reads the visible text, so an `aria-label` does not fix it.
13. **One link per card.** The title link stretches over the card with `::after`, so the image, title and button are not 3 links to the same URL.
14. **Internal linking stays the same or grows.** Every hub, popular route and tour that is linked today is still linked after the redesign (checked by the link diff in §7.4).
15. **No new crawlable URLs by accident.** Filter chips, tabs and search state stay on the client and do not create indexable `?query` URLs. Any query URL that already exists canonicalises to the clean URL.
16. **External links** get `rel="noopener"`. The staff login keeps `rel="nofollow"`.

**Images**
17. **`next/image` for every content image**: `width`/`height` or `fill` + `sizes`, served through the existing Cloudflare loader. No CSS background images for content: Google Images does not index them.
18. **Alt text:** content images use the alt text from data or the media library, decorative ones use `alt=""`, and SVG motifs (`FlightArc`, ∞ rule) are `aria-hidden`.
19. **One LCP image per page** gets `priority`. Everything below the fold lazy-loads.

**Core Web Vitals**
20. **CLS < 0.1:** cards and galleries keep space with `aspect-ratio`. The sticky header has a fixed height. Fonts stay on `next/font` (no swap shift). The scroll reveal keeps content visible by default (as it does today).
21. **LCP < 2.5 s on 4G:** one hero photo, no video, no carousel or animation library. The glass effect is CSS `backdrop-filter`, with a solid fallback.
22. **INP < 200 ms:** little client JavaScript. Animations use only `transform`/`opacity`.

**Structured data**
23. **Schema matches what is visible.** FAQ schema only where those FAQs are on the page, with the same wording. Prices in schema only where the price is shown.
24. **Existing JSON-LD stays as it is:** Organization/TravelAgency, BreadcrumbList, FAQPage, Product/Offer, BlogPosting, CollectionPage + ItemList. The redesign does not add or remove schema without a separate decision.
25. **Hub listings (Umrah, tours, visa, flights, deals)** get `CollectionPage` + `ItemList`, using the helper already in `src/lib/seo.ts` (it is only on the blog today). This was flagged in the EasyTrip comparison.
26. **"Last updated"** is shown on detail pages only where the data has a real date, and matches `dateModified` in the schema.

**Language**
27. **Urdu:** every new text string goes in `src/lib/dictionaries` (`en` and `ur`), never hard-coded English. `lang`/`dir`, hreflang and the `noindex` on untranslated `/ur` pages stay unchanged.

### 7.2 Section-specific rules

| Section / block | Rule |
| --- | --- |
| Hero + search | The `<h1>` is page text from Admin → Page Banners, not a slogan in an image. Search fields have `<label>`s. Tabs use `role="tablist"`, and only the active form is interactive. |
| Service pills / header rail | One `<nav aria-label="Services">`. The mobile sheet reuses the same list instead of rendering a second copy of the links. |
| Why book / trust | Stats appear only when confirmed (already the case). No made-up numbers in text or schema. |
| Reviews | Review text is in the HTML, with the reviewer name and a link to the Google profile. **No new review schema** (see the question in §10). |
| Destinations / tours / blog grids | `<ul>` of cards, an `<h3>` per card, one stretched link per card, descriptive "All …" link. |
| Popular routes (`PassCard`) | City names are text, with the IATA codes in `<abbr>`. The anchor text is the route ("Lahore to Jeddah flights"). |
| Promo banner | HTML text. Rendered only while a deal is active. Links to an indexable page. |
| Airlines wall | Each logo has its airline name as alt text and links to `/airlines/[airline]`. |
| FAQ | `<details>` list. The wording matches the FAQPage schema exactly (one data source for both, as today). |
| Detail gallery | The first photo is the LCP image. The lightbox is client-only, but all `<img>`s and their alt text are in the HTML. |
| Sticky booking card / mobile bar | Prices use `Price` (the PKR value is in the HTML). The bar does not cover content (body padding stays). |
| Itinerary timeline | `<ol>` with `<h3>` per day. |
| Breadcrumbs | Unchanged markup and schema. Restyled only. |
| Footer | Column titles are not headings. Policy links keep their current URLs. No keyword-stuffed link blocks. |

### 7.3 What Phase 0 builds for this

- The building blocks in §1 put rules 2–3, 11–13, 17–20 into the markup: `SectionHeader` always renders `<section aria-labelledby>` + `<h2 id>`, `PhotoCard` always renders `<h3>` + one stretched link + `next/image`, `SnapGrid` always renders a `<ul>`, `Faq` always uses `<details>`.
- Each block's props **require** what SEO needs (`alt`, `title`, `href`, descriptive `allLabel`), so TypeScript stops a section from leaving them out.

### 7.4 Automated check (new in Phase 0, run on every PR)

A new script, `web/scripts/check-seo-html.mts` (`npm run check:seo-html`), fetches the rendered HTML from `next start` for a sample of pages: home, each hub, one detail page of each type, contact, about, a blog post, and the same pages under `/ur`. It parses the HTML with `htmlparser2` (already installed through `sanitize-html`; it will be added as an explicit dev dependency). It **fails** when a page has:

- no `<h1>`, or more than one;
- a skipped heading level, or a `<section>` with no heading;
- an `<img>` with no `alt` attribute, or more than one high-priority image;
- an `href` that is empty or `#`, or a link whose whole text is "View all", "Read more", "Learn more" or "Click here";
- JSON-LD that does not parse, or a FAQPage question that is not in the visible text;
- a canonical that is missing or points to a different page;
- a duplicate `id`.

It also **writes a link diff**: the internal links of each page before and after the change, so any lost internal link shows up in review (rule 14).

Manual checks for each phase: Lighthouse on mobile (SEO 100, performance ≥ 90), the Rich Results Test on the changed page types, and a view-source check that the content is in the HTML with JavaScript turned off.

---

## 8. Other guardrails (applied in every phase)

- **SEO:** everything in §7. No URL, `<h1>` text, canonical, hreflang or sitemap changes. Breadcrumbs stay.
- **Performance:** LCP < 2.5 s on 4G, CLS < 0.1. One `priority` hero image per page and no hero video. Every image has `sizes`. The SVG motifs are inline and tiny. No new animation or carousel library.
- **Admin content:** page banners, guides, FAQs, SEO and blog still come from Supabase. Any new editable field (for example the promo banner) gets a code default **and** a `site_settings` row. Dev writes to the **live** DB, so new keys are added deliberately and listed in the PR.
- **Urdu / RTL:** every new component uses logical properties (`ms-`, `pe-`, `start`). Arcs and arrows flip under `dir="rtl"`. `/ur` is checked in each phase.
- **Accessibility:** AA contrast, visible focus rings, `aria-hidden` on decoration, and the reduced-motion rules already in `globals.css`.

---

## 9. Build order (one PR per phase, each previewed on Netlify before merging)

Every phase must also pass `npm run check:seo-html` (§7.4), and its link diff must show no lost internal links.

| Phase | Scope | Done when |
| --- | --- | --- |
| **0. Foundation** | Tokens, component classes, `components/ij/*` building blocks with the SEO rules built in (§7.3), the `check-seo-html` script, and a baseline run against the **current** site | `npm run build` + lint pass. Existing pages look unchanged. A baseline report and link list are saved, so later phases are compared with them. |
| **1. Chrome** | Top bar, header, mobile sheet, footer | Desktop/mobile/RTL screenshots. Menu has no duplicate or fake items. |
| **2. Homepage** | §3 | Lighthouse ≥ 90 performance on mobile. Rich Results test unchanged. |
| **3. Hubs** | §4a | Same checks on each hub |
| **4. Detail kit** | §4b | Umrah, tour, visa, route and Hajj pages on the new kit. Product/FAQ schema unchanged. |
| **5. Other pages** | §5 incl. blog search | Full-site click-through on desktop, phone and `/ur` |
| **6. Optional pages** | Only what you approve in §6 | Pages have real content before they go in the sitemap |

**Before Phase 1:** `Chrome.tsx` and `netlify.toml` have uncommitted changes (the "Powered by" credit). Commit them first, so the header/footer rewrite does not mix with them.

---

### Phase 0 results (Dec 16, 2026, branch `redesign/frontend`)

- **Built:** tokens and component classes in `web/src/app/globals.css`. Building blocks in `web/src/components/ij/`: `Section`/`SectionHeader`, `PhotoCard`, `PassCard`, `IconFeature`, `SnapGrid`, `FaqSection`, `FlightArc`, `InfinityRule`. Check script: `web/scripts/check-seo-html.mts`. `DetailKit` moves to Phase 4, where its pages are built.
- **Baseline** (`web/seo-baseline/`, current site, 192 pages incl. `/ur`, 5,152 internal links): **54 known issues**:
  - 32 generic "View all" links (homepage sections, Umrah sub-pages, `/tools`, in both languages);
  - 20 sections with no heading or label (route lists on `/flights/from-*` and `/flights/to-*`; the PNR and Umrah calculator tools);
  - 2 skipped heading levels (`/tools/visa-checker`, h1 → h3).

  They get fixed as each page moves to the new blocks.
- **Verified:** typecheck, lint and build pass. `check:seo-html` passes with no new issues and no lost links. The markup of all 192 pages is identical to before Phase 0. A temporary preview page rendered every block with real data in English and Urdu, at desktop and phone width, and passed every check. It was deleted afterwards.
- **Decisions made while building:**
  - Contrast: `accent` on sand is 4.07:1, so text on sand uses `brand-dark`. ~~White on the gradient is 3.2:1, so `.btn-horizon` uses night text.~~ Superseded Dec 16: every button, `.btn-horizon` included, is solid `accent` with white text, like "Get fares".
  - Card data text is `dir="auto"`, so English package data on Urdu pages keeps its own order: the preview showed "nights / 8 days7" without it.
  - A bento `SnapGrid` needs 3 or 6 cards: other counts leave an empty cell.
  - The Urdu eyebrow has no capitals or letter spacing, because they break Nastaliq.

### Phase 1 results (Dec 16, 2026)

- **Header** (`web/src/components/Chrome.tsx` + `web/src/components/client/SiteHeader.tsx`, which replaces `ScrollHeader` and `HeaderMenu`):
  - Night top bar with call, WhatsApp, opening hours (large screens), currency and language.
  - White bar: logo · service rail (each icon in a soft chip above its label, about the size of EasyTrip's service icons; the current page gets a navy chip and an underline; the phone menu uses the same chips), the same seven services as the live site, in its order (Flights · Umrah · Hotels · Visa · Tours · Insurance → `/flights#insurance` · Transport → `/umrah-packages#transport`) · "Plan my trip" (links to `/contact`). No Menu button on large screens. The current service is highlighted, including on its sub-pages (`aria-current="page"` on the exact page).
  - **Only the services are in the header** (decided Dec 16). Deals, Free tools, Blog, About us, Contact and Consultancy are footer links only.
  - On phones, Menu opens a bottom sheet: service tiles, Plan my trip, and Call/WhatsApp. Escape, a tap outside, choosing a link, leaving the page or widening to the desktop layout closes it, and focus goes back to the Menu button.
  - **Every header link is in the HTML once.** Before, the 7 services were rendered twice.
- **Footer:**
  - Horizon line and glow, then the newsletter.
  - Brand block: address, phone, WhatsApp, email, hours and socials.
  - Columns: Services · Company · Help · Policies. Their titles are `<p>`: the footer had 4 `<h2>`s on every page and now has none.
  - A licences badge row, hidden until licences are entered.
  - The bottom bar keeps both credits and the nofollow staff login. Every footer link from before is kept.
- **Every button looks like "Get fares"** (decided Dec 16): `.btn-primary`, `.btn-accent`, `.btn-wa`, `.btn-outline` and `.btn-horizon` share one style, the logo's sky blue (`accent`) with white text (4.5:1) as a pill. This includes the WhatsApp buttons (no WhatsApp green), the phone call bar, the floating WhatsApp button and the traveller picker's Done. Filter chips, tabs and toggles are not buttons and keep their own look. The logo's navy `#003a6c` (`logo-navy`) marks the selected trip type and the active header service.
- **Checks:** typecheck, lint and build pass. `check:seo-html`: no new issues, no lost internal links. Screenshots checked at 1366, 1100 and 390 px, closed and open, in English and Urdu. Escape closing was tested in a browser.
- **Fixed while testing:**
  - On large screens the open menu showed as a bottom sheet, because the open state overrode `lg:contents`. Sheet styles now apply below `lg` only.
  - English contact data (hours, address) on Urdu pages is `dir="auto"`.
  - `PhotoCard` uses `lcp` (eager + `fetchPriority="high"`) instead of `priority`, which Next 16 deprecates.
- **Not changed (content):** `/flights` still has a "Travel insurance" block with a WhatsApp quote box (page-guide block `insurance-quote`). The `insurance` link card in `src/lib/page-guides.ts` still points to `/flights#insurance`. Both are page content for the content team to remove if insurance is not offered.

### Phase 2 results (Dec 16, 2026)

- **Built:** `web/src/app/[lang]/page.tsx` and `web/src/components/home/HomeSections.tsx`. The homepage's old sections in `sections.tsx` stay as they are, because the hubs and About still use them until Phases 3 and 5.
- **Order and bands:** night hero → Why book (white) → Reviews (night) → Destinations (white) → Promo (shown only while a deal is live) → Umrah & Hajj (sand) → Airlines (white) → Travel guides (sand) → Popular routes (white) → How to book (night) → FAQ (sand). The band colours differ from the §3 table, so that dark and light still alternate.
- **Decisions made while building:**
  - **Hero search** (decided Dec 16): the white card with the flights search only. There is no glass panel, no segmented tabs and no service pills, because the header already links to every service.
  - **Destinations:** International shows the 9 tours with photos as a bento grid, and Pakistan shows the 6 northern tours. The 6 Pakistan tours have no photos yet and show a navy placeholder. Flight destination hubs were not used, because only 4 of them are indexed. Tours are linked here, so the Umrah slot (§3 #6) holds the 3 Umrah tiers as a rising "ladder", plus a Hajj card.
  - **Eyebrows** are numbered with a CSS counter (`.eyebrow-count`), so a hidden section (no reviews, no deal) leaves no gap. Urdu uses Urdu digits.
  - **Airlines** shows only the 13 airlines that have routes, because the other airline pages are `noindex`.
  - **Bento** works with any multiple of 3 cards (the 9 tours fill 4 rows).
- **SEO:** one `<h1>`, then `h2 → h3 → h4` with no skipped levels. FAQ schema is unchanged (same flight FAQs). `check:seo-html`: no new issues, no lost internal links. The homepage's 8 "View all" links (EN + UR) are fixed, so 46 known issues remain. The homepage gained 21 internal links: 13 airlines, `/hajj-packages`, `/tours/pakistan` and the 6 Pakistan tours.
- **Performance (Lighthouse mobile, `next start` on localhost, 3 runs each):** before 85–88 (LCP 3.7–3.9 s), after 90–91 (LCP 3.4–3.5 s). CLS 0, SEO 100.
  - The LCP is the Admin hero banner. It was served full size from Supabase Storage (`unoptimized`, 129 KB WebP). Uploads now go through next/image's optimizer (`web/src/lib/storage/upload-hosts.ts`, shared with `next.config.ts`), and phones get a 19 KB AVIF. With the Cloudflare loader on (`NEXT_PUBLIC_CF_IMAGES=1`), uploads stay unoptimized, because a full URL would need Cloudflare's "any origin" setting.
  - Still open: LCP is 3.4 s, over the 2.5 s budget. Most of it is render delay (about 2.5 s after the image arrives). *Diagnosed Dec 18:* the delay comes from Lighthouse's simulation, not from the page. Lighthouse counts every script that started running before the first paint as something LCP waited for. With the JS held back 300 ms, the same page gets LCP 1.5 s and performance 100. Real Chrome with throttling applied gets LCP 2.5 s; there the photo waits for the stylesheet, not the JS. The search placeholder text fails contrast (`slate-400` on white, 2.6:1; accessibility 97). Neither is new in Phase 2. Re-measure on the Netlify preview before acting.
- **Content (not code):** the current hero banner has words baked into the photo ("Flights", "Book your perfect flight"). Rule 7 asks for text as HTML, so a banner without text would be better. Reviews render only when `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` or `NEXT_PUBLIC_GOOGLE_REVIEWS_URL` are set.

### Phase 3 results (Dec 18, 2026)

- **Built:** every hub in §4a except `/hajj-packages`, which is a detail page and moves to `DetailKit` in Phase 4.
  - `web/src/components/PageGuide.tsx`: each Admin → Page Content block is now its own band. A titled block is a `<section>` with its title as the `<h2>`; an untitled one is a plain band whose content brings its own headings. Bands alternate white and sand; "How to book" and "Travel insurance" are always night. Before, consecutive blocks shared one `<section>` with several `<h2>`s.
  - `web/src/components/hubs/HubSections.tsx`: the automatic blocks on the ij blocks. Routes are `PassCard`s by region, tours, visas, Umrah tiers and Hajj are `PhotoCard`s, plus departure-city chips, the night insurance band, the Umrah finder, the consultancy form and the deals section.
  - `PageHero` (`web/src/components/ui.tsx`) is the night-sky hero on every page that uses it, detail pages included. It has a `side` slot, used by the Umrah planner.
  - Hero tools: the flight search (`/flights`), the hotel search (`/hotels`), the Umrah quote form beside the text (`/umrah-packages`), filter chips (`/tours`) and a country finder (`/visa`).
  - Cross-sell rows under the guide on `/flights` and `/hotels`: six tours abroad, then the latest travel guides. The FAQ is `FaqSection` on every hub.
  - `/tours/pakistan` (not admin-driven): tour cards, the best-time table (`<th scope>` rows) and related links, as sections.
- **Decisions made while building:**
  - **Admin order is kept.** Staff still order the sections. Destinations, guides and the FAQ follow the last staff section.
  - **Umrah planner:** the existing quote form sits beside the hero text as one panel, not a multi-step wizard. The `umrah-quote` block now shows nothing where it is placed; its Admin label says so. `#quote` lands on the hero form, and the "Get a quote" hero button is gone, because the form is right there.
  - **Tour filters:** trip type (Islamic heritage / Holidays abroad / Northern Pakistan) and length (up to 5 / 6–7 / 8+ nights). The data has no region field, so trip type stands in for region. A list with no match hides its section. Nothing changes the URL. `/tours/pakistan` has no chips: its 6 tours are 4–6 nights.
  - **Visa finder:** the browser's `<datalist>` suggestions and a "Show visa" button that opens the first match. It gives no custom combobox ARIA to get wrong, and a miss is announced.
  - **Airlines on `/flights`:** every airline with a logo, as before, so no link is lost. The homepage still shows only airlines with routes.
  - **Main listings stack on phones** (`SnapGrid stack`); cross-sell rows stay swipeable.
  - **Hero photo:** `preload` + `fetchPriority="high"` (Next 16's `preload` replaces the deprecated `priority`); the homepage hero now uses the same since Dec 18. *Corrected Dec 18:* this does not load the photo sooner. React 19 already emits the same `<link rel="preload" as="image" fetchPriority="high">` for any `<img fetchPriority="high">`. A homepage build with and without `preload` differs only in the `loading="eager"` attribute. The 0.2–0.4 s LCP gap first measured on the hubs was run-to-run noise, not a missing preload.
  - **Old sections removed:** `DealsStrip`, `ToursGrid`, `PopularRoutes`, `HowToBook`, `AirlineLogos` and `LatestPosts` had no users left in `sections.tsx`.
- **SEO:**
  - **Rule 25:** `CollectionPage` + `ItemList` added on `/flights` (routes), `/umrah-packages` (tiers and finder pages), `/tours`, `/tours/pakistan` and `/visa`. It is left out when the listing block is hidden. `/deals` has no item pages, so it gets none.
  - The Umrah `TouristTrip`s, the breadcrumbs and the FAQ schema are unchanged.
  - `check:seo-html`: no new issues and no lost internal links on all 194 pages. `/flights` and `/hotels` each gained 9 links (6 tours and 3 guides). Each hub has one `<h1>`, no duplicate ids, and `#insurance`, `#transport`, `#pakistan` and `#quote` still land below the sticky header.
  - New strings are in the `hub` block of both dictionaries. Staff English text on `/ur` is still marked `lang="en"`.
- **Performance (Lighthouse mobile, `next start` on localhost, 2 runs each; before → after):**

  | Hub | Performance | LCP |
  | --- | --- | --- |
  | `/flights` | 90–95 → 93–94 | 2.9–3.3 → 3.0–3.2 s |
  | `/umrah-packages` | 90–95 → 93 | 2.9–3.4 → 3.2 s |
  | `/tours` | 93 → 91 | 2.9–3.1 → 3.4 s |
  | `/visa` | 89–93 → 91–92 | 3.1–3.7 → 3.4 s |
  | `/hotels` | 93 → 92 | 3.1 → 3.3 s |
  | `/consultancy` | 93 → 93–97 | 3.1–3.2 → 2.4–3.2 s |
  | `/deals` | 96–99 → 95 | 2.1–2.7 → 2.8–2.9 s |
  | `/tours/pakistan` | 96 → 95–96 | 2.7 → 2.7–2.8 s |

  SEO and accessibility are 100 on every hub, and CLS is 0. Script size is unchanged (+1–2 KB for the filter and finder). On `/tours` and `/visa`, more card photos now load early: the shorter landscape cards put 8 photos inside the lazy-load distance instead of 5. The LCP budget (2.5 s) was missed before too. Most of it is render delay (about 2–2.4 s after the photo arrives), the same as on the homepage and from the same cause: Lighthouse's simulation counts the JS (on `/visa`, LCP 3.36 → 1.52 s with the JS held back).
  - **CSS inlined (Dec 18):** `experimental.inlineCss` in `next.config.ts` puts the CSS in a `<style>` tag, so the hero no longer waits for a stylesheet request. Homepage, real Chrome with throttling applied, 3–4 runs: FCP 2.53–2.61 → 1.06–1.10 s, LCP 2.53–2.61 → 1.60–1.63 s. Lighthouse's simulated LCP does not improve (3.4 → 3.5 s, performance 89–92 → 86–88), because it still counts the JS and now the bigger HTML. Cost: the first HTML carries the CSS twice (`<style>` and the RSC payload, a known Next limitation), so `/` grows from 29 to 53 KB Brotli. Every page shares one stylesheet, so client-side navigations reuse the inlined copy and fetch no CSS. Browser-tested: hard loads, client-side navigation and Back, the date picker, `/ur` pages, admin; no console errors. To be confirmed on the Netlify preview and with field data.
- **Browser-tested:** the filter chips (combined filters, empty sections hidden and restored, reset, no URL change) and the finder (a miss, a match by name, a match by "uae", the Enter key). No console errors. Screenshots at 1366 and 390 px, English and Urdu.
- **Not checked yet:** the Rich Results Test on the Netlify preview (the JSON-LD parses and has the expected types locally).

### Phase 4 results, part 1: package pages (Dec 19, 2026)

- **Built:** `DetailKit` (`web/src/components/ij/DetailKit.tsx`): title block, gallery, main-column blocks (`DetailSection`, `FactGrid`, `TickList`, `Timeline`) and the sticky `BookingCard`. `PackageDetail` is rebuilt on it, so this covers every page that uses it: the 3 Umrah tiers, `/hajj-packages`, the 10 international tours and the 6 Pakistan tours. The 11 Umrah topic pages (`/umrah-packages/7-nights`, `/ramadan`, `/from-lahore`, …) moved to the hub's bands too.
  - **Package page order:** breadcrumbs → title (badge, `<h1>`, summary, duration and city chips) → gallery → main column (At a glance, Highlights, What's included, Day-by-day plan, Hotels, Dates) beside the sticky booking card → FAQ (sand) → "You may also like" (3 `PhotoCard`s) → booking bar on phones.
  - **Gallery:** 1 large photo + 4 small (5+ photos), + 2 (3–4 photos), + 1 (2 photos), or one wide photo. Pages with no photos (the Pakistan tours) show no gallery. Every photo is in the HTML; the ones that do not fit are `display:none` and, being lazy, not downloaded. The first photo is the page's only high-priority image.
  - **Lightbox** (`client/GalleryLightbox.tsx`): a native `<dialog>`, opened from any photo or the "N photos" chip. The large photo loads only when it is opened. Escape, a backdrop click or Close shut it, focus returns to the photo, and the arrow keys step (reversed on `/ur`).
  - **Booking bar on phones** (`client/PackageBookingBar.tsx`): price or "Price on request", Call, and WhatsApp with the package name filled in. It replaces the site-wide Call/WhatsApp bar on these pages with CSS only (`body:has([data-booking-bar]) [data-action-bar]`), at the same height, so the body padding still fits.
  - **Umrah topic pages:** night hero with the quote form beside the text (preset for the topic, as before) → the topic's own text → the three hotel levels (`UmrahTierCards`, as on the hub) → FAQ → related pages as chips.
  - **Removed:** `PackageCard` and the old `UmrahTiers` section had no users left.
- **Decisions made while building:**
  - **No separate enquiry band.** The booking card is the enquiry form. On phones it follows the main column (`#book`), which is where the plan's enquiry section sits, so the form is not on the page twice.
  - **"Last updated" is not shown yet.** Rule 26 allows it only where the data has a real date, and the package data has none. It comes with `updated_at` in admin Phase 3. "Price checked" still shows next to the price when `checked` is set.
  - **Facts are built from the data.** `PackageView` gained `stars` and `distance` (Umrah). Other facts come from fields that were already there: duration, cities, best time, price basis, departures.
  - **The itinerary is joined by a dashed horizon-blue line**, not a `FlightArc`: the arc is drawn horizontally and does not fit a vertical list.
  - New strings are in a `detail` block in both dictionaries. Package data (names, days, hotels) stays English, with `dir="auto"` on `/ur`.
- **SEO:**
  - Compared with a build of `88ad1b6` on all 62 changed pages (31 English + 31 `/ur`): `<title>`, canonical, robots and `<h1>` are identical. The TouristTrip, BreadcrumbList and FAQPage JSON-LD is identical. No internal link was lost or added.
  - Each page has one `<h1>`, then `h2 → h3` with no skipped levels. Itinerary days are an `<ol>` with an `<h3>` each (rule 7.2). "Included" and "Not included" are now `<h3>`s under one `<h2>`, "What's included".
  - `check:seo-html`: no new issues and no lost internal links on 194 pages. The 22 "View all" links on the Umrah topic pages (English and Urdu) are gone, so 24 known issues remain (46 before).
- **Performance (Lighthouse mobile, `next start` on localhost, 3 runs each; before → after):**

  | Page | Performance | LCP | Accessibility |
  | --- | --- | --- | --- |
  | `/umrah-packages/standard-umrah-package` | 84–96 → 88–90 | 2.3–3.6 → 3.1 s | 100 → 100 |
  | `/umrah-packages/14-nights` | 91–92 → 89–91 | 3.1 → 3.2 s | 100 → 100 |
  | `/hajj-packages` | 92–93 → 84–90 | 2.9 → 3.1–3.5 s | 96–100 → 100 |
  | `/tours/uk` | 87–93 → 84–93 | 2.8–3.2 → 2.9–3.2 s | 96–100 → 100 |

  CLS is 0 and SEO 100 everywhere. Scripts +1 KiB (lightbox and booking bar). The HTML is about 5 KiB larger compressed (68 vs 63 KiB on a tier page): 16 more inline SVG icons (8 of them ∞ rules) and the markup of the new blocks, each sent twice (HTML and RSC payload). Before and after, the LCP element is the first gallery photo. Its render delay (~2 s) is the Lighthouse simulation artifact described in Phase 3. The extra ~0.15 s is the photo's simulated load delay, from the larger HTML.
- **Browser-tested** (headless Chrome): the lightbox (click, chip, arrow keys in English and Urdu, Escape, backdrop, Close, focus return), the booking bar swap at 390 px and its WhatsApp message, the sticky card at 1366 px, no sideways scroll, and no console errors on the Umrah, Hajj and tour pages. Screenshots at 1366 and 390 px, and `/ur` at 1366 px.
- **Content (not code):** on the Umrah tiers, "Highlights" repeats the distance (now also under At a glance) and the first three inclusions. The highlights could say something of their own.
- **Next in Phase 4:** `/visa/[slug]`, `/flights/[slug]`, `/airlines/[airline]`.

## 10. Questions to answer before coding

1. ~~**Section parity**~~ **Decided:** keep IJ's extra SEO sections (approved with the plan).
2. ~~**§6**~~ **Decided Dec 16:** IJ sells neither travel insurance nor transport, so the pages are not built. The Insurance and Transport header items stay, as on the live site (decided later on Dec 16), and link to sections of `/flights` and `/umrah-packages`.
3. ~~**Design direction**~~ **Decided:** the §1 look (approved with the plan).
4. ~~**Branch**~~ **Decided:** `redesign/frontend` for Phases 0–2; merged into `develop-nabeel` and deleted on Dec 16, 2026. Later phases are built on `develop-nabeel`.
5. ~~**Existing review schema**~~ **Decided Dec 18:** removed in a separate small SEO PR (with Meta Pixel and Clarity moved to `lazyOnload`). The layout no longer fetches Google reviews just for the schema; the visible reviews widget is unchanged. Original note: **(found while writing §7, not caused by the redesign):** `localBusinessSchema` in `src/lib/seo.ts` adds an `aggregateRating` built from Google reviews. Google's guidelines don't allow review markup a business puts on its own Organization/LocalBusiness ("self-serving"), or ratings taken from another site. At best the stars are ignored; at worst it gets a structured-data manual action. *Recommended: remove it in a separate small SEO PR, not inside the redesign.* Your call.
