import { tours, tourHref, type Day, type HotelStay, type Tour } from "@/data/tours";
import { umrahPages } from "@/data/umrah";
import { fitDescription } from "./seo";
import { packagePath, priceBasis, standardHighlights, standardTitle, starBadge, type UmrahPackageRow } from "./umrah-packages";
import { getActivePackages } from "./umrah-packages-data";

/** One shape for every package page and card (Umrah, Hajj, tours). */
export type PackageView = {
  key: string;
  path: string;
  name: string; // "Turkey", "Standard Umrah"
  h1: string;
  summary: string;
  images: string[];
  /** Alt text per image; empty or missing = the package name. */
  imageAlts?: string[];
  fromPKR: number | null;
  priceBasis: string;
  checked: string | null;
  /** "Last updated", YYYY-MM-DD, once the package has a real date. */
  updated?: string | null;
  nights: number;
  durationLabel: string; // "7 nights / 8 days"
  badge?: string;
  highlights: string[];
  hotels: HotelStay[];
  includes: string[];
  excludes: string[];
  itinerary: Day[];
  departures: string[];
  faqs: { q: string; a: string }[];
  bestTime?: string;
  /** Umrah: hotel star level and walk to the Haram, for the detail page's fact grid. */
  stars?: number;
  distance?: string;
  visaSlug?: string;
  /** Breadcrumb pages between Home and this package; they match the URL path. */
  parents: { name: string; path: string }[];
};

const duration = (n: number) => `${n} nights / ${n + 1} days`;

export function tourPackage(t: Tour): PackageView {
  return {
    key: `tour-${t.slug}`,
    path: tourHref(t),
    name: t.name,
    h1: t.domestic ? `${t.name} Tour from Lahore & Islamabad` : `${t.name} Tour Package from Pakistan`,
    summary: t.summary,
    images: t.images,
    fromPKR: t.fromPKR,
    priceBasis: t.priceBasis,
    checked: t.checked,
    nights: t.nights,
    durationLabel: duration(t.nights),
    badge: t.islamic ? "Islamic heritage" : t.domestic ? "Northern Pakistan" : undefined,
    highlights: t.highlights,
    hotels: t.hotels ?? [],
    includes: t.includes ?? [],
    excludes: t.excludes ?? [],
    itinerary: t.itinerary ?? [],
    departures: t.departures ?? [],
    faqs: t.faqs ?? [],
    bestTime: t.bestTime,
    visaSlug: t.visaSlug,
    parents: [{ name: "Tours", path: "/tours" }, ...(t.domestic ? [{ name: "Pakistan tours", path: "/tours/pakistan" }] : [])],
  };
}

/** An Umrah or Hajj package from Admin → Umrah Packages. */
function toView(r: UmrahPackageRow): PackageView {
  const hajj = r.kind === "hajj";
  return {
    key: hajj ? "hajj" : `umrah-${r.slug}`,
    path: packagePath(r),
    name: r.name,
    h1: r.title || standardTitle(r),
    summary: r.summary,
    images: r.images.map((x) => x.src),
    imageAlts: r.images.map((x) => x.alt),
    fromPKR: r.price_pkr,
    priceBasis: priceBasis(r.sharing),
    checked: r.price_pkr ? r.checked_on : null,
    updated: r.revised_on,
    nights: r.nights,
    durationLabel: hajj ? `About ${r.nights} nights` : duration(r.nights),
    badge: r.badge || starBadge(r.stars) || undefined,
    highlights: r.highlights.length ? r.highlights : standardHighlights(r),
    hotels: r.hotels,
    includes: r.includes,
    excludes: r.excludes,
    itinerary: r.itinerary,
    departures: r.departures,
    faqs: r.faqs, // Umrah: + the Umrah FAQs from admin, added by the page
    stars: r.stars ?? undefined,
    distance: r.distance || undefined,
    visaSlug: "saudi-visit-visa",
    parents: hajj ? [] : [{ name: "Umrah", path: "/umrah-packages" }],
  };
}

/** The Umrah packages shown on the website, in admin order. */
export const umrahPackages = async () => (await getActivePackages()).filter((r) => r.kind === "umrah").map(toView);

/** The Hajj package (/hajj-packages). Undefined only when the database has none. */
export async function hajjView(): Promise<PackageView | undefined> {
  const row = (await getActivePackages()).find((r) => r.kind === "hajj");
  return row && toView(row);
}

/** Every page under /umrah-packages/ on the website (packages and topic pages), to leave out links to hidden packages. */
export const umrahPaths = async () => [...(await umrahPackages()).map((p) => p.path), ...umrahPages.map((p) => `/umrah-packages/${p.slug}`)];

/** The Google title and description of an Umrah package page: admin's own, else made from the package. */
export function packageMeta(r: UmrahPackageRow) {
  const p = toView(r);
  return {
    title: r.seo_title || p.h1,
    description:
      r.seo_description ||
      fitDescription(p.summary, `${p.durationLabel}.`, ["Hotels, day-by-day plan and what's included.", "Hotels and day-by-day plan."], "Ask for the price online."),
  };
}

/** One Umrah package shown on the website, with its Google title and description, or undefined. */
export async function umrahPackageBySlug(slug: string) {
  const row = (await getActivePackages()).find((r) => r.kind === "umrah" && r.slug === slug);
  return row && { p: toView(row), meta: packageMeta(row) };
}

export const internationalTours = () => tours.filter((t) => !t.domestic).map(tourPackage);
export const domesticTours = () => tours.filter((t) => t.domestic).map(tourPackage);
