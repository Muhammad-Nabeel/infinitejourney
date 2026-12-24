import "server-only";
import { cache } from "react";
import { toInsurancePlan, type CountrySummary, type InsuranceCountry, type InsurancePlan } from "./insurance";

/*
 * Travel insurance data: Supabase tables insurance_plans and insurance_countries (supabase/schema.sql), edited in
 * Admin → Insurance Plans and Admin → Insurance Countries. Talks to the REST API with fetch, like blog.ts.
 *
 * Public reads go through the data cache with the tag `insuranceTag`; every admin save clears it. A failed read
 * throws InsuranceUnavailableError: the hub then hides its insurance lists (the rest of the page still shows), and a
 * country page is not reported missing (404) unless the database answered and the country is not there.
 * Without SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY there are simply no plans and no countries.
 */

const sbUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const insuranceConfigured = Boolean(sbUrl && sbKey);

/** Cache tag of every page that shows plans or countries (insurance pages, sitemap). */
export const insuranceTag = "insurance";

export class InsuranceUnavailableError extends Error {
  constructor(cause: unknown) {
    super(`Travel insurance data could not be read from Supabase: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "InsuranceUnavailableError";
  }
}

class RestError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`Supabase ${status}: ${body.slice(0, 300)}`);
  }
  get code(): string | undefined {
    try {
      return (JSON.parse(this.body) as { code?: string }).code;
    } catch {
      return undefined;
    }
  }
}

/** A slow or unreachable database must never stall a page: Netlify fails the build after 60 s per page. */
const TIMEOUT_MS = 8000;

async function rest<T>(pathAndQuery: string, init: RequestInit & { next?: { tags: string[] } } = {}): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const call = (async () => {
    const res = await fetch(`${sbUrl}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers: { apikey: sbKey!, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    if (!res.ok) throw new RestError(res.status, await res.text());
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as T;
  })();
  // A timer instead of an AbortSignal: a signal turns off Next's request memoization.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer from Supabase within ${TIMEOUT_MS / 1000} s`)), TIMEOUT_MS);
  });
  try {
    return await Promise.race([call, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const cached = { cache: "force-cache" as const, next: { tags: [insuranceTag] } };
const fresh = { cache: "no-store" as const };

async function publicRead<T>(pathAndQuery: string): Promise<T> {
  try {
    return await rest<T>(pathAndQuery, cached);
  } catch (e) {
    throw new InsuranceUnavailableError(e);
  }
}

/* ---------------- Public ---------------- */

/** Active plans, in admin order. */
export const getActivePlans = cache(async (): Promise<InsurancePlan[]> => {
  if (!insuranceConfigured) return [];
  const rows = await publicRead<Record<string, unknown>[]>("insurance_plans?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc");
  return rows.map(toInsurancePlan);
});

const summaryColumns = "code,name,slug,region,indexable,is_popular";

/** Active countries, A to Z, without their page text. */
export const getActiveCountries = cache(async (): Promise<CountrySummary[]> => {
  if (!insuranceConfigured) return [];
  return publicRead<CountrySummary[]>(`insurance_countries?is_active=eq.true&select=${summaryColumns}&order=name.asc`);
});

/** One active country with its page text, or null when there is none at this address. */
export const getCountryPage = cache(async (slug: string): Promise<InsuranceCountry | null> => {
  if (!insuranceConfigured || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const rows = await publicRead<InsuranceCountry[]>(`insurance_countries?slug=eq.${slug}&is_active=eq.true&select=*&limit=1`);
  return rows[0] ? { ...rows[0], faqs: faqList(rows[0].faqs) } : null;
});

/** Indexable country pages with their date, for the sitemap. */
export async function getIndexableCountries(): Promise<Pick<InsuranceCountry, "slug" | "revised_at">[]> {
  if (!insuranceConfigured) return [];
  return publicRead(`insurance_countries?is_active=eq.true&indexable=eq.true&select=slug,revised_at&order=name.asc`);
}

/** For sections that are extras on a page: empty lists instead of an error. */
export async function orNone<T>(read: Promise<T[]>): Promise<T[]> {
  try {
    return await read;
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    return [];
  }
}

export function faqList(v: unknown): { q: string; a: string }[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((x) => {
    const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    return typeof o.q === "string" && typeof o.a === "string" && o.q.trim() && o.a.trim() ? [{ q: o.q.trim(), a: o.a.trim() }] : [];
  });
}

/* ---------------- Admin ---------------- */

function notConfigured(): never {
  throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so this cannot be saved yet.");
}

function friendly(table: string) {
  return (e: unknown): never => {
    if (e instanceof RestError && e.code === "23505") throw new Error("Another country already uses this code or address (slug).");
    if (e instanceof RestError && e.code === "PGRST205") throw new Error(`The ${table} table does not exist yet: run supabase/schema.sql in Supabase.`);
    throw e;
  };
}

export type PlanWrite = Omit<InsurancePlan, "id" | "created_at" | "updated_at">;
export type CountryWrite = Omit<InsuranceCountry, "created_at" | "updated_at" | "revised_at">;

/** Every plan, inactive ones too, as stored right now. */
export async function listAllPlans(): Promise<InsurancePlan[]> {
  if (!insuranceConfigured) return [];
  const rows = await rest<Record<string, unknown>[]>("insurance_plans?select=*&order=sort_order.asc,created_at.asc", fresh);
  return rows.map(toInsurancePlan);
}

export async function getPlanById(id: string): Promise<InsurancePlan | null> {
  const rows = await rest<Record<string, unknown>[]>(`insurance_plans?id=eq.${encodeURIComponent(id)}&select=*&limit=1`, fresh);
  return rows[0] ? toInsurancePlan(rows[0]) : null;
}

export async function insertPlan(value: PlanWrite): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  await rest("insurance_plans", { ...fresh, method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(value) }).catch(friendly("insurance_plans"));
}

export async function updatePlan(id: string, value: Partial<PlanWrite>): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  await rest(`insurance_plans?id=eq.${encodeURIComponent(id)}`, {
    ...fresh,
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }),
  }).catch(friendly("insurance_plans"));
}

