import { cityBySlug, type City } from "@/data/places";
import { airlineByIata } from "@/data/airlines";
import { routes, routeSlug, reverseRoute, type Route } from "@/data/routes";
import type { TourRow } from "./tours";
import { umrahVisaSlug, type Visa } from "./visas";

/** Country names as people write them before "visa". */
const SHORT_COUNTRY: Record<string, string> = { "United Arab Emirates": "UAE", "United Kingdom": "UK", "Saudi Arabia": "Saudi" };
/** The country in a sentence: "for the UK", "for Saudi Arabia". */
const inSentence = (country: string) => ({ "United Arab Emirates": "the UAE", "United Kingdom": "the UK" })[country] ?? country;

/** "PIA", not "PIA (Pakistan International Airlines)". */
export const shortAirline = (name: string) => name.split(" (")[0];

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/**
 * Everything a route page or card shows. `visas` (getVisas()) is only needed for visaSlug, which points to the
 * destination's visa page while it is shown on the website, and `tours` (getActiveTours()) for tour.
 */
export function routeView(r: Route, visas: Pick<Visa, "slug" | "country">[] = [], tours: Pick<TourRow, "slug" | "name" | "kind">[] = []) {
  const from = cityBySlug(r.from)!;
  const to = cityBySlug(r.to)!;
  const domestic = from.domestic && to.domestic;
  const visaSlug = visas.find((v) => v.country === to.country && v.slug !== umrahVisaSlug)?.slug;
  /** "UK", "UAE", "Saudi", "Turkey": goes before the word visa. */
  const visaName = SHORT_COUNTRY[to.country] ?? to.country;
  const airlineRows = r.airlines.map((code) => {
    const a = airlineByIata(code);
    const nonStop = r.stops === "direct" || Boolean(r.nonStop?.includes(code));
    return { code, name: shortAirline(a?.name ?? code), slug: a?.slug, nonStop };
  });

  const docs = domestic
    ? ["Original CNIC (or B-Form for children; passport for foreign nationals)", "Your e-ticket or booking reference"]
    : [
        "Passport valid for at least 6 months from your travel date",
        `Valid ${visaName} visa, printed or on your phone`,
        "Return or onward ticket",
        "CNIC",
        ...(r.group === "gulf" ? ["Protector of Emigrants stamp if you travel on a new employment visa"] : []),
      ];

  // "Non-stop · about 3 hours", or "Non-stop about 6 hours, or 1 stop" when the other options change planes.
  const stopsText = r.stops === "direct" ? "Non-stop" : r.stops === "one-stop" ? "Usually 1 stop" : "Non-stop or 1 stop";
  const timeText = !r.duration ? stopsText : r.stops === "direct" ? `Non-stop · ${r.duration}` : `Non-stop ${r.duration}, or 1 stop`;
  const cheapest = r.cheapestMonths ?? "Fares usually rise before both Eids and during school holidays. Booking three to six weeks ahead, and being flexible by a few days, usually gets a better price.";

  const nonStop = airlineRows.filter((a) => a.nonStop).map((a) => a.name);
  const oneStop = airlineRows.filter((a) => !a.nonStop).map((a) => a.name);
  const airlinesAnswer = nonStop.length
    ? `${list(nonStop)} ${nonStop.length > 1 ? "fly" : "flies"} non-stop from ${from.name} to ${to.name}.${oneStop.length ? ` ${list(oneStop)} go with one stop.` : r.stops === "mixed" ? " Other airlines go with one stop." : ""} Schedules change by season, so we confirm the airlines for your date when we quote.`
    : `Options change by season. Send us your date and we tell you which airlines are flying from ${from.name} to ${to.name} that week.`;

  const faqs: { q: string; a: string }[] = [
    { q: `Which airlines fly from ${from.name} to ${to.name}?`, a: airlinesAnswer },
    {
      q: `How long is the flight from ${from.name} to ${to.name}?`,
      a: r.duration
        ? `A non-stop flight takes ${r.duration}.${r.stops === "direct" ? "" : " With one stop the journey is longer and depends on the connection; every quote shows the total time."}`
        : `It depends on the routing and the connection. We show the total journey time for every option in your quote.`,
    },
    {
      q: `Which airports do ${from.name} to ${to.name} flights use?`,
      a: `Flights leave from ${from.airportName} (${from.airport}) and arrive at ${to.airportName} (${to.airport}).`,
    },
    domestic
      ? { q: `What ID do I need to fly from ${from.name} to ${to.name}?`, a: "Your original CNIC. Children need a B-Form, and foreign nationals need their passport." }
      : { q: `Do Pakistani passport holders need a visa for ${inSentence(to.country)}?`, a: `Yes. You need a valid ${visaName} visa before you fly from ${from.name}, and the airline checks it at the counter.` },
    ...(r.extraFaqs ?? []),
  ];

  const reverse = reverseRoute(r);
  const nearby = routes.filter((x) => x !== r && x !== reverse && (x.from === r.from || x.to === r.to)).slice(0, 6);
  const tour = tours.find((t) => t.slug === to.slug || (to.slug === "skardu" && t.slug === "skardu") || (to.slug === "gilgit" && t.slug === "hunza") || (to.country === "Turkey" && t.slug === "turkey") || (to.country === "Malaysia" && t.slug === "malaysia") || (to.country === "Thailand" && t.slug === "thailand") || (to.country === "United Arab Emirates" && t.slug === "dubai"));

  return { from, to, domestic, visaSlug, visaName, airlineRows, docs, stopsText, timeText, cheapest, faqs, reverse, nearby, tour, umrah: to.country === "Saudi Arabia" };
}

export const routeName = (r: Route) => `${cityBySlug(r.from)!.name} to ${cityBySlug(r.to)!.name}`;
export const routePath = (r: Route) => `/flights/${routeSlug(r)}`;

/** Cities that have hub pages (/flights/from-x, /flights/to-x) */
export const fromHubs = (): City[] => [...new Set(routes.map((r) => r.from))].map((s) => cityBySlug(s)!);
export const toHubs = (): City[] => [...new Set(routes.map((r) => r.to))].map((s) => cityBySlug(s)!);

/** Plan: no thin pages in Google. A hub is indexed (and in the sitemap) only when it lists at least 3 routes. */
export const hubIndexable = (routeCount: number) => routeCount >= 3;
