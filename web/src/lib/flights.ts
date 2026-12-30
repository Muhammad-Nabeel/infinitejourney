import { cityBySlug, type City } from "@/data/places";

/*
 * Flight routes and airlines: what a route or airline is, and everything the pages work out from them. The rows are in
 * the Supabase tables `flight_routes` and `airlines` (Admin → Flight Routes, Airline Partners); getFlights() in
 * flights-data.ts reads them and returns the network built here. No "server-only".
 */
import type { TourRow } from "./tours";
import { umrahVisaSlug, type Visa } from "./visas";

export type TextSection = { title: string; text: string };
export type Faq = { q: string; a: string };

export type Airline = {
  slug: string;
  name: string;
  iata: string;
  /** "" until staff add one: the airline is then left out of the logo walls. */
  logo: string;
  hub: string;
  /** The airline's own website: the source of truth for baggage allowances. */
  baggageUrl: string;
  /** Not flying: shown on its page instead of the offer, and the airline is left out of every list. */
  grounded: string;
  /** The page's own text. Undefined = none yet: the page is live for visitors but noindex. */
  text?: { title: string; description: string; intro: string[]; from: string; baggage: [string, string][]; sections: TextSection[]; faqs: Faq[] };
  /** "Last updated", for the sitemap; null until the text is changed in admin. */
  updated: string | null;
};

export type Route = {
  from: string; // city slug (data/places.ts)
  to: string;
  group: "gulf" | "uk-europe" | "asia" | "domestic";
  /** IATA codes of the airlines that usually serve the route. */
  airlines: string[];
  stops: "direct" | "one-stop" | "mixed";
  /** Which of them fly it non-stop, when the others need a change ("mixed"). */
  nonStop: string[];
  /** The non-stop flight, e.g. "about 3 hours". */
  duration: string;
  fareFromPKR: number | null;
  fareChecked: string | null;
  /** Empty = the page is live for visitors but noindex. */
  intro: string[];
  sections: TextSection[];
  cheapestMonths: string;
  extraFaqs: Faq[];
  seoTitle: string;
  seoDescription: string;
  updated: string | null;
};

export const routeSlug = (r: Pick<Route, "from" | "to">) => `${r.from}-to-${r.to}`;
export const routeName = (r: Pick<Route, "from" | "to">) => `${cityBySlug(r.from)!.name} to ${cityBySlug(r.to)!.name}`;
export const routePath = (r: Pick<Route, "from" | "to">) => `/flights/${routeSlug(r)}`;

/** Plan: no thin pages in Google. A hub is indexed (and in the sitemap) only when it lists at least 3 routes. */
export const hubIndexable = (routeCount: number) => routeCount >= 3;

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
function routeView(net: Pick<Flights, "routes" | "airlineByIata" | "reverseRoute">, r: Route, visas: Pick<Visa, "slug" | "country">[] = [], tours: Pick<TourRow, "slug" | "name" | "kind">[] = []) {
  const from = cityBySlug(r.from)!;
  const to = cityBySlug(r.to)!;
  const domestic = from.domestic && to.domestic;
  const visaSlug = visas.find((v) => v.country === to.country && v.slug !== umrahVisaSlug)?.slug;
  /** "UK", "UAE", "Saudi", "Turkey": goes before the word visa. */
  const visaName = SHORT_COUNTRY[to.country] ?? to.country;
  // An airline hidden in admin is left out of its routes too.
  const airlineRows = r.airlines.flatMap((code) => {
    const a = net.airlineByIata(code);
    return a ? [{ code, name: shortAirline(a.name), slug: a.slug, nonStop: r.stops === "direct" || r.nonStop.includes(code) }] : [];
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
  const cheapest = r.cheapestMonths || "Fares usually rise before both Eids and during school holidays. Booking three to six weeks ahead, and being flexible by a few days, usually gets a better price.";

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
    ...r.extraFaqs,
  ];

  const reverse = net.reverseRoute(r);
  const nearby = net.routes.filter((x) => x !== r && x !== reverse && (x.from === r.from || x.to === r.to)).slice(0, 6);
  const tour = tours.find((t) => t.slug === to.slug || (to.slug === "skardu" && t.slug === "skardu") || (to.slug === "gilgit" && t.slug === "hunza") || (to.country === "Turkey" && t.slug === "turkey") || (to.country === "Malaysia" && t.slug === "malaysia") || (to.country === "Thailand" && t.slug === "thailand") || (to.country === "United Arab Emirates" && t.slug === "dubai"));

  return { from, to, domestic, visaSlug, visaName, airlineRows, docs, stopsText, timeText, cheapest, faqs, reverse, nearby, tour, umrah: to.country === "Saudi Arabia" };
}

export type RouteView = ReturnType<typeof routeView>;

/** The routes and airlines shown on the website, with the lookups the pages need. */
export type Flights = {
  routes: Route[];
  /** Also those not flying: old bookings (PNR tool) and links still name them. */
  airlines: Airline[];
  /** The airlines we sell now: for lists and logo walls. */
  flyingAirlines: Airline[];
  routeBySlug: (slug: string) => Route | undefined;
  routesFrom: (city: string) => Route[];
  routesTo: (city: string) => Route[];
  /** The routes an airline flies. */
  servedBy: (iata: string) => Route[];
  reverseRoute: (r: Route) => Route | undefined;
  airlineBySlug: (slug: string) => Airline | undefined;
  airlineByIata: (iata: string) => Airline | undefined;
  /** Cities that have hub pages (/flights/from-x, /flights/to-x). */
  fromHubs: City[];
  toHubs: City[];
  view: (r: Route, visas?: Pick<Visa, "slug" | "country">[], tours?: Pick<TourRow, "slug" | "name" | "kind">[]) => RouteView;
  /** Every /flights/… and /airlines/… page on the website, to leave out links to hidden ones. */
  paths: string[];
  /** False for a link to a route, city or airline page that is not on the website. */
  isLive: (href: string) => boolean;
};

export function flightNetwork(routes: Route[], airlines: Airline[]): Flights {
  const hubs = (slugs: string[]) => [...new Set(slugs)].map((s) => cityBySlug(s)!);
  const fromHubs = hubs(routes.map((r) => r.from));
  const toHubs = hubs(routes.map((r) => r.to));
  const paths = [...routes.map(routePath), ...fromHubs.map((c) => `/flights/from-${c.slug}`), ...toHubs.map((c) => `/flights/to-${c.slug}`), ...airlines.map((a) => `/airlines/${a.slug}`)];
  const live = new Set(paths);
  const net: Flights = {
    routes,
    airlines,
    flyingAirlines: airlines.filter((a) => !a.grounded),
    routeBySlug: (slug) => routes.find((r) => routeSlug(r) === slug),
    routesFrom: (city) => routes.filter((r) => r.from === city),
    routesTo: (city) => routes.filter((r) => r.to === city),
    servedBy: (iata) => routes.filter((r) => r.airlines.includes(iata)),
    reverseRoute: (r) => routes.find((x) => x.from === r.to && x.to === r.from),
    airlineBySlug: (slug) => airlines.find((a) => a.slug === slug),
    airlineByIata: (iata) => airlines.find((a) => a.iata === iata.toUpperCase()),
    fromHubs,
    toHubs,
    view: (r, visas, tours) => routeView(net, r, visas, tours),
    paths,
    isLive: (href) => !/^\/(flights|airlines)\/./.test(href) || live.has(href.split(/[?#]/)[0]),
  };
  return net;
}
