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
    title: "Umrah Packages, Air Tickets & Visas | Infinite Journey",
    description: "Infinite Journey, DHA Lahore: Umrah packages, air tickets, visit visas, hotels and tours from Pakistan. Get a quote on WhatsApp or call {phone}.",
  },
  {
    key: "umrah",
    label: "Umrah packages",
    path: "/umrah-packages",
    title: "Umrah Packages {year} from Pakistan with Visa Prices",
    description: "Umrah packages from Lahore, Karachi and Islamabad: visa prices per person by length of stay. Flights, hotels near the Haram and transport quoted online.",
  },
  {
    key: "hajj",
    label: "Hajj packages",
    path: "/hajj-packages",
    title: "Hajj Packages {year} from Pakistan: Private Scheme",
    description: "Private Hajj packages from Pakistan through Ministry-approved operators: Hajj training, Makkah and Madinah hotels, Mina and Arafat services. Get a quote.",
  },
  {
    key: "flights",
    label: "Flights",
    path: "/flights",
    title: "Cheap Flights & Air Tickets from Pakistan",
    description: "Air tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Jeddah, London and more, plus domestic flights. Compare airlines and get fares on WhatsApp.",
  },
  {
    key: "hotels",
    label: "Hotels",
    path: "/hotels",
    title: "Hotels in Makkah, Madinah, Dubai & Istanbul",
    description: "Hotel bookings in Makkah, Madinah, Dubai and Istanbul from Pakistan. Tell us your dates and budget and get rates on WhatsApp.",
  },
  {
    key: "visa",
    label: "Visa",
    path: "/visa",
    title: "Visit Visas from Pakistan: Dubai, Saudi, UK & More",
    description: "Visit visa help for Pakistani passport holders: Dubai, Saudi Arabia, UK, Schengen, Turkey, Malaysia and more. Documents, steps and fees explained.",
  },
  {
    key: "tours",
    label: "Tours",
    path: "/tours",
    title: "Tour Packages from Pakistan: Turkey, Dubai & Hunza",
    description: "Tour packages from Pakistan with day-by-day plans: Turkey, Uzbekistan, Dubai, Thailand, Malaysia, Singapore, UK, Canada, Australia and northern Pakistan.",
  },
  {
    key: "toursPakistan",
    label: "Pakistan tours",
    path: "/tours/pakistan",
    title: "Pakistan Tour Packages: Hunza, Skardu & Swat",
    description: "Northern Pakistan tour packages: Hunza, Skardu, Swat, Naran Kaghan, Neelum Valley and Fairy Meadows, with day-by-day plans, hotels and the best time to go.",
  },
  {
    key: "consultancy",
    label: "Visa consultancy",
    path: "/consultancy",
    title: "Visa Consultancy in Lahore: UK, Canada & Schengen",
    description: "Visa consultancy from DHA Lahore: file review, document checklists and application support for UK, Canada, Schengen, Australia, Japan and Turkey visit visas.",
  },
  {
    key: "insurance",
    label: "Travel insurance",
    path: "/travel-insurance",
    title: "Travel Insurance from Pakistan: Schengen, Umrah & More",
    description: "Travel medical insurance from Pakistan for Schengen and other visit visas, Umrah, holidays and study abroad. Compare plans, see prices and request yours online.",
  },
  {
    key: "deals",
    label: "Deals",
    path: "/deals",
    title: "Travel Deals & Group Departures from Pakistan",
    description: "Group Umrah departures with seats left per date, plus seasonal flight offers from Lahore, Karachi and Islamabad. Prices per person; ask for a quote online.",
  },
  {
    key: "about",
    label: "About us",
    path: "/about-us",
    title: "About Infinite Journey: Travel Agency in DHA Lahore",
    description: "Infinite Journey is a travel agency in DHA Lahore for Umrah packages, air tickets, visit visas, hotels and tours, with one named adviser for every booking.",
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact",
    title: "Contact Infinite Journey: Travel Agency, DHA Lahore",
    description: "Call {phone}, WhatsApp us or visit our DHA Lahore office for Umrah packages, air tickets, visit visas, hotels and tours. Written quotes per person.",
  },
  {
    key: "blog",
    label: "Blog",
    path: "/blog",
    title: "Travel Guides: Umrah, Visas & Flights from Pakistan",
    description: "Practical guides for travellers from Pakistan: Umrah planning, visa documents, cheap flight timing and destination tips.",
  },
  {
    key: "tools",
    label: "Tools",
    path: "/tools",
    title: "Free Travel Tools: PNR Converter & Umrah Calculator",
    description: "Free tools for travellers from Pakistan: PNR converter, Umrah cost calculator, visa checker and airline baggage allowance rules.",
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
