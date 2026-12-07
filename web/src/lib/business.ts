import "server-only";
import { site } from "./site";

/*
 * Business details edited at /admin/settings?area=business: trust stats, licences,
 * company bank account and currency rates. Stored in Supabase, table site_settings, row key 'business'
 * (see supabase/schema.sql). Until that row exists, or when Supabase is not configured,
 * the defaults in site.ts are used, so the site never shows less than before.
 */

export type RateCurrency = "GBP" | "AED" | "SAR";

export type Business = {
  stats: { yearsInBusiness: number | null; travellersServed: number | null; toursPlanned: number | null; visaSuccessPercent: number | null };
  licences: { name: string; number: string }[];
  bankAccount: null | { bank: string; title: string; account: string; iban: string };
  /** PKR per 1 unit; `updated` is YYYY-MM-DD. */
  currency: { updated: string; rates: Record<RateCurrency, number | null> };
};

export const defaultBusiness: Business = {
  stats: { ...site.stats },
  licences: [...site.licences],
  bankAccount: site.bankAccount,
  currency: { updated: site.currency.updated, rates: { ...site.currency.rates } },
};

/** Cache tag for every page that shows business details; cleared when admin saves. */
export const businessTag = "site-settings-business";

const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const businessStoreConfigured = Boolean(sbUrl && sbKey);
const headers = { apikey: sbKey ?? "", Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" };

/** A saved group replaces its default group as a whole (e.g. all four stats together). */
function withDefaults(saved: Partial<Business> | null): Business {
  return { ...defaultBusiness, ...(saved ?? {}) };
}

/**
 * Public pages read through the data cache (tagged), so they stay static until admin saves.
 * The admin form passes fresh: true to show what is stored right now.
 * If the database cannot be reached, the defaults are used rather than failing the page.
 */
export async function getBusiness({ fresh = false } = {}): Promise<Business> {
  if (!businessStoreConfigured) return defaultBusiness;
  try {
    const res = await fetch(`${sbUrl}/rest/v1/site_settings?key=eq.business&select=value`, {
      headers,
      ...(fresh ? { cache: "no-store" as const } : { cache: "force-cache" as const, next: { tags: [businessTag] } }),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    const rows = (await res.json()) as { value: Partial<Business> }[];
    return withDefaults(rows[0]?.value ?? null);
  } catch (e) {
    console.error("Business settings: using defaults.", e);
    return defaultBusiness;
  }
}

export async function saveBusiness(value: Business) {
  if (!businessStoreConfigured) throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so business details cannot be saved yet.");
  const res = await fetch(`${sbUrl}/rest/v1/site_settings?on_conflict=key`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ key: "business", value, updated_at: new Date().toISOString() }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
}
