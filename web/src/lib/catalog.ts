import { cities } from "@/data/places";

/*
 * The ten list sections of the admin that share one editor (src/app/admin/(panel)/catalog): what each one is called, its
 * table and its fields. The rows are read and written by catalog-data.ts; the checks on save are in the admin's
 * catalog/check.ts. No "server-only", so the editor in the browser uses the same definitions.
 *
 * To add a field: a column in supabase/schema.sql, a line here, and the place on the website that shows it.
 */

/** Lists a field can choose from, filled in by the admin page (catalog/refs.ts). */
export type RefKey = "cities" | "airlines" | "tours" | "visas" | "destinations" | "locations" | "vehicles";
export type Choice = { value: string; label: string };
export type Refs = Partial<Record<RefKey, Choice[]>>;

type Base = {
  key: string;
  label: string;
  hint?: string;
  /** true = always; "shown" = only before it can be shown on the website. */
  required?: true | "shown";
  /** Visitors don't read it as text (a photo, a link), so changing it doesn't move "Last updated". */
  quiet?: true;
  placeholder?: string;
  /** The field only applies while this is true; otherwise it is not shown and saved empty. */
  when?: (row: Record<string, unknown>) => boolean;
};
export type RowColumn = { key: string; label: string; max: number; kind?: "area" | "lines"; optional?: true };
export type Field = Base &
  (
    | { kind: "text" | "area"; max: number }
    /** One item per line. */
    | { kind: "lines"; max: number; items: number }
    /** Paragraphs, with an empty line between them. */
    | { kind: "paras"; max: number; items: number }
    | { kind: "image" }
    | { kind: "number"; min: number; max: number }
    | { kind: "date"; past?: true }
    | { kind: "check"; initial?: boolean }
    /** `as`: stored as a number, or as the id of another row (null when empty) instead of text. */
    | { kind: "select"; options: readonly Choice[] | RefKey; initial?: string; as?: "number" | "id" }
    /** `within`: only what is ticked in that other field can be chosen. */
    | { kind: "multi"; options: RefKey; within?: string }
    | { kind: "rows"; columns: readonly RowColumn[]; items: number; add: string }
    /** A PKR price per vehicle: [{ vehicle_id, price_pkr }]. */
    | { kind: "prices"; options: RefKey }
  );

/** A row of any of the ten tables. The website reads them through typed views (flights.ts, catalog-views.ts). */
export type CatalogRow = { id: string; is_active: boolean; sort_order: number; created_at: string; updated_at: string; slug?: string; was_live?: boolean; revised_on?: string | null } & Record<string, unknown>;

export type CatalogDef = {
  /** Address in the admin: /admin/<key>. */
  key: string;
  table: string;
  one: string;
  many: string;
  intro: string;
  /** Text of the grey box above the list. */
  note: string;
  groups: readonly { title: string; note?: string; fields: readonly Field[] }[];
  /** What a row is called in the list and in messages. */
  name: (row: Record<string, unknown>, refs: Refs) => string;
  /** Extra columns of the list. */
  columns: readonly { label: string; value: (row: Record<string, unknown>, refs: Refs) => string }[];
  /** The list is split by this value, and rows move up and down within it. */
  groupBy?: (row: Record<string, unknown>) => string;
  /** Sections whose rows have an address. `fixed`: it is made from other fields instead of typed. */
  slug?: { from: string; prefix: string; fixed?: true };
  /** The row's own page while it is shown, or null when it has none. */
  page?: (row: Record<string, unknown>) => string | null;
};

const str = (v: unknown) => (typeof v === "string" ? v : "");
const some = (v: unknown) => Array.isArray(v) && v.length > 0;
const pick = (refs: Refs, key: RefKey, value: unknown) => refs[key]?.find((c) => c.value === value)?.label ?? str(value);
const pkr = (v: unknown) => (typeof v === "number" ? `PKR ${v.toLocaleString("en-PK")}` : "On request");
const cityName = (slug: unknown) => cities.find((c) => c.slug === slug)?.name ?? str(slug);