export async function deletePlan(id: string): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  await rest(`insurance_plans?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" });
}

/** Every country with its page text, inactive ones too, A to Z. */
export async function listAllCountries(): Promise<InsuranceCountry[]> {
  if (!insuranceConfigured) return [];
  const rows = await rest<InsuranceCountry[]>("insurance_countries?select=*&order=name.asc", fresh);
  return rows.map((r) => ({ ...r, faqs: faqList(r.faqs) }));
}

export async function getCountryByCode(code: string): Promise<InsuranceCountry | null> {
  const rows = await rest<InsuranceCountry[]>(`insurance_countries?code=eq.${encodeURIComponent(code)}&select=*&limit=1`, fresh);
  return rows[0] ? { ...rows[0], faqs: faqList(rows[0].faqs) } : null;
}

/** Adds or updates countries by code; updated_at is set to now, revised_at ("Last updated") only when given. */
export async function upsertCountries(values: (CountryWrite & { revised_at?: string })[]): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  if (!values.length) return;
  await rest("insurance_countries?on_conflict=code", {
    ...fresh,
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(values.map((v) => ({ ...v, updated_at: new Date().toISOString() }))),
  }).catch(friendly("insurance_countries"));
}

/** Adds only the countries whose code is not stored yet. */
export async function insertMissingCountries(values: CountryWrite[]): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  if (!values.length) return;
  await rest("insurance_countries?on_conflict=code", {
    ...fresh,
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify(values),
  }).catch(friendly("insurance_countries"));
}

export async function deleteCountry(code: string): Promise<void> {
  if (!insuranceConfigured) notConfigured();
  await rest(`insurance_countries?code=eq.${encodeURIComponent(code)}`, { ...fresh, method: "DELETE" });
}
