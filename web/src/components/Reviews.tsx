import { Star } from "lucide-react";
import { site } from "@/lib/site";
import { testimonials } from "@/data/testimonials";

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

export async function Reviews({ title }: { title: string }) {
  const g = await getGoogleReviews();
  const reviewsUrl = g?.url || site.googleReviewsUrl;
  if (!g && !testimonials.length && !reviewsUrl) return null;

  return (
    <section className="section bg-sand" id="reviews">
      <div className="container-page">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="h2">{title}</h2>
            {g ? (
              <p className="mt-2 flex items-center gap-2 text-slate-700">
                <strong className="text-2xl">{g.rating.toFixed(1)}</strong> <Stars value={g.rating} /> <span>· {g.count} Google reviews</span>
              </p>
            ) : null}
          </div>
          {reviewsUrl ? <a href={reviewsUrl} target="_blank" rel="noopener" className="btn-outline">Read all reviews on Google</a> : null}
        </div>

        {testimonials.length ? (
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((v) => (
              <figure key={v.youtubeId} className="card overflow-hidden">
                <div className="aspect-video">
                  <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`} title={v.title} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
                </div>
                <figcaption className="p-4 text-sm font-medium">{v.title}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}

        {g?.reviews.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {g.reviews.map((r, i) => (
              <figure key={i} className="card p-5">
                <Stars value={r.rating} />
                <blockquote className="mt-3 line-clamp-6 text-slate-700">{r.text}</blockquote>
                <figcaption className="mt-3 text-sm text-slate-500">{r.author} · {r.when} · Google</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
