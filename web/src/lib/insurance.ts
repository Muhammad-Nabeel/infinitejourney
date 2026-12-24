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

/** Individual plans are priced per person. */
export const MAX_TRAVELLERS = 10;
/** The sheet's family: husband + wife + up to 3 children under 18, one price for all. */
export const FAMILY = { maxAdults: 2, maxChildren: 3 } as const;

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

/** Travellers on an individual quote: how many are up to 65, and how many in each older band. */
export type Travellers = { upTo65: number } & Record<AgeBand, number>;
/** Travellers on a family quote. */
export type FamilyMembers = { adults: number; children: number };

export const travellerCount = (t: Travellers) => t.upTo65 + ageBands.reduce((n, b) => n + t[b.code], 0);

/** One line of a quote: who, how many, the price each and the line total. */
export type QuoteLine = { label: string; count: number; each: number; total: number };
export type Quote = { lines: QuoteLine[]; total: number; listTotal: number };

/**
 * The price of a plan for these travellers, after the plan's discount, or null when the plan is not sold for this
 * length and type, or not to someone's age. Individual: the plan price for each person up to 65, plus the plan's
 * loading for each older person. Family: one price for the family.
 */
export function quotePlan(
  plan: Pick<InsurancePlan, "prices" | "discount_percent" | "age_loadings">,
  duration: InsuranceDuration,
  who: { type: "individual"; travellers: Travellers } | { type: "family"; members: FamilyMembers },
): Quote | null {
  const list = listPrice(plan, duration, who.type);
  if (list === null) return null;
  const price = applyDiscount(list, plan.discount_percent);
  if (who.type === "family") return { lines: [{ label: "Family", count: 1, each: price, total: price }], total: price, listTotal: list };

  const t = who.travellers;
  const lines: QuoteLine[] = [];
  let listTotal = 0;
  if (t.upTo65 > 0) {
    lines.push({ label: "Up to 65 years", count: t.upTo65, each: price, total: price * t.upTo65 });
    listTotal += list * t.upTo65;
  }
  for (const band of ageBands) {
    const count = t[band.code];
    if (!count) continue;
    const loading = plan.age_loadings[band.code];
    if (loading === null) return null;
    const each = Math.round((price * (100 + loading)) / 100);
    lines.push({ label: band.label, count, each, total: each * count });
    listTotal += Math.round((list * (100 + loading)) / 100) * count;
  }
  if (!lines.length) return null;
  return { lines, total: lines.reduce((n, l) => n + l.total, 0), listTotal };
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

/* ---------------- The search ---------------- */

export type InsuranceSearch = {
  country: CountrySummary;
  duration: InsuranceDuration;
  /** "Month YYYY" or "" (flexible). Shown and sent on; prices don't depend on it. */
  month: string;
} & ({ type: "individual"; travellers: Travellers } | { type: "family"; members: FamilyMembers });

const int = (v: string | undefined, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isInteger(n) ? Math.max(min, Math.min(max, n)) : fallback;
};

/**
 * Reads /travel-insurance/search?country=DE&duration=15D&type=individual&a=2&b1=1 (a = up to 65, b1–b3 = the older
 * bands) or &type=family&ad=2&ch=2. Null when the country or length is missing or unknown.
 */
export function parseInsuranceSearch(params: Record<string, string | string[] | undefined>, countries: readonly CountrySummary[]): InsuranceSearch | null {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v)?.trim();
  };
  const code = one("country")?.toUpperCase();
  const country = countries.find((c) => c.code === code);
  const duration = one("duration");
  if (!country || !isInsuranceDuration(duration)) return null;
  const month = /^[A-Za-z]{3,9} \d{4}$/.test(one("month") ?? "") ? one("month")! : "";
  if (one("type") === "family") {
    return { country, duration, month, type: "family", members: { adults: int(one("ad"), 1, FAMILY.maxAdults, 2), children: int(one("ch"), 0, FAMILY.maxChildren, 0) } };
  }
  const travellers: Travellers = { upTo65: int(one("a"), 0, MAX_TRAVELLERS, 1), "66-75": int(one("b1"), 0, MAX_TRAVELLERS, 0), "76-80": int(one("b2"), 0, MAX_TRAVELLERS, 0), "81-85": int(one("b3"), 0, MAX_TRAVELLERS, 0) };
  if (travellerCount(travellers) === 0) travellers.upTo65 = 1;
  return { country, duration, month, type: "individual", travellers };
}

/** The query string of a search, for links that change one part of it. */
export function searchQuery(s: InsuranceSearch, change: Partial<{ duration: InsuranceDuration; type: InsuranceType }> = {}) {
  const p = new URLSearchParams({ country: s.country.code, duration: change.duration ?? s.duration });
  const type = change.type ?? s.type;
  p.set("type", type);
  if (type === "family") {
    const m = s.type === "family" ? s.members : { adults: Math.min(FAMILY.maxAdults, Math.max(1, s.travellers.upTo65)), children: 0 };
    p.set("ad", String(m.adults));
    if (m.children) p.set("ch", String(m.children));
  } else {
    const t = s.type === "individual" ? s.travellers : { upTo65: s.members.adults + s.members.children, "66-75": 0, "76-80": 0, "81-85": 0 };
    p.set("a", String(t.upTo65));
    ageBands.forEach((b, i) => t[b.code] && p.set(`b${i + 1}`, String(t[b.code])));
  }
  if (s.month) p.set("month", s.month);
  return p.toString();
}

/** "2 travellers (1 aged 66–75)" or "Family: 2 adults, 2 children". */
export function whoText(s: InsuranceSearch) {
  if (s.type === "family") {
    const { adults, children } = s.members;
    return `Family: ${adults} adult${adults === 1 ? "" : "s"}${children ? `, ${children} child${children === 1 ? "" : "ren"} under 18` : ""}`;
  }
  const n = travellerCount(s.travellers);
  const older = ageBands.filter((b) => s.travellers[b.code]).map((b) => `${s.travellers[b.code]} aged ${b.label.replace(" years", "")}`);
  return `${n} traveller${n === 1 ? "" : "s"}${older.length ? ` (${older.join(", ")})` : ""}`;
}
