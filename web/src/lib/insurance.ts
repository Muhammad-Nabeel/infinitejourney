/*
 * Travel insurance rules shared by the quote form, the hub, search and country pages, and Admin → Insurance Plans /
 * Insurance Countries. Ported from EasyTrip (travel-app/src/lib/insurance.ts) and fitted to the price sheet we sell
 * from (United Insurance, Aug 2023): its three price regions, its durations, single and family prices, and extra
 * charges by age. No database access and no "server-only", so client components can import it.
 */

/* ---------------- Regions ---------------- */

/**
 * The price regions of the sheet. A country belongs to one region; a plan covers one or more (worldwide plans cover
 * all three). The USA, Canada and Australia are left out of "rest of the world" plans because of their medical costs.
 */
export const insuranceRegions = [
  { code: "schengen", label: "Schengen countries & Turkey" },
  { code: "world", label: "Rest of the world" },
  { code: "usa", label: "USA, Canada & Australia" },
] as const;

export type InsuranceRegion = (typeof insuranceRegions)[number]["code"];

export const isInsuranceRegion = (v: unknown): v is InsuranceRegion => insuranceRegions.some((r) => r.code === v);
export const regionLabel = (code: InsuranceRegion) => insuranceRegions.find((r) => r.code === code)?.label ?? code;

const SCHENGEN = new Set(
  "AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH".split(" "),
);
/** Priced with Schengen on the sheet, though not a member. */
const PRICED_AS_SCHENGEN = new Set(["TR"]);
/** Only worldwide plans cover these. */
const HIGH_COST = new Set(["US", "CA", "AU"]);

/** Whether the country is in the Schengen area (a legal fact, unlike its price region). */
export const isSchengenMember = (code: string) => SCHENGEN.has(code.toUpperCase());

/** A country's region by default; admins can change it per country. */
export function regionForCountry(code: string): InsuranceRegion {
  const c = code.toUpperCase();
  if (HIGH_COST.has(c)) return "usa";
  return SCHENGEN.has(c) || PRICED_AS_SCHENGEN.has(c) ? "schengen" : "world";
}

/* ---------------- Durations, plan types, ages ---------------- */

/** The trip lengths the sheet prices. A plan may leave any of them empty (not sold for that length). */
export const insuranceDurations = [
  { code: "7D", label: "7 days" },
  { code: "10D", label: "10 days" },
  { code: "15D", label: "15 days" },
  { code: "21D", label: "21 days" },
  { code: "31D", label: "31 days (1 month)" },
  { code: "62D", label: "62 days (2 months)" },
  { code: "92D", label: "92 days (3 months)" },
  { code: "180D", label: "180 days (6 months)" },
  { code: "1Y", label: "1 year" },
  { code: "2Y", label: "2 years" },
] as const;

export type InsuranceDuration = (typeof insuranceDurations)[number]["code"];

export const isInsuranceDuration = (v: unknown): v is InsuranceDuration => insuranceDurations.some((d) => d.code === v);
export const durationLabel = (code: string) => insuranceDurations.find((d) => d.code === code)?.label ?? code;

export const insuranceTypes = [
  { code: "individual", label: "Individual" },
  { code: "family", label: "Family" },
] as const;

export type InsuranceType = (typeof insuranceTypes)[number]["code"];
export const isInsuranceType = (v: unknown): v is InsuranceType => v === "individual" || v === "family";

/** The sheet's family: husband + wife + up to 3 children under 18, one price for all. */
export const FAMILY = { maxAdults: 2, maxChildren: 3 } as const;
/** How many people one booking takes. Individual plans are priced per person. */
export const travellerLimits = (type: InsuranceType) => (type === "family" ? { min: 2, max: FAMILY.maxAdults + FAMILY.maxChildren } : { min: 1, max: 10 });

/**
 * Age bands that cost extra on an individual plan. Travellers up to 65 pay the plan price; a plan's loading for a band
 * is the percent added, or null when the plan is not sold to that age. Nobody over 85 is covered.
 */
export const ageBands = [
  { code: "66-75", label: "66–75 years" },
  { code: "76-80", label: "76–80 years" },
  { code: "81-85", label: "81–85 years" },
] as const;

export type AgeBand = (typeof ageBands)[number]["code"];
export type AgeLoadings = Record<AgeBand, number | null>;

/** The sheet's loadings, used for new plans. */
export const defaultAgeLoadings: AgeLoadings = { "66-75": 50, "76-80": 75, "81-85": 100 };
export const MAX_AGE = 85;
export const MAX_LOADING = 300;

