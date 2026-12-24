import { tours, tourHref, type Day, type HotelStay, type Tour } from "@/data/tours";
import { hajjPackage, umrahItinerary, umrahTierFaqs, umrahTiers, type UmrahTier } from "@/data/umrah";

/** One shape for every package page and card (Umrah tiers, Hajj, tours). */
export type PackageView = {
  key: string;
  path: string;
  name: string; // "Turkey", "Standard Umrah"
  h1: string;
  summary: string;
  images: string[];
  fromPKR: number | null;
  priceBasis: string;
  checked: string | null;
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

export function umrahPackage(t: UmrahTier): PackageView {
  return {
    key: `umrah-${t.id}`,
    path: `/umrah-packages/${t.slug}`,
    name: `${t.name} Umrah`,
    h1: `${t.name} Umrah Package: ${t.nights} Nights, ${t.stars}-Star Hotels`,
    summary: t.summary,
    images: t.images,
    fromPKR: t.fromPKR,
    priceBasis: `per person, ${t.sharing} sharing`,
    checked: t.checked,
    nights: t.nights,
    durationLabel: duration(t.nights),
    badge: `${"★".repeat(t.stars)} ${t.stars}-star`,
    highlights: [t.distance, ...t.includes.slice(0, 3)],
    hotels: t.hotels,
    includes: t.includes,
    excludes: t.excludes,
    itinerary: umrahItinerary,
    departures: t.departures,
    faqs: umrahTierFaqs, // + the Umrah FAQs from admin, added by the page
    stars: t.stars,
    distance: t.distance,
    visaSlug: "saudi-visit-visa",
    parents: [{ name: "Umrah", path: "/umrah-packages" }],
  };
}

export function hajjView(): PackageView {
  const h = hajjPackage;
  return {
    key: "hajj",
    path: "/hajj-packages",
    name: "Hajj",
    h1: "Hajj Package from Pakistan",
    summary: h.summary,
    images: h.images,
    fromPKR: h.fromPKR,
    priceBasis: h.priceBasis,
    checked: h.checked,
    nights: h.nights,
    durationLabel: `About ${h.nights} nights`,
    badge: "Private Hajj scheme",
    highlights: ["Hajj training before departure", "Mina and Arafat services", "Makkah and Madinah hotels", "A named adviser throughout"],
    hotels: h.hotels,
    includes: h.includes,
    excludes: h.excludes,
    itinerary: h.itinerary,
    departures: h.departures,
    faqs: h.faqs,
    visaSlug: "saudi-visit-visa",
    parents: [],
  };
}

export const umrahPackages = () => umrahTiers.map(umrahPackage);
export const internationalTours = () => tours.filter((t) => !t.domestic).map(tourPackage);
export const domesticTours = () => tours.filter((t) => t.domestic).map(tourPackage);
export const allPackages = () => [...umrahPackages(), hajjView(), ...internationalTours(), ...domesticTours()];
