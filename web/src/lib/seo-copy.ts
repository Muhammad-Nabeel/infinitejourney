/*
 * Title and meta description of each main page: the defaults, in one place.
 * Admin → SEO overrides them (Supabase site_settings row 'seo', see seo-settings.ts).
 * No imports, so scripts/check-seo.ts can check the lengths without the app.
 *
 * Tokens, filled in when the page is built:
 *   {year}     Umrah season year (seasonYear() in seo.ts)
 *   {phone}    phone as shown, from Contact Details
 *   {address}  street and city, from Contact Details
 */

/** Google shows about 60 characters of a title and 120–160 of a description. */
export const seoLimits = { title: 60, descriptionMin: 120, descriptionMax: 160 } as const;

export const seoPages = [
  {
    key: "home",
    label: "Home",
    path: "/",
    /** Used exactly as written (no " | Infinite Journey" added). */
    absolute: true,
    title: "Travel Agency in Lahore: Umrah & Visas | Infinite Journey",
    description: "Travel agency in DHA Lahore for customized Umrah packages, air tickets, visit visas, Schengen travel insurance, hotels and tours. Call {phone}.",
  },
  {
    key: "umrah",
    label: "Umrah packages",
    path: "/umrah-packages",
    title: "Customized Umrah Packages {year} from Lahore, Pakistan",
    description: "Customize your Umrah package from Lahore, Karachi or Islamabad: 7 to 28 nights, 3 to 5-star hotels near the Haram, visa, flights and transport in one price.",
  },
  {
    key: "hajj",
    label: "Hajj packages",
    path: "/hajj-packages",
    title: "Private Hajj Packages from Pakistan: Hajj {year}",
    description: "How the private Hajj scheme works in Pakistan: what Hajj {year} packages include, booking dates, training, Mina and Arafat, and how to plan for the next Hajj.",
  },
  {
    key: "flights",
    label: "Flights",
    path: "/flights",
    title: "Cheap Air Tickets from Lahore, Karachi & Islamabad",
    description: "Cheap air tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Jeddah, London and Istanbul. Direct flights, cheapest months, baggage and fare rules.",
  },
  {
    key: "hotels",
    label: "Hotels",
    path: "/hotels",
    title: "Hotels near Haram in Makkah & Madinah from Pakistan",
    description: "Book hotels near the Haram in Makkah and Masjid an-Nabawi in Madinah from Pakistan: walking distance or shuttle, room sharing, rates. Also Dubai and Istanbul.",
  },
  {
    key: "visa",
    label: "Visa",
    path: "/visa",
    title: "Visit Visa from Pakistan: Dubai, UK, Schengen, Turkey",
    description: "Visit visa agent in Lahore for Dubai, UK, Schengen, Turkey, Malaysia, Thailand and Baku. Documents, bank statement, fees and when to apply from Pakistan.",
  },
  {
    key: "tours",
    label: "Tours",
    path: "/tours",
    title: "International Tour Packages from Pakistan: Dubai, Turkey",
    description: "International tour packages from Lahore, Karachi and Islamabad: Turkey, Baku, Dubai, Thailand, Malaysia and Uzbekistan, with hotels, day plans and visa help.",
  },
  {
    key: "toursPakistan",
    label: "Pakistan tours",
    path: "/tours/pakistan",
    title: "Northern Areas Tour Packages: Hunza, Skardu & Naran",
    description: "Northern areas tour packages in Pakistan: Hunza, Skardu, Swat, Naran Kaghan, Neelum Valley and Fairy Meadows, with day plans, hotels and the best months to go.",
  },
  {
    key: "consultancy",
    label: "Visa consultancy",
    path: "/consultancy",
    title: "Visa Consultants in Lahore: UK, Canada & Schengen",
    description: "Visit visa consultants in DHA Lahore for UK, Canada, Schengen, Australia and Japan. Bank statement check, cover letter, appointment and help after a refusal.",
  },
  {
    key: "insurance",
    label: "Travel insurance",
    path: "/travel-insurance",
    title: "Travel Insurance in Pakistan: Schengen Visa & Umrah",
    description: "Compare travel insurance prices in Pakistan: Schengen visa plans above EUR 30,000, Umrah, Dubai, UK and USA cover for individuals and families. Book online.",
  },
  {
    key: "transport",
    label: "Transport",
    path: "/transport",
    title: "Airport Transfers & Private Transport: Fixed Prices",
    description: "Private transport at a fixed price per vehicle: airport pick-up, drop-off and city to city journeys. Compare vehicles by seats and bags, then book online.",
  },
  {
    key: "deals",
    label: "Deals",
    path: "/deals",
    title: "Flight Deals & Group Air Tickets from Pakistan",
    description: "Group air tickets and flight deals from Lahore, Karachi and Islamabad, with the travel date, airline, price per person and seats left. Ask for your route.",
  },
  {
    key: "about",
    label: "About us",
    path: "/about-us",
    title: "About Infinite Journey: Travel Agency in DHA Lahore",
    description: "Infinite Journey is a travel agency in DHA Lahore for customized Umrah packages, air tickets, visit visas, insurance, hotels and tours, with one named adviser.",
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact",
    title: "Contact Infinite Journey: Travel Agency, DHA Lahore",
    description: "Call {phone}, WhatsApp us or visit our travel agency in DHA Phase 1, Lahore for Umrah, air tickets, visas, hotels and tours. Written quotes per person.",
  },
  {
    key: "careers",
    label: "Careers",
    path: "/careers",
    title: "Careers at Infinite Journey: Travel Jobs in Lahore",
    description: "Job openings at Infinite Journey, a travel agency in DHA Lahore: Umrah, air ticketing, visa and tour roles. See the requirements and apply online.",
  },
  {
    key: "blog",
    label: "Blog",
    path: "/blog",
    title: "Travel Guides: Umrah, Visas & Flights from Pakistan",
    description: "Practical guides for travellers from Pakistan: how to book Umrah, visit visa documents, the cheapest months to fly and where to go on holiday.",
  },
  {
    key: "tools",
    label: "Tools",
    path: "/tools",
    title: "Free Travel Tools: PNR Converter & Umrah Calculator",
    description: "Free tools for travellers from Pakistan: PNR converter, Umrah cost calculator, visa checker for Pakistani passports and airline baggage allowance rules.",
  },
] as const satisfies readonly { key: string; label: string; path: string; title: string; description: string; absolute?: boolean }[];

