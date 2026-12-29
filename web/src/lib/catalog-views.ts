import "server-only";
import { cache } from "react";
import { todayPk } from "./blog-rules";
import type { CatalogRow } from "./catalog";
import { activeRows } from "./catalog-data";
import type { Faq } from "./flights";
import { fitDescription } from "./seo";
import type { TransportRoute, TransportVehicle } from "./transport";

/*
 * What the website shows of the sections in catalog.ts, except flight routes and airlines (flights-data.ts). Every
 * function returns only rows shown on the website, in admin order.
 */

type Paged = { id: string; slug: string; faqs: Faq[]; seo_title: string; seo_description: string; revised_on: string | null };

/* ---------------- Reviews ---------------- */

export type Review = { id: string; name: string; city: string; trip: string; rating: number; body: string; youtube_id: string; is_verified: boolean };
export const getReviews = async () => (await activeRows("reviews")) as (CatalogRow & Review)[];

/* ---------------- Activities ---------------- */

export type Activity = Paged & {
  title: string; label: string; summary: string; image: string; image_alt: string; tour_slug: string; destination_id: string | null;
  /** Empty = no page of its own: the card links to its tour. */
  description: string;
  duration: string; location: string; opening_hours: string; best_time: string; price_pkr: number | null; checked_on: string | null;
  highlights: string[]; includes: string[]; excludes: string[]; notes: string[];
};
export const getActivities = async () => (await activeRows("activities")) as (CatalogRow & Activity)[];
export const activityPath = (a: Pick<Activity, "slug">) => `/activities/${a.slug}`;

export const activityMeta = (a: Pick<Activity, "title" | "summary" | "duration" | "seo_title" | "seo_description">) => ({
  title: a.seo_title || a.title,
  description: a.seo_description || fitDescription(a.summary, ...(a.duration ? [`Duration: ${a.duration}.`] : []), ["What's included, what to know before you go, and the price from Infinite Journey in Lahore.", "What's included, what to know before you go, and the price.", "What's included and the price."]),
});

/* ---------------- Destinations ---------------- */

export type Destination = Paged & {
  name: string; country: string; summary: string; image: string; image_alt: string; overview: string; highlights: string[]; tips: string[];
  best_time: string; ideal_stay: string; currency: string; language: string; airport: string; tour_slug: string; visa_slug: string;
};
export const getDestinations = async () => (await activeRows("destinations")) as (CatalogRow & Destination)[];
export const destinationPath = (d: Pick<Destination, "slug">) => `/destinations/${d.slug}`;

export const destinationTitle = (d: Pick<Destination, "name" | "country">) => (d.name === d.country ? `${d.name} Travel Guide` : `${d.name}, ${d.country}: Travel Guide`);
export const destinationMeta = (d: Pick<Destination, "name" | "country" | "summary" | "seo_title" | "seo_description">) => ({
  title: d.seo_title || destinationTitle(d),
  description: d.seo_description || fitDescription(d.summary, ["Highlights, best time to visit, travel tips, visa and tours from Pakistan.", "Highlights, best time to visit, visa and tours from Pakistan.", "Highlights, tips, visa and tours."]),
});

/* ---------------- Visa consultancy ---------------- */

export type ConsultancyCountry = Paged & {
  name: string; country: string; summary: string; visa_slug: string;
  /** Empty = no page of its own: the card links to the visa page. */
  overview: string;
  processing: string; validity: string; service_fee_pkr: number | null; checked_on: string | null;
  fees: { label: string; amount: string; note: string }[]; documents: string[]; checklists: { title: string; items: string[] }[];
  apply_at: string; biometrics: string; interview: string; wait_time: string; bring: string[]; steps: string[];
};
export const getConsultancy = async () => (await activeRows("consultancy_visas")) as (CatalogRow & ConsultancyCountry)[];
export const consultancyPath = (c: Pick<ConsultancyCountry, "slug">) => `/consultancy/${c.slug}`;

export const consultancyMeta = (c: Pick<ConsultancyCountry, "name" | "country" | "summary" | "overview" | "seo_title" | "seo_description">) => ({
  title: c.seo_title || `${c.name} in Lahore`,
  description: c.seo_description || fitDescription(c.summary || c.overview.split(/\n\s*\n/)[0], ["Documents per applicant, embassy fees, the appointment and how we check your file.", "Documents, embassy fees and the appointment.", "Documents and fees."]),
});

/* ---------------- Transport ---------------- */

type Location = CatalogRow & TransportRoute["from"];

/** Routes with a price, between two shown locations; hidden vehicle types are left out. Cheapest vehicle first. */
export const getTransport = cache(async (): Promise<TransportRoute[]> => {
  const [locations, vehicles, routes] = await Promise.all([activeRows("transport_locations"), activeRows("transport_vehicles"), activeRows("transport_routes")]);
  const place = (id: unknown) => {
    const l = locations.find((x) => x.id === id) as Location | undefined;
    return l && { id: l.id, name: l.name, city: l.city, kind: l.kind };
  };
  return routes.flatMap((r) => {
    const from = place(r.from_id);
    const to = place(r.to_id);
    const fares = (r.prices as { vehicle_id: string; price_pkr: number }[])
      .flatMap((p) => {
        const v = vehicles.find((x) => x.id === p.vehicle_id) as (CatalogRow & TransportVehicle) | undefined;
        return v ? [{ vehicle: { id: v.id, name: v.name, seats: v.seats, bags: v.bags, image: v.image, image_alt: v.image_alt }, price: p.price_pkr }] : [];
      })
      .sort((a, b) => a.price - b.price || a.vehicle.seats - b.vehicle.seats);
    return from && to && fares.length ? [{ id: r.id, from, to, bothWays: r.both_ways === true, notes: r.notes as string, checked: r.checked_on as string | null, fares }] : [];
  });
});

/* ---------------- Careers ---------------- */

export type Job = { id: string; title: string; team: string; location: string; employment_type: string; summary: string; requirements: string[]; closes_on: string | null };
/** Jobs that are still open today. */
export const getJobs = async () => ((await activeRows("job_openings")) as (CatalogRow & Job)[]).filter((j) => !j.closes_on || j.closes_on >= todayPk());
