import { Star } from "lucide-react";
import { site } from "@/lib/site";
import { getReviews } from "@/lib/catalog-views";
import { orNone } from "@/lib/insurance-data";

type GoogleReview = { author: string; rating: number; text: string; when: string };
export type GoogleData = { rating: number; count: number; url: string; reviews: GoogleReview[] } | null;

/**
 * Live Google Business Profile rating + latest reviews via the Places API.
 * Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID. Cached for 24 hours.
 * Without them, nothing fake is shown.
 */
export async function getGoogleReviews(): Promise<GoogleData> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${id}`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews" },
      next: { revalidate: 86400 },
      // Every page's layout waits on this; a hung request would stall the build (60 s limit per page).
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const d = await res.json();
    return {
      rating: d.rating,
      count: d.userRatingCount,
      url: d.googleMapsUri,
      reviews: (d.reviews ?? []).slice(0, 6).map((r: { authorAttribution?: { displayName?: string }; rating: number; text?: { text?: string }; relativePublishTimeDescription?: string }) => ({
        author: r.authorAttribution?.displayName ?? "Google user",
        rating: r.rating,
        text: r.text?.text ?? "",
        when: r.relativePublishTimeDescription ?? "",
      })),
    };
  } catch {
    return null;
  }
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`size-4 ${i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} aria-hidden />
      ))}
    </span>
  );
}

/** Whether the reviews section on /about-us has anything to show; the footer links to it only then. */
export const hasReviews = async () => Boolean((await getGoogleReviews()) || site.googleReviewsUrl || (await orNone(getReviews())).length);
