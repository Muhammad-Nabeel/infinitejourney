/*
 * A customized Umrah request, as EasyTrip's (travel-app/src/lib/umrah-request.ts). We sell no ready-made packages: the
 * visitor chooses the trip on an Umrah page, adds a name and phone on /umrah-packages/customize, and the request is
 * saved in Admin → Bookings for an adviser to price. The choices travel in the query string between the two steps.
 * No "server-only": the forms import it.
 */

export const umrahNights = ["7", "14", "21", "28"] as const;
/** Hotel level; "" = any. */
export const hotelLevels = ["", "3", "4", "5"] as const;
export type HotelLevel = (typeof hotelLevels)[number];
/** Room sharing; "" = no preference. */
export const roomSharing = ["", "quad", "triple", "double"] as const;
export type RoomSharing = (typeof roomSharing)[number];

/** Offered as a preference; the adviser quotes what flies on the date. */
export const umrahAirlines = [
  "Saudia",
  "PIA",
  "Airblue",
  "AirSial",
  "Fly Jinnah",
  "Emirates",
  "flydubai",
  "Etihad Airways",
  "Air Arabia",
  "Qatar Airways",
  "Oman Air",
  "Kuwait Airways",
  "Turkish Airlines",
];

export const umrahLimits = { adults: 30, children: 20, budget: 60 } as const;

export type UmrahRequest = {
  nights: string;
  adults: number;
  children: number;
  infants: number;
  /** Departure city; "" = any. */
  city: string;
  /** YYYY-MM-DD; "" = not chosen yet. */
  date: string;
  makkah: HotelLevel;
  madinah: HotelLevel;
  sharing: RoomSharing;
  /** "" = any airline. */
  airline: string;
  /** The visitor's own words, e.g. "PKR 350,000 per person". */
  budget: string;
};

export const emptyUmrahRequest: UmrahRequest = { nights: "14", adults: 2, children: 0, infants: 0, city: "", date: "", makkah: "", madinah: "", sharing: "", airline: "", budget: "" };

/** The step 2 link; choices left at "any" are left out. `src` is the page the visitor is on: the lead is credited to it. */
export function customizeUmrahPath(r: Partial<UmrahRequest>, src?: string) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(r)) if (v !== "" && v !== 0) q.set(k, String(v));
  if (src) q.set("src", src);
  return `/umrah-packages/customize${q.size ? `?${q}` : ""}`;
}

const pick = <T extends string>(v: string, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/** Reads the query string back. Anything missing or edited by hand falls back to the default. */
export function parseUmrahRequest(params: Record<string, string | string[] | undefined>, cities: readonly string[]): UmrahRequest {
  const one = (k: string) => {
    const v = params[k];
    return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
  };
  const count = (k: string, min: number, max: number, fallback: number) => {
    const n = Number(one(k) || NaN);
    return Number.isInteger(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const adults = count("adults", 1, umrahLimits.adults, emptyUmrahRequest.adults);
  const date = one("date");
  return {
    nights: pick(one("nights"), umrahNights, "14"),
    adults,
    children: count("children", 0, umrahLimits.children, 0),
    infants: count("infants", 0, adults, 0),
    city: pick(one("city"), ["", ...cities], ""),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) ? date : "",
    makkah: pick(one("makkah"), hotelLevels, ""),
    madinah: pick(one("madinah"), hotelLevels, ""),
    sharing: pick(one("sharing"), roomSharing, ""),
    airline: pick(one("airline"), ["", ...umrahAirlines], ""),
    budget: one("budget").slice(0, umrahLimits.budget),
  };
}

const people = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : "");

/** "2 adults, 1 child" */
export const travellersLine = (adults: number, children: number, infants = 0) =>
  [people(adults, "adult", "adults"), people(children, "child", "children"), people(infants, "infant", "infants")].filter(Boolean).join(", ");
