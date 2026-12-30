/*
 * The ad that brought the visitor. Google adds its click ID to the address of the first page (gclid, or gbraid / wbraid
 * on iPhones) and our own links carry UTM tags. They are gone from the address on the next page, so Analytics.tsx keeps
 * them in a first-party cookie and the two booking routes save them with every booking.
 */

const labels = {
  gclid: "Google click ID",
  gbraid: "Google click ID (gbraid)",
  wbraid: "Google click ID (wbraid)",
  utm_source: "UTM source",
  utm_medium: "UTM medium",
  utm_campaign: "UTM campaign",
  utm_term: "UTM term",
  utm_content: "UTM content",
} as const;

const COOKIE = "ij_ad";
const DAYS = 90; // Google Ads accepts a click ID for 90 days after the click
const MAX_ID = 512;

/** Keeps the tags in the address, if there are any. The newest tagged visit replaces the one before it as a whole. */
export function rememberAdClick() {
  const url = new URLSearchParams(location.search);
  const found = new URLSearchParams();
  for (const k of Object.keys(labels)) {
    const v = url.get(k)?.trim();
    if (!v) continue;
    // A shortened click ID is useless, so one that is too long is left out. Browsers drop a cookie over 4 KB: click IDs
    // come first in the list, and a UTM tag that no longer fits is skipped.
    if (!k.startsWith("utm_")) {
      if (v.length <= MAX_ID) found.set(k, v);
    } else {
      const tag = new URLSearchParams({ [k]: v.slice(0, 200) });
      if (`${found}&${tag}`.length < 3500) found.set(k, v.slice(0, 200));
    }
  }
  if (!found.size) return;
  found.set("at", new Date().toISOString());
  document.cookie = `${COOKIE}=${found}; path=/; max-age=${DAYS * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

/** The saved tags as booking details; empty for a visitor who came without any. The cookie is visitor input: check it. */
export function adClickDetails(request: Request): Record<string, string> {
  const raw = request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return {};
  const saved = new URLSearchParams(raw);
  const details: Record<string, string> = {};
  for (const [k, label] of Object.entries(labels)) {
    const v = saved.get(k)?.trim() ?? "";
    if (k.startsWith("utm_") ? v : v.length <= MAX_ID && /^[\w-]+$/.test(v)) details[label] = v.slice(0, MAX_ID);
  }
  const at = new Date(saved.get("at") ?? "");
  if (Object.keys(details).length && !Number.isNaN(at.getTime())) details["Ad click time"] = at.toISOString();
  return details;
}
