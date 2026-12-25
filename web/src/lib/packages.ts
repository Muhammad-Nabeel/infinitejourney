import { umrahPages } from "@/data/umrah";
import { fitDescription } from "./seo";
import { standardTourSeoTitle, standardTourTitle, tourBadge, tourPath, tourPriceBasis, type TourRow } from "./tours";
import { getActiveTours } from "./tours-data";
import { packagePath, priceBasis, standardHighlights, standardTitle, starBadge, type UmrahPackageRow } from "./umrah-packages";
import { getActivePackages } from "./umrah-packages-data";
import { umrahVisaSlug } from "./visas";

/** One shape for every package page and card (Umrah, Hajj, tours). */
export type PackageView = {
  key: string;
  path: string;
  name: string; // "Turkey", "10-Day Umrah"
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
  hotels: { city: string; nights: number; level: string }[];
  includes: string[];
  excludes: string[];
  itinerary: { title: string; text: string }[];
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

/** A tour from Admin → Tour Packages. */
function toTourView(r: TourRow): PackageView {
  return {
    key: `tour-${r.slug}`,
    path: tourPath(r),
    name: r.name,
    h1: r.title || standardTourTitle(r),
    summary: r.summary,
    images: r.images.map((x) => x.src),
    imageAlts: r.images.map((x) => x.alt),
    fromPKR: r.price_pkr,
    priceBasis: tourPriceBasis(r.sharing),
    checked: r.price_pkr ? r.checked_on : null,
    updated: r.revised_on,
    nights: r.nights,
    durationLabel: duration(r.nights),
    badge: tourBadge(r.kind) || undefined,
    highlights: r.highlights,
    hotels: r.hotels,
    includes: r.includes,
    excludes: r.excludes,
    itinerary: r.itinerary,
    departures: r.departures,
    faqs: r.faqs,
    bestTime: r.best_time || undefined,
    visaSlug: r.visa_slug || undefined,
    parents: [{ name: "Tours", path: "/tours" }, ...(r.kind === "pakistan" ? [{ name: "Pakistan tours", path: "/tours/pakistan" }] : [])],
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
    visaSlug: hajj ? "saudi-visit-visa" : umrahVisaSlug,
    parents: hajj ? [] : [{ name: "Umrah", path: "/umrah-packages" }],
  };
}

/** The Umrah packages shown on the website, in admin order. */
export const umrahPackages = async () => (await getActivePackages()).filter((r) => r.kind === "umrah").map(toView);

/** What the Umrah search needs to list a package. */
export type UmrahChoice = Pick<PackageView, "key" | "name" | "path" | "nights" | "durationLabel" | "stars" | "fromPKR" | "priceBasis">;
export const umrahChoices = (list: PackageView[]): UmrahChoice[] =>
  list.map(({ key, name, path, nights, durationLabel, stars, fromPKR, priceBasis }) => ({ key, name, path, nights, durationLabel, stars, fromPKR, priceBasis }));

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
  const amount = r.price_pkr ? `PKR ${r.price_pkr.toLocaleString("en-PK")}` : "";
  const price = amount ? [`Price: ${amount} per person.`, `${amount} per person.`, `Price: ${amount}.`, `${amount}.`] : "Ask for the price online.";
  const contents = r.sharing === "none" ? ["What's included."] : ["Hotels, day-by-day plan and what's included.", "Hotels and day-by-day plan."];
  return {
    title: r.seo_title || p.h1,
    description: r.seo_description || fitDescription(p.summary, ...(amount ? [price, `${p.durationLabel}.`, contents] : [`${p.durationLabel}.`, contents, price])),
  };
}

/** One Umrah package shown on the website, with its Google title and description, or undefined. */
export async function umrahPackageBySlug(slug: string) {
  const row = (await getActivePackages()).find((r) => r.kind === "umrah" && r.slug === slug);
  return row && { p: toView(row), meta: packageMeta(row) };
}

/** The tours shown on the website, in admin order. */
export const internationalTours = async () => (await getActiveTours()).filter((r) => r.kind !== "pakistan").map(toTourView);
export const domesticTours = async () => (await getActiveTours()).filter((r) => r.kind === "pakistan").map(toTourView);

/** Every page under /tours/ on the website, to leave out links to hidden tours. */
export const tourPaths = async () => ["/tours/pakistan", ...(await getActiveTours()).map(tourPath)];

/** The Google title and description of a tour page: admin's own, else made from the tour. */
export function tourMeta(r: TourRow) {
  return {
    title: r.seo_title || r.title || standardTourSeoTitle(r),
    description:
      r.seo_description ||
      (r.kind === "pakistan"
        ? fitDescription(r.summary, [`Best time: ${r.best_time}.`, `Best time: ${r.best_time.replace(/\s*\(.*\)|;.*$/g, "")}.`], "Get a quote on WhatsApp.")
        : fitDescription(r.summary, ["Day-by-day plan, hotels and what's included.", "Day-by-day plan and hotels."], "Ask for the price online.")),
  };
}

/** One tour shown on the website, with its Google title and description, or undefined. `pakistan`: which of the two addresses it is asked for at. */
export async function tourBySlug(slug: string, pakistan: boolean) {
  const row = (await getActiveTours()).find((r) => r.slug === slug && (r.kind === "pakistan") === pakistan);
  return row && { p: toTourView(row), meta: tourMeta(row) };
}
