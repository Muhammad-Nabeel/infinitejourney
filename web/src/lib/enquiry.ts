/*
 * The enquiry form (/enquiry). Every request on the site is sent here first, so it is saved in Admin → Bookings with the
 * customer's name and phone; an adviser then follows up on WhatsApp. No "server-only": pages and client components
 * both link to it.
 */

export const enquiryKinds = ["flights", "hotels", "umrah", "hajj", "tours", "insurance", "transport", "deals", "careers", "question"] as const;
export type EnquiryKind = (typeof enquiryKinds)[number];

/**
 * Path of the enquiry form with the details filled in; empty details are left out. `src` is the page the visitor is
 * on, with its /ur prefix: the form links back to it and the lead is credited to it. Wrap the result in href().
 */
export function enquiryPath(kind: EnquiryKind, src: string, details: Record<string, string | number | undefined>) {
  const params = new URLSearchParams({ kind, src });
  for (const [k, v] of Object.entries(details)) if (`${v ?? ""}`.trim()) params.append(k, `${v}`.trim());
  return `/enquiry?${params}`;
}

/** The page a request came from, when it is a path on this site (with its query, for a results page); else the fallback. */
export const localPath = (src: string, fallback: string) => (/^\/(?!\/)[\w\-/]*(\?[\w\-.~%&=+]*)?$/.test(src) ? src : fallback);