const faqs = (key = "faqs", hint?: string): Field => ({ key, label: "Questions and answers", kind: "rows", items: 15, add: "Add a question", hint, columns: [{ key: "q", label: "Question", max: 200 }, { key: "a", label: "Answer", max: 1000, kind: "area" }] });
const textSections: Field = {
  key: "sections", label: "Text sections", kind: "rows", items: 8, add: "Add a section", hint: "Start a line with “- ” for a list item; leave an empty line between paragraphs.",
  columns: [{ key: "title", label: "Heading", max: 120 }, { key: "text", label: "Text", max: 4000, kind: "area" }],
};
const photo = (hint: string): Field[] => [
  { key: "image", label: "Photo", kind: "image", quiet: true, hint },
  { key: "image_alt", label: "Photo description", kind: "text", max: 150, quiet: true, hint: "What the photo shows, for Google and screen readers." },
];
const checkedOn: Field = { key: "checked_on", label: "Price checked on", kind: "date", past: true, hint: "Required with a price; shown next to it." };

export const flightRegions = [
  { value: "gulf", label: "Gulf and Saudi Arabia" },
  { value: "uk-europe", label: "UK and Europe" },
  { value: "asia", label: "Asia holidays" },
  { value: "domestic", label: "Domestic flights in Pakistan" },
] as const;
const stopKinds = [
  { value: "direct", label: "Non-stop with every airline" },
  { value: "mixed", label: "Non-stop with some, one stop with others" },
  { value: "one-stop", label: "One stop" },
] as const;
export const locationKinds = [
  { value: "airport", label: "Airport" },
  { value: "hotel", label: "Hotel" },
  { value: "area", label: "Area or district" },
  { value: "station", label: "Train or bus station" },
  { value: "other", label: "Other" },
] as const;
const employmentTypes = ["Full-time", "Part-time", "Contract", "Internship"].map((x) => ({ value: x, label: x }));
const tripTypes = ["Umrah", "Hajj", "Flights", "Visa", "Tour", "Hotel", "Travel insurance"].map((x) => ({ value: x, label: x }));

