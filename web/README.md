# Infinite Journey website (Next.js)

The new infinitejourney.com.pk, built from the *Website Upgrade Plan*. It runs on Next.js 16 (App Router) with TypeScript and Tailwind CSS v4.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## How it is organised

| Where | What |
|---|---|
| `src/lib/site.ts` | **Business settings**: phone, address, hours, licences, stats, bank account, currency rates, reply promise |
| Admin → Flight Routes, Airline Partners (tables `flight_routes`, `airlines`) | Flight route pages (`/flights/lahore-to-dubai`), airline pages, logo wall, baggage tool |
| `src/lib/catalog.ts` | The ten admin sections that share one editor: their tables and fields |
| Admin → Umrah Packages (table `umrah_packages`) | Umrah packages (`/umrah-packages/<address>`; the search lists the ones shown) and the Hajj package (`/hajj-packages`) |
| `src/data/umrah.ts` | Umrah landing pages (`/umrah-packages/14-nights`, `/from-karachi`, `/ramadan`), FAQs, calculator rates |
| Admin → Visa Settings (table `visas`) | Visa pages (`/visa/dubai-visit-visa`) |
| Admin → Tour Packages (table `tour_packages`) | Tours (`/tours/turkey`, `/tours/pakistan/hunza`) |
| `src/data/deals.ts` | Group departures and deals (homepage strip and `/deals`) |
| `src/data/blog.ts` | Blog posts |
| `src/data/policies.ts` | Terms, privacy, refund, cookie and Umrah terms |
| Admin → Reviews (table `reviews`) | Customer reviews and YouTube video reviews |
| `src/lib/dictionaries/` | English and Urdu interface text |
| `src/app/[lang]/…` | Page templates |
| `/admin/bookings` | Bookings: every request from the website, also called leads |

The `src/data` files have the same shape as CMS tables, so moving them into Sanity, Payload or Strapi later only changes the import, not the pages.

## Everyday staff tasks

**Add a route page.** Admin → Flight Routes → Add flight route. Its page, its sitemap entry and its internal links all appear automatically.
- A route without an introduction is live for visitors but marked **noindex** and left out of the sitemap. This follows the plan's rule against thin pages. Write a 300 to 600 word intro by hand and the page gets indexed.
- The fare must be a **real** one, with the date it was checked. While it is empty, the page shows "Ask for today's fare".

**Package pages** (`/tours/{slug}`, `/umrah-packages/{slug}`, `/hajj-packages`) come from Admin → Tour Packages and Admin → Umrah Packages: photos (the first is the cover; add real trip photos), nights, hotels, what is included, day-by-day plan, real group dates and FAQs. Cards link to these pages, and each page's request form carries the package name, date and number of travellers.

**Show prices.** Enter the price in the package's editor, with the room sharing and the date it was checked. Every price shows "per person" and the room sharing.

**Add a deal.** Add a row to `deals.ts`. Expired deals hide themselves.

**Licences, Google rating, stats.** Fill in `licences` in `site.ts` (only registrations you actually hold). The trust strip and footer show them automatically. Set a stat to `null` to hide it.

**Umrah calculator.** Fill in `calculatorRates` in `umrah.ts`. Until every value is set, the calculator asks for a quote instead of showing a total.

**Currency switch (GBP/AED/SAR).** Fill in `site.currency.rates`, in PKR per unit. The switch stays hidden until at least one rate is set.

**Bank account.** Fill in `site.bankAccount`. It appears on the Contact page only.

## Enquiries and leads

Every search box, quote form and WhatsApp button does two things: it opens WhatsApp with the details already typed, and it logs a **lead** with the page it came from (`POST /api/leads`).
- Leads are stored in **Supabase** when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set; run `supabase/schema.sql` once to create the table. Otherwise they go to `.data/leads.json`, which works on a VPS but **not on Vercel**.
- Staff get an email for each lead when `RESEND_API_KEY` and `LEAD_ALERT_EMAIL` are set.
- `/admin/bookings` lists them with status (new → quoted → booked → travelled / lost) and shows which pages bring bookings. Sign in with an account from the Supabase `users` table; add one with `scripts/set-admin-user.mts`.

## Settings (environment variables)

See `.env.example`. Every feature is optional and switches on when its key is set:
- Analytics: Meta Pixel and Microsoft Clarity. GA4 or Google Tag Manager is set in Admin → Settings → Site Analytics instead, and so is the service account that lets the admin dashboard show GA4 numbers. Events tracked: `search_*`, `customize_umrah`, `generate_lead`, `newsletter_signup`, `whatsapp_click`, `phone_click`.
- Live Google reviews: `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID`. Without them, no rating is shown (nothing fake).
- Staging: `NEXT_PUBLIC_NOINDEX=1` blocks search engines on new.infinitejourney.com.pk.

## Languages

English is served at `/…` and Urdu at `/ur/…`, with right-to-left layout, the Nastaliq font and hreflang tags. Interface text is translated in `src/lib/dictionaries/ur.ts`. Long content (route intros, visa pages, policies, blog) is still English on `/ur`; add Urdu versions as the content plan grows.

## SEO built in

- One keyword H1 per page, a unique title and description, canonical tags and hreflang.
- Schema: TravelAgency (site-wide), FAQPage, BreadcrumbList, Product/Offer (an offer is only added when a real price exists), and Article.
- `sitemap.xml` and `robots.txt` are generated from the data files.
- 301 redirects from the old site (`/islmaic` → `/umrah-packages`, `/about` → `/about-us`, and every `*.html` URL) are in `next.config.ts`.
- Images are served as AVIF/WebP and lazy-loaded. The homepage uses one hero photo instead of the loader and two videos.

## Moving to the new site without losing Google rankings (plan checklist)

1. Note the traffic for each old URL in Search Console.
2. Deploy to `new.infinitejourney.com.pk` with `NEXT_PUBLIC_NOINDEX=1`.
3. Test everything below on a phone.
4. Point the main domain at the new site, remove `NEXT_PUBLIC_NOINDEX`, submit `/sitemap.xml` in Search Console, and watch it for 4 weeks.
5. Keep the phone number, WhatsApp number and Google Business Profile exactly the same.

### Before launch
- [ ] Licence numbers, address and phone are correct (`site.ts`)
- [ ] Stats in `site.ts` are confirmed true
- [ ] All prices state per person, room sharing and inclusions
- [ ] Policies reviewed by a lawyer (`src/data/policies.ts`)
- [ ] Leads reach Supabase and the staff email, tested on a phone
- [ ] Each page's WhatsApp button opens with the right message
- [ ] GA4 events visible in DebugView
- [ ] Real photos added for the northern Pakistan tours and Baku (they show a branded placeholder until then)
- [ ] Tested on Android Chrome, iPhone Safari and a slow 3G connection
