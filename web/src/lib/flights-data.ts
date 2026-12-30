import "server-only";
import { cache } from "react";
import { cityBySlug } from "@/data/places";
import type { CatalogRow } from "./catalog";
import { activeRows } from "./catalog-data";
import { flightNetwork, shortAirline, type Airline, type Faq, type Flights, type Route, type TextSection } from "./flights";
import { fitDescription } from "./seo";

type Texts = { intro: string[]; sections: TextSection[]; faqs: Faq[]; seo_title: string; seo_description: string; revised_on: string | null };
type AirlineRow = CatalogRow & Texts & { slug: string; name: string; iata: string; logo: string; hub: string; cities_from: string; baggage_url: string; grounded: string; baggage: { fare: string; allowance: string }[] };
type RouteRow = CatalogRow & Texts & {
  slug: string; from_city: string; to_city: string; region: Route["group"]; stops: Route["stops"]; duration: string; airlines: string[]; non_stop: string[]; fare_pkr: number | null; checked_on: string | null; cheapest_months: string;
};

export const toAirline = (row: CatalogRow): Airline => {
  const a = row as AirlineRow;
  return {
    slug: a.slug,
    name: a.name,
    iata: a.iata,
    logo: a.logo,
    hub: a.hub,
    baggageUrl: a.baggage_url,
    grounded: a.grounded,
    text: a.intro.length ? { title: a.seo_title, description: a.seo_description, intro: a.intro, from: a.cities_from, baggage: a.baggage.map((b) => [b.fare, b.allowance]), sections: a.sections, faqs: a.faqs } : undefined,
    updated: a.revised_on,
  };
};

export const toRoute = (row: CatalogRow): Route => {
  const r = row as RouteRow;
  return {
    from: r.from_city,
    to: r.to_city,
    group: r.region,
    airlines: r.airlines,
    stops: r.stops,
    nonStop: r.non_stop,
    duration: r.duration,
    fareFromPKR: r.fare_pkr,
    fareChecked: r.checked_on,
    intro: r.intro,
    sections: r.sections,
    cheapestMonths: r.cheapest_months,
    extraFaqs: r.faqs,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    updated: r.revised_on,
  };
};

/** The routes and airlines shown on the website, in admin order. */
export const getFlights = cache(async (): Promise<Flights> => {
  const [routes, airlines] = await Promise.all([activeRows("flight_routes"), activeRows("airlines")]);
  // A city removed from data/places.ts must not break every page that lists routes.
  return flightNetwork(routes.map(toRoute).filter((r) => cityBySlug(r.from) && cityBySlug(r.to)), airlines.map(toAirline));
});

/** The Google title and description of a route page: admin's own, else made from the route. */
export function routeMeta(net: Flights, r: Route) {
  const v = net.view(r);
  return {
    title: r.seoTitle || `${v.from.name} to ${v.to.name} Flights: Fares & Airlines`,
    description:
      r.seoDescription ||
      fitDescription(
        `Cheap ${v.from.name} to ${v.to.name} flights${v.airlineRows.length ? ` on ${v.airlineRows.slice(0, 3).map((a) => a.name).join(", ")}` : ""}.`,
        ["Compare airlines, flight time and baggage, and get today's fare on WhatsApp from Infinite Journey.", "Compare airlines, flight time and baggage, and get today's fare on WhatsApp.", "Get today's fare on WhatsApp."],
      ),
  };
}

export function airlineMeta(a: Airline) {
  const name = shortAirline(a.name);
  return {
    title: a.text?.title || (a.grounded ? `${a.name}: Not Flying at Present` : `${a.name} Tickets from Pakistan`),
    description:
      a.text?.description ||
      (a.grounded
        ? fitDescription(a.grounded, "See the airlines that fly the same routes.")
        : `Ask Infinite Journey about ${name} tickets from Pakistan. We compare ${name} with other airlines on price, timing and baggage for your date.`),
  };
}
