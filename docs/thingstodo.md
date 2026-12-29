# Things to do

Dec 21, 2026 · Open items that need a person: a decision, an approval, information from the business, or a manual check. The step-by-step build plans are in [TODO.md](TODO.md).

## 1. Decide first

- [x] **Does Infinite Journey sell travel insurance?** Yes (27 Dec 2026): searched, compared and booked on the site with the same form as EasyTrip. Staff confirm each booking and payment.
- [x] **Commit the frontend, insurance and SEO content work of 27/28 Dec** (`develop-nabeel`, push to `origin` and `nabeel`).
- [x] **Transport in the header** (fix list M3 / M6). `/transport` is built (29 Dec 2026). The header, footer and sitemap use it as soon as one route with a price is shown; until then the header links to `/umrah-packages#transport` as before.
- [ ] **`experimental.inlineCss`**: keep it or not. It speeds up the first paint on real phones, but `/` grows from 29 to 53 KB. Measure on a Netlify preview first (see TODO.md, "LCP render delay").

## 2. Approve: database (live)

- [x] **Copy the local database to live** (28 Dec 2026, `web/scripts/push-db-to-live.sh`), including the `page_guides` row, tours, visas and Umrah packages.
- [ ] **Deploy the new version.** Until then, don't save anything in the live admin: the live pages would load texts whose photos and `/travel-insurance` links don't exist there yet.

- [ ] **The ten new admin sections** (built 29 Dec 2026): copy the new tables to live with `web/scripts/push-db-to-live.sh`, then deploy. In this order, because the build reads the tables. Compare `site_settings` and `users` with live first.

## 3. From management

- [ ] **Travel insurance plans** (needed for Step 2): the insurers we sell, each plan's cover amount, regions, prices per duration (individual and family), any discount, and the features list.
- [ ] **Read the travel insurance wording.** The default text and the six FAQs were written by the developer. Check that they match how the business sells insurance (payment, who issues the policy, refunds if a visa is refused).
- [ ] **A real photo for the insurance hero.** It uses the Europe stock photo for now. Upload one in Admin → Media and choose it in Page Content.
- [ ] **Real prices, visa processing times and photos** before Phase 3 (Umrah, tours, visas, deals as tables).
- [ ] **Transport prices:** the pick-up and drop-off places, the vehicles (seats, bags) and a price per vehicle for each route, with the date checked.
- [ ] **Customer reviews:** real ones, in the customer's words and with their permission (Admin → Reviews).
- [ ] **Destination guides and job openings**, if wanted. Both stay hidden while empty.
- [ ] **Trust numbers** (11 years, 100,000 travellers, 1,200 tours, 90% visa success): confirm them, or they stay hidden.
- [ ] **Licence numbers** (DTS, IATA or others) for the site and schema.
- [ ] **A domain email address** in place of the Gmail address.
- [ ] **Google Business Profile** with the same name, address and phone as the website.

## 4. Check by hand

- [ ] **Admin → Page Content, signed in:** a save and a reset were tested on Dec 21 (local DB). Moving, adding and deleting a section have not been tested yet.
- [ ] **Umrah transport cards:** the bus and train icons were lost when the cards moved to Page Content. Put them back or accept that.
- [ ] **After the redesign goes live:** field data in PageSpeed Insights ("real users") and the Core Web Vitals report in Search Console. That is what Google ranks on, not the Lighthouse lab score.
- [ ] **Each new page type:** Lighthouse on mobile, the Rich Results Test, and view source with JavaScript off (redesign plan §7.4).

## 5. After the content update (2026-12-28)

**Confirm**

- [ ] **United Insurance and embassies.** We did not find it on the insurer lists that embassies publish. The German mission in Pakistan has such a list. Confirm before selling Schengen policies; the site does not say "embassy approved".
- [ ] **Turkey sticker visa:** the visa centre accepts only its own insurance. The site says so; staff should too.
- [ ] **Hajj 2027:** the last booking date we know is 30 November 2026.
- [ ] **Service promises:** ziyarat, wheelchair help, halal and prayer stops, group tickets, and a road trip instead of a cancelled Skardu or Gilgit flight.
- [ ] **Airlines per route and the baggage table** (`/tools/baggage-allowance`), checked from public sources in December 2026.
- [ ] **Day plans of the 6 northern Pakistan tours** (samples written for the site).

**Provide**

- [ ] Photos for Baku and the 6 northern tours; logos for flynas, flyadeal, Riyadh Air and Azerbaijan Airlines.
- [ ] Rates for the Umrah cost calculator, and the company bank account in Admin → Settings (shown after an insurance booking).

**Update when the season or a rule changes**

- [ ] Umrah season and Ramadan dates: `page-guides.ts` (`season`), `service-faqs.ts`, `data/umrah.ts`, `data/visa-guides.ts`, `data/flight-hub-texts.ts`, and the Umrah visa's Google description.
- [ ] Hajj dates and prices: the Hajj row in Admin → Umrah Packages.
- [ ] Visa fees quoted in texts: UK £135, Schengen €90 / €45, Canada CAD 100 / 500.
- [ ] Airline and baggage facts: twice a year, with the summer and winter timetables.
