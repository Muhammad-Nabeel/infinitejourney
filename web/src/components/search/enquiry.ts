"use client";

import { useRouter } from "next/navigation";
import { track } from "@/lib/client";
import { enquiryPath, type EnquiryKind } from "@/lib/enquiry";
import { href } from "@/lib/i18n";

/**
 * Search -> enquiry page, the way EasyTrip goes from its search to the "Get fares for this trip" form.
 * The trip details ride in the query string; the lead is saved only when the visitor sends their contact details.
 */
export function useGoToEnquiry(locale: "en" | "ur") {
  const router = useRouter();
  return (kind: EnquiryKind, details: Record<string, string>, event: Record<string, unknown> = {}) => {
    track(`search_${kind}`, event);
    router.push(href(locale, enquiryPath(kind, location.pathname, details)));
  };
}
