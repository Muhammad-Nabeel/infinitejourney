import "server-only";
import { site } from "./site";
import { readSetting, settingTag, siteSettingsConfigured, writeSetting } from "./site-settings";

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
export const businessTag = settingTag("business");
export const businessStoreConfigured = siteSettingsConfigured;

/** A saved group replaces its default group as a whole (e.g. all four stats together). */
export async function getBusiness({ fresh = false } = {}): Promise<Business> {
  return { ...defaultBusiness, ...((await readSetting<Business>("business", { fresh })) ?? {}) };
}

export const saveBusiness = (value: Business) => writeSetting("business", value);
