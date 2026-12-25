/*
 * Visas: types and rules shared by the visa pages and Admin → Visa Settings. The rows are in the Supabase table
 * `visas` (visas-data.ts reads and writes them). No "server-only", so the admin form can use the rules too.
 */

/** The groups on /visa, in order. A region with no visa shown is left out. */
export const visaRegions = [
  { key: "gulf", title: "Gulf and Saudi Arabia" },
  { key: "europe", title: "UK, Europe and Turkey" },
  { key: "asia", title: "Asia and Australia" },
  { key: "americas", title: "Canada" },
  { key: "africa", title: "Africa" },
] as const;

export type VisaRegion = (typeof visaRegions)[number]["key"];
export const isVisaRegion = (v: unknown): v is VisaRegion => visaRegions.some((r) => r.key === v);

export const visaCurrencies = ["PKR", "USD"] as const;
export type VisaCurrency = (typeof visaCurrencies)[number];

export const visaLimits = { country: 60, label: 60, titleName: 40, imageAlt: 150, summary: 400, option: 60, options: 12, processing: 80, items: 20, item: 200, faqs: 12, question: 200, answer: 1000 } as const;

type Faq = { q: string; a: string };

/** One visa type as staff see it. The rate (our B2B cost) and the service charge are never sent to the website. */
export type VisaOption = { name: string; currency: VisaCurrency; rate: number | null; service_charge: number | null };

/** A row of public.visas, for admin only. Dates are YYYY-MM-DD. */
export type VisaRow = {
  id: string;
  slug: string;
  country: string;
  /** "Dubai (UAE) visit visa" */
  label: string;
  /** Short name for the standard <title>: "{title_name} Visa for Pakistanis: Fee & Documents" */
  title_name: string;
  region: VisaRegion;
  image: string;
  /** Empty = the country. */
  image_alt: string;
  summary: string;
  documents: string[];
  steps: string[];
  options: VisaOption[];
  processing: string;
  checked_on: string | null;
  faqs: Faq[];
  tour_slug: string;
  is_active: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  /** Null until the visa is first shown. */
  revised_on: string | null;
  created_at: string;
  updated_at: string;
};

/** A visa as the website gets it. */
export type Visa = {
  slug: string;
  country: string;
  label: string;
  region: VisaRegion;
  image: string;
  imageAlt: string;
  summary: string;
  documents: string[];
  steps: string[];
  /** Visa types with the customer price (null = on request). Empty while no type has a price. */
  options: { name: string; currency: VisaCurrency; price: number | null }[];
  processing: string;
  /** Set only while a price or a processing time is shown. */
  checked: string | null;
  updated: string | null;
  faqs: Faq[];
  tourSlug: string;
  title: string;
  description: string;
};

/** What the customer pays: our cost plus the service charge. Null until both are entered. */
export const customerPrice = (o: Pick<VisaOption, "rate" | "service_charge">) =>
  o.rate === null || o.service_charge === null ? null : o.rate + o.service_charge;

export const standardVisaTitle = (titleName: string) => `${titleName} Visa for Pakistanis: Fee & Documents`;
export const standardVisaDescription = (label: string) =>
  `${label} from Pakistan: documents checklist, step-by-step process and how Infinite Journey helps. Request the current fee online.`;

export function toPublicVisa(r: VisaRow): Visa {
  const options = r.options.map((o) => ({ name: o.name, currency: o.currency, price: customerPrice(o) }));
  const priced = options.some((o) => o.price !== null);
  return {
    slug: r.slug,
    country: r.country,
    label: r.label,
    region: r.region,
    image: r.image,
    imageAlt: r.image_alt || r.country,
    summary: r.summary,
    documents: r.documents,
    steps: r.steps,
    options: priced ? options : [],
    processing: r.processing,
    checked: priced || r.processing ? r.checked_on : null,
    updated: r.revised_on,
    faqs: r.faqs,
    tourSlug: r.tour_slug,
    title: r.seo_title || standardVisaTitle(r.title_name),
    description: r.seo_description || standardVisaDescription(r.label),
  };
}

/** The Umrah visa (/visa/umrah-visa): fees by length of stay. The Saudi visit visa is a page of its own. */
export const umrahVisaSlug = "umrah-visa";

/** The lowest customer price, for "From …". Null when nothing is priced, or the prices are in two currencies. */
export function lowestPrice(options: Visa["options"]) {
  const priced = options.flatMap((o) => (o.price === null ? [] : [{ price: o.price, currency: o.currency }]));
  if (!priced.length || priced.some((o) => o.currency !== priced[0].currency)) return null;
  return priced.reduce((a, b) => (b.price < a.price ? b : a));
}
