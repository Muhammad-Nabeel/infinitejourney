# Infinite Journey: Non-SEO Fixes for Developers

Dec 1, 2026 · @Nabeel

These are the issues found in the 1 December 2026 audit that are not technical SEO. They are listed for the development team and, at the end, for the content team and management. The code is the Next.js 16 app in the `web/` folder of the `infinitejourney` repository, deployed on Netlify.

The SEO lead is handling meta tags, sitemap, hreflang and schema. A few simple SEO tasks are assigned to developers below. Please avoid changing `src/lib/seo.ts`, `src/app/sitemap.ts` and `src/app/robots.ts` without checking with them first.

Findings come from reading the source; the app was not built or run during the audit, so please confirm each issue before fixing it.

## Security and reliability

The enquiry form and the admin screen are the two exposed parts of the app; both need hardening before traffic grows.

| # | Priority | Problem | Where | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | High | `/api/leads` has only a honeypot. A script can post thousands of fake leads, filling storage and sending one staff email (Resend) per lead | `src/app/api/leads/route.ts` | Add a per-IP rate limit (e.g. 5 per 10 minutes) and Cloudflare Turnstile or similar on the forms |
| 2 | High | The admin server action `updateStatus` checks no login itself. It relies on the Basic-auth check in the proxy, but Next.js server actions can be called by POST from any route, so the proxy check can be bypassed | `src/app/admin/leads/actions.ts` | Re-check the admin credentials (or a session) inside the action |
| 3 | Medium | Admin login is HTTP Basic auth: plain string compare, no lockout, password sent on every request | `src/proxy.ts` | Short term: long random password and a timing-safe compare. Later: a real login (e.g. Supabase Auth) |
| 4 | Medium | A malformed `Authorization` header makes `atob()` throw, so the proxy errors with a 500 instead of a 401 | `src/proxy.ts` | Wrap the decode in `try/catch` and return 401 |
| 5 | Medium | No security headers are set by the app | `next.config.ts` `headers()` | Add `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options` and a basic CSP that allows GA4, Meta Pixel and Clarity |
| 6 | Low | On Netlify Blobs, the admin list downloads every lead one by one before sorting, which slows down as leads grow | `listLeads()` in `src/lib/leads.ts` | Move to Supabase (already supported) or store a date-prefixed key and page through it |
| 7 | Low | The staff email subject includes the visitor-supplied `page` and `kind` values | `notifyStaff()` in `src/lib/leads.ts` | Allow only known `kind` values and paths that start with `/` |

## SEO tasks for developers

These are small, well-defined SEO jobs that do not touch the SEO lead's files. Please tell the SEO lead when each one is live so they can recheck it in Search Console.

| # | Task | Where | Done when |
| --- | --- | --- | --- |
| 1 | Resize oversized images: `london-tower.jpg` (4000 × 6000 px, 888 KB) to 1600 px long side; `support.jpg` (1976 px) to 1200 px; `logo-white.png` (388 KB) to SVG or a PNG under 30 KB | `web/public/images/` | Each file is under 200 KB (logo under 30 KB) |
| 2 | Replace the homepage hero with a 1920 px wide photo; `umrah.jpg` is only 960 px and looks soft on desktop | `web/public/images/umrah.jpg` | Hero is sharp on a 1920 px screen, file under 250 KB |
| 3 | Make a 1200 × 630 social share image with logo and tagline, saved as `og-default.jpg` | `web/public/images/` | File exists; send the path to the SEO lead to wire up |
| 4 | Load Meta Pixel and Microsoft Clarity with `strategy="lazyOnload"`; keep GA4 as `afterInteractive` | `src/components/client/Analytics.tsx` | Scripts load after the page is idle; events still fire |
| 5 | Add Google and Bing site verification through env vars `NEXT_PUBLIC_GOOGLE_VERIFICATION` and `NEXT_PUBLIC_BING_VERIFICATION` in `metadata.verification`; set the values in Netlify | `src/app/[lang]/layout.tsx`, Netlify settings | Both meta tags appear in the homepage source |
| 6 | Make one canonical domain: `http://` and `www.` versions 301-redirect to `https://infinitejourney.com.pk` | Netlify domain settings | `curl -I` on each variant returns 301 to the main URL |
| 7 | Check unknown URLs return a real 404 status, not 200 | `src/app/[lang]/not-found.tsx` | `curl -I /does-not-exist` and `/ur/does-not-exist` return 404 |
| 8 | Check the old URL redirects work in production (`/islmaic.html`, `/about.html`, `/tours.html` and the rest) | `next.config.ts` | Each old URL returns one 301/308 hop to the new page |
| 9 | Run a broken-link check on a deploy preview (e.g. `npx linkinator <preview-url> --recurse`) and fix any 404 links | whole site | Zero broken internal links |
| 10 | Run `npm run build` and fix any build or lint warnings | `web/` | Clean build log |

Please keep `web/public/googlea43a634efa6695b5.html`; it is the existing Google Search Console verification file.

## Accessibility

The basics are in place (`lang` and `dir="rtl"` per language, a skip link, alt text on photos). These checks need a browser and should be run before launch:

- [ ] Colour contrast of the sky-blue buttons and prices on white meets WCAG AA (4.5:1 for text). The colour changed in commit `c08161d`.
- [ ] The airport search dropdown (`AirportInput.tsx`) works with the keyboard alone: arrow keys, Enter, Escape, and a visible focus ring.
- [ ] The mobile action bar and WhatsApp button do not cover form fields or the footer on small screens.
- [ ] Urdu pages read correctly right-to-left, including icons, arrows and form layout.

## Feature request: content editing in admin

All page text, titles and package data now live in TypeScript files in `src/data/`, so every wording change needs a developer and a deploy. A small admin editor would let the SEO lead and staff work without one.

- **Phase 1:** an Admin → SEO screen that stores a title and description override per URL (Supabase table), read by `pageMeta()`. Agree the read path with the SEO lead.
- **Phase 2:** editable intros and FAQs for flight routes, visa pages and Umrah packages.
- After an admin save, revalidate that page and the sitemap with `revalidatePath`.

This is optional; please estimate it before starting.

## Content team and management

These items are not code changes, but developers may need to enter the results in `src/data/` or `src/lib/site.ts`.

| Item | Owner | Detail |
| --- | --- | --- |
| Write intros for 13 flight routes | Content team | Only 7 of 20 routes have one; the rest are hidden from Google until they do (`src/data/routes.ts`) |
| Publish 2–4 blog posts a month | Content team | Only 2 posts exist. Use named authors with a short bio |
| Translate the top 10 pages into Urdu | Content team | Urdu pages show English body text today |
| Confirm the trust numbers | Management | 11 years, 100,000 travellers, 1,200 tours and 90% visa success were copied from the old site; confirm or set to `null` in `site.ts` |
| Add licence numbers | Management | DTS, IATA or other registrations; the list in `site.ts` is empty |
| Use a domain email address | Management | The site shows a Gmail address; e.g. info@infinitejourney.com.pk |
| Create the Google Business Profile | Management | Use the same name, address and phone as the website |