export const catalog = [
  {
    key: "destinations",
    table: "destinations",
    one: "destination",
    many: "destinations",
    intro: "Destination guides, each with its own page at /destinations/<address>. The Tours page links to them.",
    note: "A guide needs an overview, highlights and a photo before it can be shown. Link its tour and visa, and add its activities in Activities, so the page leads somewhere. Nothing appears on the website while no guide is shown.",
    slug: { from: "name", prefix: "/destinations/" },
    page: (r) => `/destinations/${str(r.slug)}`,
    name: (r) => str(r.name),
    columns: [{ label: "Country", value: (r) => str(r.country) }, { label: "Tour", value: (r, refs) => (r.tour_slug ? pick(refs, "tours", r.tour_slug) : "—") }],
    groups: [
      {
        title: "Destination",
        fields: [
          { key: "name", label: "Name", kind: "text", max: 60, required: true, placeholder: "Istanbul" },
          { key: "country", label: "Country", kind: "text", max: 60, required: true, placeholder: "Turkey" },
          { key: "summary", label: "Summary", kind: "area", max: 200, required: "shown", hint: "Under the title, and on its card." },
          { key: "overview", label: "Overview", kind: "area", max: 5000, required: "shown", hint: "The main text. Leave an empty line between paragraphs." },
          ...photo("At the top of the page and on its card."),
        ],
      },
      {
        title: "Good to know",
        note: "Empty facts are not shown.",
        fields: [
          { key: "best_time", label: "Best time to visit", kind: "text", max: 120 },
          { key: "ideal_stay", label: "Ideal stay", kind: "text", max: 80, placeholder: "4 to 5 nights" },
          { key: "currency", label: "Currency", kind: "text", max: 40 },
          { key: "language", label: "Language", kind: "text", max: 80 },
          { key: "airport", label: "Airport", kind: "text", max: 80, placeholder: "Istanbul Airport (IST)" },
          { key: "highlights", label: "Highlights", kind: "lines", max: 120, items: 12, required: "shown" },
          { key: "tips", label: "Travel tips", kind: "lines", max: 240, items: 12 },
        ],
      },
      {
        title: "Links",
        fields: [
          { key: "tour_slug", label: "Tour (optional)", kind: "select", options: "tours", quiet: true, hint: "Linked while that tour is shown." },
          { key: "visa_slug", label: "Visa page (optional)", kind: "select", options: "visas", quiet: true, hint: "Linked while that visa is shown." },
        ],
      },
      { title: "FAQs", fields: [faqs()] },
    ],
  },
  {
    key: "activities",
    table: "activities",
    one: "activity",
    many: "activities",
    intro: "Activities and excursions: the “Things to do” cards on the homepage.",
    note: "A card links to the tour the activity is part of. Write a description and the activity gets its own page at /activities/<address> instead. If its tour is hidden and it has no page of its own, its card is left out. The homepage shows the row from three cards on.",
    slug: { from: "title", prefix: "/activities/" },
    page: (r) => (r.description ? `/activities/${str(r.slug)}` : null),
    name: (r) => str(r.title),
    columns: [{ label: "Part of tour", value: (r, refs) => (r.tour_slug ? pick(refs, "tours", r.tour_slug) : "—") }, { label: "Own page", value: (r) => (r.description ? "Yes" : "No") }, { label: "Price", value: (r) => pkr(r.price_pkr) }],
    groups: [
      {
        title: "Card",
        fields: [
          { key: "title", label: "Title", kind: "text", max: 80, required: true, placeholder: "Desert safari with BBQ dinner in Dubai" },
          { key: "label", label: "Label on the photo", kind: "text", max: 30, placeholder: "Desert" },
          { key: "summary", label: "Summary", kind: "area", max: 160, required: "shown" },
          { key: "tour_slug", label: "Part of tour (optional)", kind: "select", options: "tours", quiet: true },
          { key: "destination_id", label: "Destination (optional)", kind: "select", options: "destinations", as: "id", quiet: true, hint: "Also lists it on that destination's page." },
          ...photo("On the card and at the top of its page. Empty = a drawn landscape."),
        ],
      },
      {
        title: "Its own page (optional)",
        note: "Leave the description empty and the card links to the tour.",
        fields: [
          { key: "description", label: "Description", kind: "area", max: 5000, hint: "Leave an empty line between paragraphs." },
          { key: "duration", label: "Duration", kind: "text", max: 60 },
          { key: "location", label: "Location", kind: "text", max: 120 },
          { key: "opening_hours", label: "Opening hours", kind: "text", max: 120 },
          { key: "best_time", label: "Best time", kind: "text", max: 120 },
          { key: "price_pkr", label: "Price per person (PKR)", kind: "number", min: 1, max: 99999999, hint: "Only a price you have checked. Empty = “Price on request”." },
          checkedOn,
          { key: "highlights", label: "Highlights", kind: "lines", max: 160, items: 10 },
          { key: "notes", label: "Know before you go", kind: "lines", max: 240, items: 12 },
          { key: "includes", label: "Included", kind: "lines", max: 160, items: 12 },
          { key: "excludes", label: "Not included", kind: "lines", max: 160, items: 12 },
          faqs(),
        ],
      },
    ],
  },
  {
    key: "visa-consultancy",
    table: "consultancy_visas",
    one: "consultancy country",
    many: "consultancy countries",
    intro: "The countries on /consultancy: its cards and the list in its form.",
    note: "A card links to the country's visa page. Write an overview and the country gets its own page at /consultancy/<address>, with checklists per applicant, embassy fees and the appointment. The headings and text of /consultancy itself are in Page Content.",
    slug: { from: "country", prefix: "/consultancy/" },
    page: (r) => (r.overview ? `/consultancy/${str(r.slug)}` : null),
    name: (r) => str(r.name),
    columns: [{ label: "In the form", value: (r) => str(r.country) }, { label: "Visa page", value: (r, refs) => (r.visa_slug ? pick(refs, "visas", r.visa_slug) : "—") }, { label: "Own page", value: (r) => (r.overview ? "Yes" : "No") }],
    groups: [
      {
        title: "Country",
        fields: [
          { key: "name", label: "Page title", kind: "text", max: 60, required: true, placeholder: "UK visa consultancy" },
          { key: "country", label: "Country, as in the form", kind: "text", max: 40, required: true, placeholder: "UK" },
          { key: "visa_slug", label: "Visa page (optional)", kind: "select", options: "visas", quiet: true, hint: "Gives the card its photo and flag, and its link while there is no overview." },
          { key: "summary", label: "Summary", kind: "area", max: 200, hint: "On the card. Empty = the first sentence of the visa page." },
        ],
      },
      {
        title: "Its own page (optional)",
        note: "Shown once the overview is written. Empty parts are left out.",
        fields: [
          { key: "overview", label: "Overview", kind: "area", max: 5000, hint: "Who it is for and how we help. Leave an empty line between paragraphs." },
          { key: "processing", label: "Processing time", kind: "text", max: 120 },
          { key: "validity", label: "Validity", kind: "text", max: 120, placeholder: "6 months, multiple entry" },
          { key: "service_fee_pkr", label: "Our service fee (PKR)", kind: "number", min: 1, max: 9999999, hint: "Empty = “on request”." },
          { ...checkedOn, label: "Fees checked on", hint: "Required with a fee; shown next to it." },
          { key: "fees", label: "Embassy fees", kind: "rows", items: 12, add: "Add a fee", columns: [{ key: "label", label: "Fee", max: 80 }, { key: "amount", label: "Amount, e.g. GBP 135", max: 60 }, { key: "note", label: "Note", max: 160, optional: true }] },
        ],
      },
      {
        title: "Documents",
        fields: [
          { key: "documents", label: "Needed by everyone", kind: "lines", max: 240, items: 25 },
          { key: "checklists", label: "Extra documents per applicant", kind: "rows", items: 8, add: "Add an applicant", hint: "For example Employed, Business owner, Student, Retired, Sponsored by family, Under 18.", columns: [{ key: "title", label: "Applicant", max: 80 }, { key: "items", label: "Documents, one per line", max: 3000, kind: "lines" }] },
        ],
      },
      {
        title: "Appointment and steps",
        fields: [
          { key: "apply_at", label: "Where to apply", kind: "text", max: 200, placeholder: "VFS Global, Lahore" },
          { key: "wait_time", label: "Appointment waiting time", kind: "text", max: 120 },
          { key: "biometrics", label: "Biometrics", kind: "text", max: 200 },
          { key: "interview", label: "Interview", kind: "text", max: 200 },
          { key: "bring", label: "Bring to the appointment", kind: "lines", max: 240, items: 12 },
          { key: "steps", label: "Steps", kind: "lines", max: 300, items: 12 },
        ],
      },
      { title: "FAQs", fields: [faqs()] },
    ],
  },
  {
    key: "transport-locations",
    table: "transport_locations",
    one: "location",
    many: "transport locations",
    intro: "Pick-up and drop-off places for transport, grouped by city.",
    note: "Add the locations first, then the vehicle types, then the routes with their prices. Hiding a location hides every route that uses it.",
    groupBy: (r) => str(r.city),
    name: (r) => str(r.name),
    columns: [{ label: "City", value: (r) => str(r.city) }, { label: "Type", value: (r) => locationKinds.find((k) => k.value === r.kind)?.label ?? "" }],
    groups: [
      {
        title: "Location",
        fields: [
          { key: "name", label: "Name", kind: "text", max: 80, required: true, placeholder: "Jeddah Airport (JED)" },
          { key: "city", label: "City", kind: "text", max: 60, required: true, placeholder: "Jeddah" },
          { key: "kind", label: "Type", kind: "select", options: locationKinds, initial: "airport", required: true },
        ],
      },
    ],
  },
  {
    key: "transport-vehicles",
    table: "transport_vehicles",
    one: "vehicle type",
    many: "vehicle types",
    intro: "The vehicles customers choose from on /transport.",
    note: "Each route has a price per vehicle type. Hiding a vehicle type removes it from every route.",
    name: (r) => str(r.name),
    columns: [{ label: "Seats", value: (r) => String(r.seats ?? "") }, { label: "Bags", value: (r) => String(r.bags ?? "") }],
    groups: [
      {
        title: "Vehicle",
        fields: [
          { key: "name", label: "Name", kind: "text", max: 60, required: true, placeholder: "Toyota Hiace" },
          { key: "seats", label: "Passengers", kind: "number", min: 1, max: 60, required: true, hint: "Without the driver." },
          { key: "bags", label: "Large bags", kind: "number", min: 0, max: 60, required: true },
          ...photo("Beside the price."),
        ],
      },
    ],
  },
  {
    key: "transport-routes",
    table: "transport_routes",
    one: "transport route",
    many: "transport routes",
    intro: "Journeys and their fixed price per vehicle, on /transport.",
    note: "The Transport link in the website's header opens /transport as soon as one route with a price is shown. Until then it leads to the transport section of the Umrah page, as before.",
    name: (r, refs) => `${pick(refs, "locations", r.from_id)} → ${pick(refs, "locations", r.to_id)}`,
    columns: [
      { label: "Direction", value: (r) => (r.both_ways ? "Both ways" : "One way") },
      { label: "Prices", value: (r) => { const n = (r.prices as { price_pkr: number }[] | undefined)?.map((p) => p.price_pkr) ?? []; return n.length ? `${n.length} from ${pkr(Math.min(...n))}` : "None"; } },
      { label: "Checked", value: (r) => str(r.checked_on) || "—" },
    ],
    groups: [
      {
        title: "Journey",
        fields: [
          { key: "from_id", label: "Pick-up", kind: "select", options: "locations", as: "id", required: true },
          { key: "to_id", label: "Drop-off", kind: "select", options: "locations", as: "id", required: true },
          { key: "both_ways", label: "The same prices apply on the way back", kind: "check", initial: true },
          { key: "notes", label: "Note for customers (optional)", kind: "area", max: 400, placeholder: "Includes one hour of waiting at the airport." },
        ],
      },
      {
        title: "Price per vehicle (PKR)",
        note: "For the whole vehicle, not per person. Leave a vehicle empty if it isn't offered on this journey.",
        fields: [{ key: "prices", label: "Prices", kind: "prices", options: "vehicles", required: "shown" }, checkedOn],
      },
    ],
  },
  {
    key: "reviews",
    table: "reviews",
    one: "review",
    many: "reviews",
    intro: "Customer reviews on the homepage and the About page, next to the Google rating.",
    note: "Only real reviews, in the customer's own words and with their permission. The section stays hidden while there are none. Reviews entered here are never passed to Google as rating stars: Google does not allow that for reviews a business publishes about itself.",
    name: (r) => str(r.name),
    columns: [{ label: "Rating", value: (r) => `${r.rating} / 5` }, { label: "About", value: (r) => str(r.trip) || "—" }, { label: "Type", value: (r) => (r.youtube_id ? "Video" : "Text") }],
    groups: [
      {
        title: "Review",
        fields: [
          { key: "name", label: "Customer name", kind: "text", max: 80, required: true },
          { key: "city", label: "City (optional)", kind: "text", max: 60 },
          { key: "trip", label: "What they booked (optional)", kind: "select", options: tripTypes },
          { key: "rating", label: "Rating", kind: "select", options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} out of 5` })), initial: "5", as: "number", required: true },
          { key: "body", label: "Review", kind: "area", max: 1500, hint: "As the customer wrote it." },
          { key: "youtube_id", label: "YouTube video (optional)", kind: "text", max: 100, placeholder: "https://youtu.be/…", hint: "For a video review: paste its link." },
          { key: "is_verified", label: "We checked that this customer booked with us", kind: "check" },
        ],
      },
    ],
  },
  {
    key: "flight-routes",
    table: "flight_routes",
    one: "flight route",
    many: "flight routes",
    intro: "Flight route pages at /flights/<from>-to-<to>, and the route lists on the website.",
    note: "A route without an introduction is live for visitors but kept out of Google, so near-identical pages never compete. A city's own page (/flights/from-lahore) is in Google from three routes on. Add an airline in Airline Partners before choosing it here.",
    groupBy: (r) => flightRegions.find((g) => g.value === r.region)?.label ?? "",
    slug: { from: "", prefix: "/flights/", fixed: true },
    page: (r) => `/flights/${str(r.slug)}`,
    name: (r) => `${cityName(r.from_city)} to ${cityName(r.to_city)}`,
    columns: [
      { label: "Airlines", value: (r) => (r.airlines as string[] | undefined)?.join(", ") || "—" },
      { label: "Fare from", value: (r) => pkr(r.fare_pkr) },
      { label: "In Google", value: (r) => (some(r.intro) ? "Yes" : "No introduction") },
    ],
    groups: [
      {
        title: "Route",
        fields: [
          { key: "from_city", label: "From", kind: "select", options: "cities", required: true, hint: "A city that isn't listed needs a developer: its airport is stored in the code." },
          { key: "to_city", label: "To", kind: "select", options: "cities", required: true },
          { key: "region", label: "Group on the Flights page", kind: "select", options: flightRegions, initial: "gulf", required: true },
          { key: "stops", label: "Stops", kind: "select", options: stopKinds, initial: "direct", required: true },
          { key: "duration", label: "Non-stop flight time", kind: "text", max: 60, placeholder: "about 3 hours" },
          { key: "airlines", label: "Airlines on this route", kind: "multi", options: "airlines", hint: "Tick the main ones first: the page names them in the order you tick them." },
          { key: "non_stop", label: "Which of them fly non-stop", kind: "multi", options: "airlines", within: "airlines", when: (r) => r.stops === "mixed" },
        ],
      },
      {
        title: "Fare",
        fields: [{ key: "fare_pkr", label: "Fare from (PKR)", kind: "number", min: 1, max: 9999999, hint: "One-way, per person, and only a fare you have checked. Empty = “Ask for today's fare”." }, { ...checkedOn, label: "Fare checked on", hint: "Required with a fare; shown next to it." }],
      },
      {
        title: "Page text",
        note: "About 300 words that are only true for this route. Don't write fares here.",
        fields: [
          { key: "intro", label: "Introduction", kind: "paras", max: 1200, items: 6, hint: "Leave an empty line between paragraphs. Without it, the page stays out of Google." },
          { key: "cheapest_months", label: "Cheapest time to fly", kind: "area", max: 600, hint: "Empty = the standard text." },
          textSections,
          faqs("faqs", "Added after the standard questions about airlines, flight time, airports and visas."),
        ],
      },
    ],
  },
  {
    key: "airline-partners",
    table: "airlines",
    one: "airline",
    many: "airlines",
    intro: "Airlines: the logo wall, the baggage tool and a page each at /airlines/<address>.",
    note: "An airline without an introduction, or on no route, is live for visitors but kept out of Google. If an airline stops flying, fill in “Not flying” instead of hiding it: its page then tells holders of old bookings what to do.",
    slug: { from: "name", prefix: "/airlines/" },
    page: (r) => `/airlines/${str(r.slug)}`,
    name: (r) => str(r.name),
    columns: [{ label: "Code", value: (r) => str(r.iata) }, { label: "Logo", value: (r) => (r.logo ? "Yes" : "Missing") }, { label: "Status", value: (r) => (r.grounded ? "Not flying" : "Flying") }, { label: "Page text", value: (r) => (some(r.intro) ? "Yes" : "No") }],
    groups: [
      {
        title: "Airline",
        fields: [
          { key: "name", label: "Name", kind: "text", max: 60, required: true, placeholder: "Qatar Airways" },
          { key: "iata", label: "Airline code (IATA)", kind: "text", max: 2, required: true, placeholder: "QR", hint: "Two characters, as in the flight number." },
          { key: "logo", label: "Logo", kind: "image", quiet: true, hint: "Without one the airline is left out of the logo wall." },
          { key: "hub", label: "Home base", kind: "text", max: 80, required: "shown", placeholder: "Doha" },
          { key: "cities_from", label: "Flies from (cities in Pakistan)", kind: "text", max: 200 },
          { key: "baggage_url", label: "Airline's website", kind: "text", max: 200, required: "shown", placeholder: "https://www.qatarairways.com" },
          { key: "grounded", label: "Not flying (optional)", kind: "area", max: 400, hint: "Why, and when you checked. The airline then leaves every list." },
        ],
      },
      {
        title: "Page text",
        note: "Only what is true for this airline.",
        fields: [
          { key: "intro", label: "Introduction", kind: "paras", max: 1200, items: 6, hint: "Leave an empty line between paragraphs. Without it, the page stays out of Google." },
          { key: "baggage", label: "Economy baggage", kind: "rows", items: 10, add: "Add a fare", hint: "Also shown in the baggage tool.", columns: [{ key: "fare", label: "Fare or route", max: 80 }, { key: "allowance", label: "Allowance", max: 120 }] },
          textSections,
          faqs(),
        ],
      },
    ],
  },
  {
    key: "careers",
    table: "job_openings",
    one: "job opening",
    many: "job openings",
    intro: "Job openings on /careers.",
    note: "The Careers link in the website's footer appears while a job is open. After the closing date a job disappears by itself, within a day. Applications arrive in Bookings.",
    name: (r) => str(r.title),
    columns: [{ label: "Team", value: (r) => str(r.team) || "—" }, { label: "Location", value: (r) => str(r.location) }, { label: "Type", value: (r) => str(r.employment_type) }, { label: "Closes", value: (r) => str(r.closes_on) || "Open" }],
    groups: [
      {
        title: "Job",
        fields: [
          { key: "title", label: "Job title", kind: "text", max: 80, required: true, placeholder: "Umrah travel consultant" },
          { key: "team", label: "Team (optional)", kind: "text", max: 60 },
          { key: "location", label: "Location", kind: "text", max: 80, required: true, placeholder: "DHA Phase 1, Lahore" },
          { key: "employment_type", label: "Type", kind: "select", options: employmentTypes, initial: "Full-time", required: true },
          { key: "summary", label: "Description", kind: "area", max: 3000, required: "shown", hint: "Leave an empty line between paragraphs." },
          { key: "requirements", label: "Requirements", kind: "lines", max: 240, items: 15 },
          { key: "closes_on", label: "Closing date (optional)", kind: "date" },
        ],
      },
    ],
  },
] as const satisfies readonly CatalogDef[];

export type CatalogKey = (typeof catalog)[number]["key"];
export const catalogDef = (key: string): CatalogDef | undefined => (catalog as readonly CatalogDef[]).find((d) => d.key === key);
export const fieldsOf = (def: CatalogDef): Field[] => def.groups.flatMap((g) => g.fields);