/* ---------------- Plans ---------------- */

/** One row of a plan's price grid, before any discount. null = not sold for that length and type. */
export type InsurancePrice = { duration: InsuranceDuration; individual: number | null; family: number | null };
export type InsuranceFeature = { label: string; value: string };

/** Highest discount an admin can set on a plan. */
export const MAX_DISCOUNT = 90;

/** Admin → Insurance Plans field limits. */
export const planLimits = { insurer: 80, name: 60, coverage: 40, note: 160, features: 20, featureLabel: 80, featureValue: 200, logoAlt: 120 } as const;

/** A row of public.insurance_plans, as the site uses it. */
export type InsurancePlan = {
  id: string;
  insurer: string;
  name: string;
  regions: InsuranceRegion[];
  /** Medical cover limit as shown, e.g. "USD 50,000". */
  coverage: string;
  currency: string;
  prices: InsurancePrice[];
  features: InsuranceFeature[];
  age_loadings: AgeLoadings;
  discount_percent: number;
  /** Media library image, or "" for none. */
  insurer_logo: string;
  insurer_logo_alt: string;
  /** Short line under the plan name, e.g. "Meets the Schengen visa rule". "" = none. */
  note: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** A positive whole number of rupees, or null. */
export function toPrice(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function toLoading(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), MAX_LOADING) : null;
}

