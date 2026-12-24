# Things to do

Dec 21, 2026 · Open items that need a person: a decision, an approval, information from the business, or a manual check. The step-by-step build plans are in [TODO.md](TODO.md).

## 1. Decide first

- [ ] **Does Infinite Journey sell travel insurance?** The docs disagree. [FRONTEND_REDESIGN_PLAN.md](FRONTEND_REDESIGN_PLAN.md) §6 says no (decided Dec 16), which is why `/travel-insurance` was not built. [ADMIN_DRIVEN_SITE_PLAN.md](ADMIN_DRIVEN_SITE_PLAN.md) Phase 0 says yes, arranged on WhatsApp. The new page (Step 1, built Dec 21) promises quotes and policies, so it must not go live unless the answer is yes. If yes, update §6 of the redesign plan. If no, revert the page and keep the `/flights#insurance` band.
- [ ] **Commit the travel insurance page.** Built and tested locally, not committed. Several of its files also contain other uncommitted redesign work, so commit the insurance changes on their own (`develop-nabeel`, push to `origin` and `nabeel`).
- [ ] **Transport in the header** (fix list M3 / M6). It still links to `/umrah-packages#transport`. Build a real page as for insurance, or remove it from the header. Then make the header, footer and sitemap list the same pages.
- [ ] **`experimental.inlineCss`**: keep it or not. It speeds up the first paint on real phones, but `/` grows from 29 to 53 KB. Measure on a Netlify preview first (see TODO.md, "LCP render delay").

## 2. Approve: database (live)

- [ ] **Push the local `page_guides` row to live** (`web/scripts/push-db-to-live.sh`). Locally, the "Plan the rest of your trip" cards on visa, tours, hotels and consultancy now link to `/travel-insurance`; live still links to `/flights#insurance`. Push only after the insurance page itself is deployed, or those links point at a page that doesn't exist yet.

## 3. From management

- [ ] **Travel insurance plans** (needed for Step 2): the insurers we sell, each plan's cover amount, regions, prices per duration (individual and family), any discount, and the features list.
- [ ] **Read the travel insurance wording.** The default text and the six FAQs were written by the developer. Check that they match how the business sells insurance (payment, who issues the policy, refunds if a visa is refused).
- [ ] **A real photo for the insurance hero.** It uses the Europe stock photo for now. Upload one in Admin → Media and choose it in Page Content.
- [ ] **Real prices, visa processing times and photos** before Phase 3 (Umrah, tours, visas, deals as tables).
- [ ] **Trust numbers** (11 years, 100,000 travellers, 1,200 tours, 90% visa success): confirm them, or they stay hidden.
- [ ] **Licence numbers** (DTS, IATA or others) for the site and schema.
- [ ] **A domain email address** in place of the Gmail address.
- [ ] **Google Business Profile** with the same name, address and phone as the website.

## 4. Check by hand

- [ ] **Admin → Page Content, signed in:** a save and a reset were tested on Dec 21 (local DB). Moving, adding and deleting a section have not been tested yet.
- [ ] **Umrah transport cards:** the bus and train icons were lost when the cards moved to Page Content. Put them back or accept that.
- [ ] **After the redesign goes live:** field data in PageSpeed Insights ("real users") and the Core Web Vitals report in Search Console. That is what Google ranks on, not the Lighthouse lab score.
- [ ] **Each new page type:** Lighthouse on mobile, the Rich Results Test, and view source with JavaScript off (redesign plan §7.4).
