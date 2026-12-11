"use client";

import { useRouter } from "next/navigation";
import { track } from "@/lib/client";
import { href } from "@/lib/i18n";

export type EnquiryKind = "flights" | "hotels" | "umrah" | "tours";

/**
 * Search -> enquiry page, the way EasyTrip goes from its search to the "Get fares for this trip" form.
 * The trip details ride in the query string; the lead is saved only when the visitor sends their contact details.
 */
export function useGoToEnquiry(locale: "en" | "ur") {
  const router = useRouter();
  return (kind: EnquiryKind, details: Record<string, string>, event: Record<string, unknown> = {}) => {
    const params = new URLSearchParams({ kind, src: location.pathname });
    for (const [k, v] of Object.entries(details)) if (v.trim()) params.append(k, v.trim());
    track(`search_${kind}`, event);
    router.push(href(locale, `/enquiry?${params}`));
  };
}
