/*
 * Umrah packages and the Hajj package: types and rules shared by the website and Admin → Umrah Packages. The rows
 * are in the Supabase table `umrah_packages` (umrah-packages-data.ts reads and writes them). No "server-only", so the
 * admin form can use the rules too.
 */

export const packageLimits = {
  name: 40,
  title: 90,
  badge: 40,
  distance: 100,
  summary: 300,
  images: 12,
  imageAlt: 150,
  highlights: 8,
  hotels: 6,
  city: 40,
  level: 120,
  items: 20,
  item: 200,
  days: 45,
  dayTitle: 80,
  dayText: 400,
  departures: 40,
  faqs: 12,
  question: 200,
  answer: 1000,
} as const;

/** Room sharing the price is for. "quoted" = depends on the quote (Hajj). "none" = no hotel in the price, e.g. the visa on its own. */
export const sharings = [
  { key: "quad", label: "Quad (4 per room)", basis: "per person, quad sharing" },
  { key: "triple", label: "Triple (3 per room)", basis: "per person, triple sharing" },
  { key: "double", label: "Double (2 per room)", basis: "per person, double sharing" },
  { key: "quoted", label: "As quoted", basis: "per person, sharing as quoted" },
  { key: "none", label: "No hotel (visa only)", basis: "per person" },
] as const;
export type Sharing = (typeof sharings)[number]["key"];
export const isSharing = (v: unknown): v is Sharing => sharings.some((s) => s.key === v);
export const priceBasis = (s: Sharing) => sharings.find((x) => x.key === s)!.basis;

/** A row of public.umrah_packages. Dates are YYYY-MM-DD. */
export type UmrahPackageRow = {
  id: string;
  kind: "umrah" | "hajj";
  /** Umrah: /umrah-packages/{slug}. The Hajj package is always at /hajj-packages. */
  slug: string;
  /** "10-Day Umrah Visa": breadcrumbs, cards and the enquiry. */
  name: string;
  /** The page's <h1>; empty = standardTitle(). */
  title: string;
  /** Empty = the star level. */
  badge: string;
  stars: number | null;
  distance: string;
  summary: string;
  images: { src: string; alt: string }[];
  /** Empty = the distance and the first three inclusions. */
  highlights: string[];
  nights: number;
  hotels: { city: string; nights: number; level: string }[];
  includes: string[];
  excludes: string[];
  itinerary: { title: string; text: string }[];
  departures: string[];
  price_pkr: number | null;
  sharing: Sharing;
  checked_on: string | null;
  faqs: { q: string; a: string }[];
  is_active: boolean;
  /** It has been on the website, so its address is locked. */
  was_live: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  /** Null until its text or price changes, or, for a new package, until it is first shown. */
  revised_on: string | null;
  created_at: string;
  updated_at: string;
};

export const packagePath = (p: Pick<UmrahPackageRow, "kind" | "slug">) => (p.kind === "hajj" ? "/hajj-packages" : `/umrah-packages/${p.slug}`);

/** Packages deleted on 2026-12-24, when the Umrah visa prices replaced them. next.config.ts forwards their addresses to /umrah-packages. */
export const retiredSlugs = ["economy-umrah-package", "standard-umrah-package", "premium-umrah-package"];

type TitleParts = Pick<UmrahPackageRow, "kind" | "name" | "nights" | "stars">;
/** "Family Umrah Package: 14 Nights, 4-Star Hotels" */
export const standardTitle = (p: TitleParts) =>
  p.kind === "hajj" ? `${p.name} Package from Pakistan` : `${p.name} Package: ${p.nights} Nights${p.stars ? `, ${p.stars}-Star Hotels` : ""}`;

export const starBadge = (stars: number | null) => (stars ? `${"★".repeat(stars)} ${stars}-star` : "");

export const standardHighlights = (p: Pick<UmrahPackageRow, "distance" | "includes">) => [p.distance, ...p.includes.slice(0, 3)].filter(Boolean);
