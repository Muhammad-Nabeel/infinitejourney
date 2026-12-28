import { routeTexts, type RouteText } from "./route-texts";

/**
 * Flight route pages: /flights/{from}-to-{to}
 *
 * One row = one page. Add a row and the page, the sitemap entry and the
 * internal links appear automatically. No code needed.
 *
 * Rules from the plan:
 * - fareFromPKR: a REAL fare you checked, with the date in fareChecked. Never guess.
 *   Leave null and the page shows "Ask for today's fare".
 * - The text of each page (introduction, sections, extra questions) is in route-texts.ts.
 *   Pages WITHOUT a text there are live for visitors but marked noindex, so Google
 *   never sees near-identical pages. Add the text and the page gets indexed.
 * - airlines: IATA codes of airlines that usually serve the route (airlines.ts), checked in
 *   December 2026. Staff should confirm each list; the page says "we confirm current options
 *   when we quote". nonStop: which of them fly it non-stop, when the others need a change.
 */
type RouteFacts = {
  from: string; // city slug
  to: string; // city slug
  group: "gulf" | "uk-europe" | "asia" | "domestic";
  airlines: string[];
  stops: "direct" | "one-stop" | "mixed";
  nonStop?: string[]; // only for "mixed"
  duration?: string; // the non-stop flight, e.g. "about 3 hours"
  fareFromPKR: number | null;
  fareChecked: string | null; // "2026-11-29"
};

export type Route = RouteFacts & Partial<RouteText>;

const noFare = { fareFromPKR: null, fareChecked: null };

const direct = (group: Route["group"], from: string, to: string, airlines: string[], duration: string): RouteFacts => ({
  from, to, group, airlines, stops: "direct", duration, ...noFare,
});

/** Non-stop with some airlines or on some days, with a change on the others. */
const mixed = (group: Route["group"], from: string, to: string, nonStop: string[], withStop: string[], duration: string): RouteFacts => ({
  from, to, group, airlines: [...nonStop, ...withStop], nonStop, stops: "mixed", duration, ...noFare,
});

const rows: RouteFacts[] = [
  // ---- Gulf and Saudi (16) ----
  direct("gulf", "lahore", "dubai", ["EK", "FZ", "PK", "PA", "9P", "PF"], "about 3 hours"),
  direct("gulf", "karachi", "dubai", ["EK", "FZ", "PA"], "about 2 hours"),
  direct("gulf", "islamabad", "dubai", ["EK", "FZ", "PK", "PA", "PF"], "about 3 hours"),
  direct("gulf", "multan", "dubai", ["FZ", "PK", "PA"], "about 2 hours 30 minutes"),
  direct("gulf", "lahore", "jeddah", ["SV", "PK", "PA"], "about 5 hours"),
  direct("gulf", "karachi", "jeddah", ["SV", "PK", "9P", "PF", "XY", "F3"], "about 4 hours"),
  direct("gulf", "islamabad", "jeddah", ["SV", "PK", "PA", "PF", "9P"], "about 5 hours"),
  direct("gulf", "multan", "jeddah", ["SV", "PK", "PA", "PF"], "about 4 hours 30 minutes"),
  direct("gulf", "lahore", "riyadh", ["SV", "PK", "PF", "9P", "RX", "F3"], "about 4 hours"),
  direct("gulf", "karachi", "riyadh", ["SV", "PK", "9P", "XY", "F3"], "about 3 hours 30 minutes"),
  direct("gulf", "islamabad", "riyadh", ["SV", "PK", "PA", "PF", "9P", "XY", "F3", "RX"], "about 4 hours"),
  direct("gulf", "multan", "riyadh", ["PK"], "under 4 hours"),
  direct("gulf", "lahore", "sharjah", ["G9"], "about 3 hours"),
  direct("gulf", "karachi", "sharjah", ["G9"], "about 2 hours"),
  direct("gulf", "islamabad", "sharjah", ["9P", "PA"], "about 3 hours"),
  direct("gulf", "multan", "sharjah", ["G9", "PA", "PK"], "about 2 hours 30 minutes"),

  // ---- UK and Europe (6) ----
  mixed("uk-europe", "lahore", "london", ["PK"], ["EK", "QR", "EY", "TK"], "about 8 hours 30 minutes"),
  mixed("uk-europe", "lahore", "manchester", ["PK"], ["EK", "QR", "EY", "TK"], "about 8 hours 30 minutes"),
  mixed("uk-europe", "islamabad", "london", ["PK", "BA"], ["EK", "QR", "EY", "TK"], "about 8 hours 30 minutes"),
  mixed("uk-europe", "islamabad", "manchester", ["PK"], ["EK", "QR", "EY", "TK"], "about 8 hours 30 minutes"),
  mixed("uk-europe", "lahore", "istanbul", ["TK"], [], "about 6 hours"),
  mixed("uk-europe", "islamabad", "birmingham", ["PK"], ["EK", "QR", "TK"], "about 8 hours 30 minutes"),

  // ---- Asia holidays (4) ----
  mixed("asia", "lahore", "kuala-lumpur", ["OD"], [], "about 5 hours 45 minutes"),
  mixed("asia", "lahore", "bangkok", ["TG"], [], "about 5 hours"),
  mixed("asia", "lahore", "baku", ["J2", "PK", "PA"], [], "under 4 hours"),
  mixed("asia", "karachi", "kuala-lumpur", ["OD"], [], "under 6 hours"),

  // ---- Domestic (8) ----
  direct("domestic", "karachi", "lahore", ["PK", "PA", "PF", "9P"], "about 1 hour 45 minutes"),
  direct("domestic", "lahore", "karachi", ["PK", "PA", "PF", "9P"], "about 1 hour 45 minutes"),
  direct("domestic", "karachi", "islamabad", ["PK", "PA", "PF", "9P"], "about 2 hours"),
  direct("domestic", "islamabad", "karachi", ["PK", "PA", "PF", "9P"], "about 2 hours"),
  direct("domestic", "islamabad", "skardu", ["PK"], "about 1 hour"),
  direct("domestic", "islamabad", "gilgit", ["PK"], "a little over 1 hour"),
  direct("domestic", "karachi", "quetta", ["PK", "9P", "PF"], "about 1 hour 20 minutes"),
  { from: "lahore", to: "peshawar", group: "domestic", airlines: [], stops: "mixed", ...noFare },
];

export const routeSlug = (r: Pick<Route, "from" | "to">) => `${r.from}-to-${r.to}`;

export const routes: Route[] = rows.map((r) => ({ ...r, ...routeTexts[routeSlug(r)] }));

export const routeBySlug = (slug: string) => routes.find((r) => routeSlug(r) === slug);
export const routesFrom = (city: string) => routes.filter((r) => r.from === city);
export const routesTo = (city: string) => routes.filter((r) => r.to === city);
export const reverseRoute = (r: Route) => routes.find((x) => x.from === r.to && x.to === r.from);
