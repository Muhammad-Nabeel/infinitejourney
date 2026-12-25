import { cityBySlug, type City } from "@/data/places";
import { airlineByIata } from "@/data/airlines";
import { routes, routeSlug, reverseRoute, type Route } from "@/data/routes";
import type { TourRow } from "./tours";
import { umrahVisaSlug, type Visa } from "./visas";

/**
 * Everything a route page or card shows. `visas` (getVisas()) is only needed for visaSlug and the visa FAQ, which
 * point to the destination's visa page while it is shown on the website, and `tours` (getActiveTours()) for tour.
 */
export function routeView(r: Route, visas: Pick<Visa, "slug" | "country">[] = [], tours: Pick<TourRow, "slug" | "name" | "kind">[] = []) {
  const from = cityBySlug(r.from)!;
  const to = cityBySlug(r.to)!;
  const domestic = from.domestic && to.domestic;
  const visaSlug = visas.find((v) => v.country === to.country && v.slug !== umrahVisaSlug)?.slug;
  const airlineRows = r.airlines.map((code) => {
    const a = airlineByIata(code);
    return { code, name: a?.name ?? code, slug: a?.slug, baggageUrl: a?.baggageUrl };
  });

  const docs = domestic
    ? ["Original CNIC (or B-Form for children; passport for foreign nationals)", "Your e-ticket or booking reference", "Arrive at least 90 minutes before departure"]
    : [
        "Passport valid for at least 6 months from your travel date",
        `Valid ${to.country} visa (printed or on your phone)`,
        "Return or onward ticket",
        "CNIC",
        ...(r.group === "gulf" ? ["Protector of Emigrants stamp if travelling on an employment visa"] : []),
        "Arrive at least 3 hours before departure",
      ];

  const stopsText = r.stops === "direct" ? "Non-stop" : r.stops === "one-stop" ? "Usually 1 stop" : "Non-stop or 1 stop, depending on the day";
  const cheapest = r.cheapestMonths ?? "Fares usually rise before both Eids and during school holidays. Booking three to six weeks ahead, and being flexible by a few days, usually gets a better price.";

  const faqs: { q: string; a: string }[] = [
    {
      q: `Which airlines fly from ${from.name} to ${to.name}?`,
      a: airlineRows.length
        ? `Airlines that usually serve this route include ${airlineRows.map((a) => a.name).join(", ")}. Schedules change by season, so we confirm the airlines flying on your date when we quote.`
        : `Options change by season. Send us your date and we will tell you which airlines are flying ${from.name} to ${to.name} that week.`,
    },
    {
      q: `How long is the flight from ${from.name} to ${to.name}?`,
      a: r.duration
        ? `A non-stop flight takes ${r.duration}. Journeys with a stop take longer, depending on the connection.`
        : `It depends on the routing and the connection time. We show the total journey time for every option in your quote.`,
    },
    {
      q: `Which airports does this route use?`,
      a: `Flights leave from ${from.airportName} (${from.airport}) in ${from.name} and arrive at ${to.airportName} (${to.airport}) in ${to.name}.`,
    },
    { q: `When is the cheapest time to fly ${from.name} to ${to.name}?`, a: cheapest },
    domestic
      ? { q: "What ID do I need for a domestic flight?", a: "Your original CNIC. Children need a B-Form, and foreign nationals need their passport." }
      : { q: `Do Pakistani passport holders need a visa for ${to.country}?`, a: `Yes. You need a valid ${to.country} visa before you fly.${visaSlug ? " See our visa page for documents, or ask us to apply for you." : ""}` },
    { q: "How do I book and pay?", a: "Send us your date with the search box. We reply with options and prices, and you pay at our DHA Lahore office or by bank transfer. We then send your e-ticket on WhatsApp and email." },
    ...(r.extraFaqs ?? []),
  ];

  const reverse = reverseRoute(r);
  const nearby = routes.filter((x) => x !== r && x !== reverse && (x.from === r.from || x.to === r.to)).slice(0, 6);
  const tour = tours.find((t) => t.slug === to.slug || (to.slug === "skardu" && t.slug === "skardu") || (to.slug === "gilgit" && t.slug === "hunza") || (to.country === "Turkey" && t.slug === "turkey") || (to.country === "Malaysia" && t.slug === "malaysia") || (to.country === "Thailand" && t.slug === "thailand") || (to.country === "United Arab Emirates" && t.slug === "dubai"));

  return { from, to, domestic, visaSlug, airlineRows, docs, stopsText, cheapest, faqs, reverse, nearby, tour, umrah: to.country === "Saudi Arabia" };
}

export const routeName = (r: Route) => `${cityBySlug(r.from)!.name} to ${cityBySlug(r.to)!.name}`;
export const routePath = (r: Route) => `/flights/${routeSlug(r)}`;

/** Cities that have hub pages (/flights/from-x, /flights/to-x) */
export const fromHubs = (): City[] => [...new Set(routes.map((r) => r.from))].map((s) => cityBySlug(s)!);
export const toHubs = (): City[] => [...new Set(routes.map((r) => r.to))].map((s) => cityBySlug(s)!);

/** Plan: no thin pages in Google. A hub is indexed (and in the sitemap) only when it lists at least 3 routes. */
export const hubIndexable = (routeCount: number) => routeCount >= 3;