export type SeoKey = (typeof seoPages)[number]["key"];

export type SeoTokens = { year: number; phone: string; address: string };

export function fillSeo(text: string, v: SeoTokens) {
  return text.replaceAll("{year}", String(v.year)).replaceAll("{phone}", v.phone).replaceAll("{address}", v.address);
}

/** What is wrong with a title / description, or null. Used by admin on save and by scripts/check-seo.ts. */
export function seoIssue(title: string, description: string): string | null {
  if (!title) return "Enter a title.";
  if (title.length > seoLimits.title) return `Title is ${title.length} characters; keep it to ${seoLimits.title} or fewer.`;
  if (!description) return "Enter a description.";
  if (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax)
    return `Description is ${description.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.`;
  return null;
}

/** Opening-hours rule in schema.org shorthand, e.g. "Mo-Sa 10:00-19:00" or "Su 12:00-16:00". */
export const openingHoursPattern = /^(Mo|Tu|We|Th|Fr|Sa|Su)(-(Mo|Tu|We|Th|Fr|Sa|Su))? ([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-4]):[0-5]\d$/;

const dayCodes = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** "Mo-Sa 10:00-19:00" → the days, opens and closes of one OpeningHoursSpecification. Wraps past Sunday (e.g. "Sa-Mo"). */
export function parseOpeningHours(rule: string) {
  const [days, hours] = rule.split(" ");
  const [from, to = from] = days.split("-") as (typeof dayCodes)[number][];
  const [opens, closes] = hours.split("-");
  const start = dayCodes.indexOf(from);
  const end = dayCodes.indexOf(to);
  const idx = start <= end ? dayCodes.slice(start, end + 1) : [...dayCodes.slice(start), ...dayCodes.slice(0, end + 1)];
  return { days: idx.map((d) => dayNames[dayCodes.indexOf(d)]), opens, closes };
}