/** Reads the JSON columns defensively, so a row edited by hand can never break a page. */
export function toInsurancePlan(row: Record<string, unknown>): InsurancePlan {
  const prices = Array.isArray(row.prices) ? row.prices : [];
  const features = Array.isArray(row.features) ? row.features : [];
  const loadings = obj(row.age_loadings);
  const discount = Number(row.discount_percent);
  return {
    id: String(row.id ?? ""),
    insurer: String(row.insurer ?? ""),
    name: String(row.name ?? ""),
    regions: (Array.isArray(row.regions) ? row.regions : []).filter(isInsuranceRegion),
    coverage: String(row.coverage ?? ""),
    currency: String(row.currency || "PKR"),
    prices: insuranceDurations.flatMap(({ code }) => {
      const p = prices.map(obj).find((x) => x.duration === code);
      if (!p) return [];
      const individual = toPrice(p.individual);
      const family = toPrice(p.family);
      return individual || family ? [{ duration: code, individual, family }] : [];
    }),
    features: features.map(obj).flatMap((f) => (typeof f.label === "string" && f.label.trim() ? [{ label: f.label.trim(), value: typeof f.value === "string" ? f.value.trim() : "" }] : [])),
    age_loadings: Object.fromEntries(ageBands.map(({ code }) => [code, code in loadings ? toLoading(loadings[code]) : defaultAgeLoadings[code]])) as AgeLoadings,
    discount_percent: Number.isInteger(discount) && discount > 0 ? Math.min(discount, MAX_DISCOUNT) : 0,
    insurer_logo: String(row.insurer_logo ?? ""),
    insurer_logo_alt: String(row.insurer_logo_alt ?? ""),
    note: String(row.note ?? ""),
    is_active: row.is_active !== false,
    sort_order: Number(row.sort_order) || 0,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

/** The price an admin entered, before the discount: per person (individual) or per family. */
export function listPrice(plan: Pick<InsurancePlan, "prices">, duration: InsuranceDuration, type: InsuranceType): number | null {
  return plan.prices.find((p) => p.duration === duration)?.[type] ?? null;
}

/** A price with a discount taken off, rounded to the rupee. */
export const applyDiscount = (price: number, percent: number) => (percent > 0 ? Math.round((price * (100 - percent)) / 100) : price);

/** What one person up to 65 (individual) or one family pays, after the discount. */
export function planPrice(plan: Pick<InsurancePlan, "prices" | "discount_percent">, duration: InsuranceDuration, type: InsuranceType): number | null {
  const list = listPrice(plan, duration, type);
  return list === null ? null : applyDiscount(list, plan.discount_percent);
}

/** A real YYYY-MM-DD date. */
export const isIsoDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Age on a date, both YYYY-MM-DD; null when one is missing or the birth is after it. */
export function ageOn(born: string, on: string): number | null {
  if (!isIsoDate(born) || !isIsoDate(on)) return null;
  const [by, bm, bd] = born.split("-").map(Number);
  const [y, m, d] = on.split("-").map(Number);
  const age = y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
  return age >= 0 ? age : null;
}

/** Percent added for an age, or null when the plan is not sold to it (over 85, or its band is switched off in admin). */
function ageLoading(plan: Pick<InsurancePlan, "age_loadings">, age: number): number | null {
  if (age <= 65) return 0;
  const band = ageBands.find((b) => age <= Number(b.code.split("-")[1]));
  return band ? plan.age_loadings[band.code] : null;
}

export type TripPrice = {
  total: number;
  /** Per traveller: the percent added for their age, or null when the plan can't cover them. */
  increases: (number | null)[];
  /** A family plan has one price. With someone over 65 on it, an adviser confirms the price first. */
  confirm: boolean;
};

/**
 * What these travellers pay, from their dates of birth on the day cover starts; an unknown date counts as under 65.
 * Individual: the plan price for each person plus the plan's increase for older ages. Family: one price for all.
 * Null when the plan is not sold for this length and type. The booking form shows it; the server works it out again.
 */
export function priceTrip(plan: Pick<InsurancePlan, "prices" | "discount_percent" | "age_loadings">, duration: InsuranceDuration, type: InsuranceType, births: string[], start: string): TripPrice | null {
  const price = planPrice(plan, duration, type);
  if (price === null) return null;
  const ages = births.map((b) => ageOn(b, start) ?? 0);
  const increases = ages.map((a) => ageLoading(plan, a));
  if (type === "family") return { total: price, increases: increases.map((x) => (x === null ? null : 0)), confirm: ages.some((a) => a > 65) };
  return { total: increases.reduce<number>((sum, x) => sum + Math.round((price * (100 + (x ?? 0))) / 100), 0), increases, confirm: false };
}

/** Whether these people are a family on the sheet: husband, wife and up to 3 children under 18 when cover starts. */
export function isFamily(births: string[], start: string) {
  const adults = births.filter((b) => (ageOn(b, start) ?? 0) >= 18).length;
  return adults >= 1 && adults <= FAMILY.maxAdults && births.length - adults <= FAMILY.maxChildren;
}

/** Active plans that cover the region, cheapest first for this length and type (a person up to 65 / one family). */
export function plansFor(plans: InsurancePlan[], region: InsuranceRegion, duration: InsuranceDuration, type: InsuranceType) {
  return plans
    .filter((p) => p.is_active && p.regions.includes(region))
    .flatMap((plan) => {
      const price = planPrice(plan, duration, type);
      return price === null ? [] : [{ plan, price }];
    })
    .sort((a, b) => a.price - b.price || a.plan.sort_order - b.plan.sort_order);
}

/** The cheapest price for each length among the plans that cover a region; lengths with no plan are left out. */
export function cheapestPrices(plans: InsurancePlan[], region: InsuranceRegion, type: InsuranceType) {
  return insuranceDurations.flatMap(({ code }) => {
    const best = plansFor(plans, region, code, type)[0];
    return best ? [{ duration: code as InsuranceDuration, price: best.price, currency: best.plan.currency }] : [];
  });
}

/**
 * The age loadings every active plan shares, or null when plans differ (the pages then show each plan's own).
 * Used for the one-line "over 65" note under price tables.
 */
export function sharedAgeLoadings(plans: InsurancePlan[]): AgeLoadings | null {
  const active = plans.filter((p) => p.is_active);
  if (!active.length) return null;
  const key = (l: AgeLoadings) => JSON.stringify(ageBands.map((b) => l[b.code]));
  const first = key(active[0].age_loadings);
  return active.every((p) => key(p.age_loadings) === first) ? active[0].age_loadings : null;
}

/** "Ages 66–75 pay 50% more, 76–80 pay 75% more, 81–85 pay 100% more. Over 85: not covered." */
export function ageLoadingText(l: AgeLoadings) {
  const parts = ageBands.flatMap((b) => (l[b.code] === null ? [] : [`${b.label.replace(" years", "")} ${l[b.code] ? `pay ${l[b.code]}% more` : "pay the same"}`]));
  const last = [...ageBands].reverse().find((b) => l[b.code] !== null);
  const upTo = last ? Number(last.code.split("-")[1]) : 65;
  return parts.length ? `On individual plans, travellers aged ${parts.join(", ")}. Travellers over ${upTo} can't be covered.` : `Travellers over 65 can't be covered.`;
}

/** The medical cover as a number, to sort and compare: "USD 50,000" → 50000. */
export const coverAmount = (coverage: string) => Number(coverage.replace(/[^\d]/g, "")) || 0;

/** The Schengen visa rule is EUR 30,000; the other amounts leave room for exchange rates to move. */
const SCHENGEN_MINIMUM: Record<string, number> = { EUR: 30_000, USD: 40_000, GBP: 30_000 };

/** Whether a plan is valid across the Schengen area with at least the medical cover a Schengen visa asks for. */
export function meetsSchengenMinimum(plan: Pick<InsurancePlan, "regions" | "coverage">) {
  const minimum = SCHENGEN_MINIMUM[plan.coverage.slice(0, 3).toUpperCase()];
  return plan.regions.includes("schengen") && minimum !== undefined && coverAmount(plan.coverage) >= minimum;
}

/** "PKR 3,105" */
export const money = (amount: number, currency = "PKR") => `${currency} ${amount.toLocaleString("en-PK")}`;

/* ---------------- Countries ---------------- */

/** A row of public.insurance_countries. */
export type InsuranceCountry = {
  /** ISO 3166-1 alpha-2, upper case. */
  code: string;
  name: string;
  /** The page address: /travel-insurance/<slug>. */
  slug: string;
  region: InsuranceRegion;
  is_active: boolean;
  /** false = the page is noindex and not in the sitemap (thin until it has its own intro). */
  indexable: boolean;
  /** Listed under "Popular destinations" on the hub. */
  is_popular: boolean;
  seo_title: string;
  seo_description: string;
  /** Plain text; "" = generated from the country (insurance-country-content.ts). */
  intro: string;
  /** Plain format (## heading, - item); "" = generated. */
  requirements: string;
  /** Plain format; "" = no section. */
  details: string;
  faqs: { q: string; a: string }[];
  /** "Last updated" and the sitemap date: moves only when the page's own text changes. */
  revised_at: string;
  created_at: string;
  updated_at: string;
};

/** What lists and the quote form need. */
export type CountrySummary = Pick<InsuranceCountry, "code" | "name" | "slug" | "region" | "indexable" | "is_popular">;

/** URL slug for a country's page, e.g. "Côte d’Ivoire" → "cote-divoire". */
export function countrySlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const countryPath = (c: Pick<InsuranceCountry, "slug">) => `/travel-insurance/${c.slug}`;

/** Visas that ask for another kind of insurance than ours. Shown beside the plans, before anyone pays for the wrong policy. */
const VISA_NOTES: Record<string, string> = {
  TR: "Applying for a Turkish sticker visa? The visa centre accepts only the insurance it sells itself. Choose a plan here for an e-visa trip, or for more medical cover.",
  CA: "Applying for a Super Visa? It needs a one-year policy from a Canadian insurer, or a foreign one authorised by OSFI. The plans here are for visitor visas and the first weeks in Canada.",
  AU: "Does your visa grant letter show condition 8501? Ask us to check the plan against it before you pay. Student visas need Overseas Student Health Cover (OSHC) instead.",
};
export const visaNote = (code: string): string | null => VISA_NOTES[code.toUpperCase()] ?? null;

/* ---------------- The search ---------------- */

export type InsuranceSearch = {
  country: CountrySummary;
  duration: InsuranceDuration;
  type: InsuranceType;
  /** The day cover starts, YYYY-MM-DD. */
  start: string;
};

/** Yesterday in UTC: the oldest starting date accepted, so "today" works in every time zone. */
const earliestStart = () => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

/**
 * Reads /travel-insurance/search?country=DE&duration=15D&type=individual&start=2027-02-10 (as EasyTrip's). Null when
 * the country, length or starting date is missing, unknown or past: the page then shows the search form.
 */
export function parseInsuranceSearch(params: Record<string, string | string[] | undefined>, countries: readonly CountrySummary[]): InsuranceSearch | null {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v)?.trim();
  };
  const code = one("country")?.toUpperCase();
  const country = countries.find((c) => c.code === code);
  const duration = one("duration");
  const start = one("start");
  if (!country || !isInsuranceDuration(duration) || !isIsoDate(start) || start < earliestStart()) return null;
  return { country, duration, type: one("type") === "family" ? "family" : "individual", start };
}

/** The query string of a search, for the results and booking links. */
export const searchQuery = (s: { country: { code: string }; duration: InsuranceDuration; type: InsuranceType; start: string }) =>
  new URLSearchParams({ country: s.country.code, duration: s.duration, type: s.type, start: s.start }).toString();
