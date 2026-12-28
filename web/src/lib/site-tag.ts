import "server-only";
import { readSetting, settingTag } from "./site-settings";
import type { Settings } from "./settings";

/*
 * The tag that records visits on public pages: Google Tag Manager or Google Analytics 4, chosen in
 * Admin → Settings → Site Analytics (row 'platform'). Kept apart from settings.ts so public pages never load the
 * module that holds the secrets.
 */

export type SiteTag = { type: "gtm" | "ga4"; id: string };

export const gtmIdPattern = /^GTM-[A-Z0-9]+$/;
export const ga4IdPattern = /^G-[A-Z0-9]+$/;

/** Cache tag of every page that loads the tracking tag: all public pages. */
export const siteTagCacheTag = settingTag("platform");

/** The tag these settings load, or null for none. The IDs go into a script, so anything that is not an ID is ignored. */
export function siteTag({ mode, gtmId, ga4Id }: Settings["analytics"]): SiteTag | null {
  if (mode === "gtm" && gtmIdPattern.test(gtmId)) return { type: "gtm", id: gtmId };
  return ga4IdPattern.test(ga4Id) ? { type: "ga4", id: ga4Id } : null;
}

/** Reads the analytics part only, so the secrets saved beside it never reach the page cache. */
export async function getSiteTag() {
  const saved = await readSetting<Settings["analytics"]>("platform", { field: "analytics" });
  return siteTag({ mode: "ga4", gtmId: "", ga4Id: process.env.NEXT_PUBLIC_GA_ID ?? "", ...saved });
}
