import { routes } from "@/data/routes";
import { cities, cityBySlug } from "@/data/places";
import { routeName, routePath } from "./route-helpers";
import type { PostSummary } from "./blog";
import { tourPath, type TourRow } from "./tours";
import { umrahVisaSlug, type Visa } from "./visas";

/*
 * Internal links under a blog post, as on EasyTrip (travel-app/src/lib/blog-service-links.ts and the related
 * posts in src/app/blog/[slug]/page.tsx): the service pages for the places a post is about ("Plan this trip"),
 * and other posts on the same topic. Built from pages that exist, so a link never points at a missing page.
 */

export type ServiceLink = { href: string; label: string };

type VisaLink = Pick<Visa, "slug" | "country" | "label">;
type TourLink = Pick<TourRow, "slug" | "name" | "kind" | "visa_slug">;
type PostTopic = Pick<PostSummary, "title" | "excerpt" | "category" | "tags">;

/** Other words that mean a country in a post's title, summary or tags (its cities are added from places.ts). */
const countryWords: Record<string, string[]> = {
  "United Arab Emirates": ["uae", "dubai", "abu dhabi", "sharjah"],
  "Saudi Arabia": ["saudi", "ksa", "makkah", "mecca", "madinah", "medina", "umrah"],
  "United Kingdom": ["uk", "britain", "england"],
  "Schengen area": ["schengen", "europe", "france", "germany", "italy", "spain"],
  Turkey: ["türkiye", "turkiye"],
};

const normalize = (s: string) => s.trim().toLowerCase();

/** Whole-word match, so "uk" does not match "ukraine". */
function mentions(text: string, term: string) {
  const t = normalize(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return t.length >= 2 && new RegExp(`(^|[^\\p{L}])${t}([^\\p{L}]|$)`, "u").test(text);
}

function countriesIn(text: string, visas: VisaLink[]) {
  const found = new Set<string>();
  const all = new Set([...visas.map((v) => v.country), ...cities.map((c) => c.country)]);
  for (const country of all) {
    if (country === "Pakistan") continue; // domestic trips are matched by tour name
    const words = [country, ...(countryWords[country] ?? []), ...cities.filter((c) => c.country === country).map((c) => c.name)];
    if (words.some((w) => mentions(text, w))) found.add(country);
  }
  return found;
}

/** Up to `limit` service pages for the places the post is about: one of each kind before a second of any. */
export function serviceLinksForPost(post: PostTopic, visas: VisaLink[], tours: TourLink[], limit = 4): ServiceLink[] {
  const text = normalize([post.title, post.excerpt, ...post.tags].join(" "));
  const countries = countriesIn(text, visas);
  const visaCountry = (slug: string) => visas.find((v) => v.slug === slug)?.country;

  const umrah = post.category === "umrah" || mentions(text, "umrah");
  // Saudi Arabia has two visa pages: a post about Umrah links to the Umrah visa, any other to the visit visa.
  const otherSaudiVisa = umrah && visas.some((v) => v.slug === umrahVisaSlug) ? "saudi-visit-visa" : umrahVisaSlug;

  const groups: ServiceLink[][] = [
    umrah ? [{ href: "/umrah-packages", label: "Umrah packages" }] : [],
    visas.filter((v) => countries.has(v.country) && v.slug !== otherSaudiVisa).map((v) => ({ href: `/visa/${v.slug}`, label: v.label })),
    tours
      .filter((t) => mentions(text, t.name) || countries.has(visaCountry(t.visa_slug) ?? ""))
      .map((t) => ({ href: tourPath(t), label: `${t.name} tour package` })),
    // Only route pages that are indexed (they have a written intro); Lahore first, where most customers fly from.
    // An Umrah post gets the airports of Makkah and Madinah, not Riyadh.
    routes
      .filter((r) => r.intro?.length && countries.has(cityBySlug(r.to)?.country ?? "") && !(umrah && r.to === "riyadh"))
      .sort((a, b) => Number(b.from === "lahore") - Number(a.from === "lahore"))
      .map((r) => ({ href: routePath(r), label: `Flights ${routeName(r)}` })),
  ];

  const links: ServiceLink[] = [];
  for (let round = 0; links.length < limit && groups.some((g) => g.length > round); round++) {
    for (const g of groups) {
      const link = g[round];
      if (link && links.length < limit && !links.some((l) => l.href === link.href)) links.push(link);
    }
  }
  return links;
}

/** Same-category posts first, then shared tags, then the most recent (the list is newest first). */
export function relatedPosts<T extends PostSummary>(post: Pick<PostSummary, "slug" | "category" | "tags">, all: T[], limit = 3): T[] {
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p, i) => ({ p, i, score: (p.category === post.category ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}
