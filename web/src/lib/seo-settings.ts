import "server-only";
import { readSetting, settingTag, writeSetting } from "./site-settings";
import type { SeoKey } from "./seo-copy";

/*
 * Admin → SEO (Supabase site_settings row 'seo'), laid out like EasyTrip's seo_settings:
 * title and description per main page, the business profile for the TravelAgency schema,
 * and the default share image. Empty values fall back to the defaults in seo-copy.ts and,
 * for the business profile, to Admin → Settings → Contact Details.
 */

export type Organization = {
  /** As registered, if different from the brand name. */
  legalName: string;
  /** Logo for Google (path or https link). Empty = /images/logo-og.jpg. */
  logoUrl: string;
  /** Empty = the phone in Contact Details. */
  telephone: string;
  /** Empty = the email in Contact Details. */
  email: string;
  /** Profiles besides the Facebook, Instagram and LinkedIn in Contact Details (Google Business Profile, YouTube…). https only. */
  sameAs: string[];
  /** Head office, as on the Google Business Profile. Each empty part = the Contact Details value. */
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  /** ISO 3166-1 alpha-2, e.g. "PK". */
  addressCountry: string;
  /** Decimal degrees as text, e.g. "31.4794". */
  latitude: string;
  longitude: string;
  /** Schema.org rules, e.g. "Mo-Sa 10:00-19:00". Empty = the hours in Contact Details. */
  openingHours: string[];
  priceRange: string;
  /** Google Maps link for the office (https). */
  mapUrl: string;
};

export type SeoSettings = {
  pages: Partial<Record<SeoKey, { title: string; description: string }>>;
  /** Image for link previews (Facebook, WhatsApp, X) on pages without their own photo. 1200 × 630. */
  shareImage: string;
  organization: Organization;
};

export const emptyOrganization: Organization = {
  legalName: "",
  logoUrl: "",
  telephone: "",
  email: "",
  sameAs: [],
  streetAddress: "",
  addressLocality: "",
  addressRegion: "",
  postalCode: "",
  addressCountry: "",
  latitude: "",
  longitude: "",
  openingHours: [],
  priceRange: "",
  mapUrl: "",
};

export const defaultSeo: SeoSettings = {
  pages: {},
  shareImage: "/images/logo-og.jpg",
  organization: emptyOrganization,
};

export const seoTag = settingTag("seo");

const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export async function getSeo({ fresh = false } = {}): Promise<SeoSettings> {
  const saved: Partial<SeoSettings> = (await readSetting<SeoSettings>("seo", { fresh })) ?? {};
  const org: Partial<Organization> = saved.organization ?? {};
  return {
    pages: saved.pages ?? {},
    shareImage: saved.shareImage || defaultSeo.shareImage,
    organization: { ...emptyOrganization, ...org, sameAs: list(org.sameAs), openingHours: list(org.openingHours) },
  };
}

export const saveSeo = (value: SeoSettings) => writeSetting("seo", value);
