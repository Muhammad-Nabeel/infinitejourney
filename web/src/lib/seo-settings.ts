import "server-only";
import { readSetting, settingTag, writeSetting } from "./site-settings";
import type { SeoKey } from "./seo-copy";

/*
 * Admin → SEO (Supabase site_settings row 'seo'): title and description per main page,
 * the default share image, and organisation details for the TravelAgency schema.
 * Empty values fall back to the defaults in seo-copy.ts and the code.
 */

export type SeoSettings = {
  pages: Partial<Record<SeoKey, { title: string; description: string }>>;
  /** Image for link previews (Facebook, WhatsApp, X) on pages without their own photo. 1200 × 630. */
  shareImage: string;
  organization: { legalName: string; latitude: string; longitude: string };
};

export const defaultSeo: SeoSettings = {
  pages: {},
  shareImage: "/images/logo-og.jpg",
  organization: { legalName: "", latitude: "", longitude: "" },
};

export const seoTag = settingTag("seo");

export async function getSeo({ fresh = false } = {}): Promise<SeoSettings> {
  const saved = (await readSetting<SeoSettings>("seo", { fresh })) ?? {};
  return {
    pages: saved.pages ?? {},
    shareImage: saved.shareImage || defaultSeo.shareImage,
    organization: { ...defaultSeo.organization, ...(saved.organization ?? {}) },
  };
}

export const saveSeo = (value: SeoSettings) => writeSetting("seo", value);
