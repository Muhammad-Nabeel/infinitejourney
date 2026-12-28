/*
 * Tour packages: types and rules shared by the website and Admin → Tour Packages. The rows are in the Supabase table
 * `tour_packages` (tours-data.ts reads and writes them). No "server-only", so the admin form can use the rules too.
 */

/** What a tour is: it decides the address, the label on the photo and the tour search's trip type. */
export const tourKinds = [
  { key: "abroad", label: "Abroad", badge: "" },
  { key: "islamic", label: "Abroad: Islamic heritage", badge: "Islamic heritage" },
  { key: "pakistan", label: "Northern Pakistan", badge: "Northern Pakistan" },
] as const;
export type TourKind = (typeof tourKinds)[number]["key"];
export const isTourKind = (v: unknown): v is TourKind => tourKinds.some((k) => k.key === v);
export const tourBadge = (kind: TourKind) => tourKinds.find((k) => k.key === kind)!.badge;

/** Room sharing the price is for. */
export const tourSharings = [
  { key: "twin", label: "Twin (2 per room)", basis: "per person, twin sharing" },
  { key: "triple", label: "Triple (3 per room)", basis: "per person, triple sharing" },
  { key: "quad", label: "Quad (4 per room)", basis: "per person, quad sharing" },
] as const;
export type TourSharing = (typeof tourSharings)[number]["key"];
export const isTourSharing = (v: unknown): v is TourSharing => tourSharings.some((s) => s.key === v);
export const tourPriceBasis = (s: TourSharing) => tourSharings.find((x) => x.key === s)!.basis;

export const bestTimeMax = 120;

/** A row of public.tour_packages. Dates are YYYY-MM-DD. */
export type TourRow = {
  id: string;
  kind: TourKind;
  /** /tours/{slug}, or /tours/pakistan/{slug} for northern Pakistan. */
  slug: string;
  /** "Turkey": breadcrumbs, cards, links and the enquiry. */
  name: string;
  /** The page's <h1>; empty = standardTourTitle(). */
  title: string;
  summary: string;
  images: { src: string; alt: string }[];
  highlights: string[];
  best_time: string;
  nights: number;
  hotels: { city: string; nights: number; level: string }[];
  includes: string[];
  excludes: string[];
  itinerary: { title: string; text: string }[];
  departures: string[];
  price_pkr: number | null;
  sharing: TourSharing;
  checked_on: string | null;
  /** The visa page linked under the dates; empty = none. */
  visa_slug: string;
  faqs: { q: string; a: string }[];
  is_active: boolean;
  /** It has been on the website, so its address is locked. */
  was_live: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  /** Null until its text or price changes, or, for a new tour, until it is first shown. */
  revised_on: string | null;
  created_at: string;
  updated_at: string;
};

export const tourPath = (t: Pick<TourRow, "kind" | "slug">) => (t.kind === "pakistan" ? `/tours/pakistan/${t.slug}` : `/tours/${t.slug}`);

export const standardTourTitle = (t: Pick<TourRow, "kind" | "name">) => (t.kind === "pakistan" ? `${t.name} Tour from Lahore & Islamabad` : `${t.name} Tour Package from Pakistan`);
/** The Google title when neither an SEO title nor a page title is written. */
export const standardTourSeoTitle = (t: Pick<TourRow, "kind" | "name">) => (t.kind === "pakistan" ? `${t.name} Tour Packages from Lahore & Islamabad` : standardTourTitle(t));
