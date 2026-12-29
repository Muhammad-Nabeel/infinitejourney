import { slugPattern, todayPk } from "@/lib/blog-rules";
import { isImageRef } from "@/lib/image-ref";
import { seoLimits } from "@/lib/seo-copy";
import { packageLimits as L } from "@/lib/umrah-packages";

/*
 * What Umrah Packages and Tour Packages check in the same way before saving: the parts of a package page both have.
 * Used by the two actions.ts files, on the server.
 */

export const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const line = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
export const para = (v: unknown, max = 5000) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const lines = (v: unknown) => list(v).map((x) => line(x)).filter(Boolean);
export const tooLong = (what: string, n: number, max: number) => n > max && `${what} is ${n} characters; keep it to ${max} or fewer.`;
const tooMany = (what: string, n: number, max: number) => n > max && `Keep the ${what} to ${max} or fewer.`;
export const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

/** "385,000" → 385000, "" → null (not entered), anything else → NaN. */
export function whole(v: unknown): number | null {
  const s = String(v ?? "").replace(/[,\s]/g, "");
  if (!s) return null;
  return /^\d{1,8}$/.test(s) ? Number(s) : NaN;
}

/** The fields both kinds of package have, cleaned. Nights that are missing are NaN, which packageProblem refuses. */
export function readPackage(v: Record<string, unknown>) {
  return {
    name: line(v.name),
    title: line(v.title),
    summary: line(v.summary),
    images: list(v.images).map(obj).map((x) => ({ src: line(x.src), alt: line(x.alt) })).filter((x) => x.src),
    highlights: lines(v.highlights),
    nights: whole(v.nights) ?? NaN,
    hotels: list(v.hotels)
      .map(obj)
      .filter((h) => line(h.city) || line(h.level) || whole(h.nights) !== null)
      .map((h) => ({ city: line(h.city), nights: whole(h.nights) ?? NaN, level: line(h.level) })),
    includes: lines(v.includes),
    excludes: lines(v.excludes),
    itinerary: list(v.itinerary).map(obj).map((d) => ({ title: line(d.title), text: line(d.text) })).filter((d) => d.title || d.text),
    departures: [...new Set(lines(v.departures))].sort(),
    price_pkr: whole(v.price_pkr),
    checked_on: line(v.checked_on) || null,
    faqs: list(v.faqs).map(obj).map((f) => ({ q: line(f.q), a: para(f.a) })).filter((f) => f.q || f.a),
    seo_title: line(v.seo_title),
    seo_description: line(v.seo_description),
  };
}
type PackageFields = ReturnType<typeof readPackage>;

const nightsOk = (n: number) => n >= 1 && n <= 90;
const { descriptionMin: min, descriptionMax: max } = seoLimits;
const badDescription = (d: string) => d.length < min || d.length > max;

/** The first thing wrong with the name or the address. */
export const nameProblem = (name: string, slug: string, what: "package" | "tour", example: { name: string; slug: string }) =>
  (!name && `Enter the ${what} name, e.g. ${example.name}.`) ||
  tooLong(`The ${what} name`, name.length, L.name) ||
  (!slugPattern.test(slug) && `The address may only use lowercase letters, numbers and single hyphens, e.g. ${example.slug}.`) ||
  null;

/** The first thing wrong with the shared fields, or null. */
export function packageProblem(f: PackageFields, what: "package" | "tour"): string | null {
  const hotelNights = f.hotels.reduce((n, h) => n + h.nights, 0);
  return (
    tooLong("The page title", f.title.length, L.title) ||
    tooLong("The summary", f.summary.length, L.summary) ||
    (!nightsOk(f.nights) && "Enter the number of nights, from 1 to 90.") ||
    tooMany("photos", f.images.length, L.images) ||
    f.images.map((x, i) => (!isImageRef(x.src) && `Photo ${i + 1}: choose one from the library, or enter a path like /images/umrah.jpg or a full https:// link.`) || tooLong(`The description of photo ${i + 1}`, x.alt.length, L.imageAlt)).find(Boolean) ||
    tooMany("highlights", f.highlights.length, L.highlights) ||
    tooMany("hotels", f.hotels.length, L.hotels) ||
    f.hotels
      .map(
        (h, i) =>
          (!h.city && `Hotel ${i + 1} needs a city.`) ||
          (!nightsOk(h.nights) && `Hotel ${i + 1} (${h.city}): enter the number of nights.`) ||
          tooLong(`The city of hotel ${i + 1}`, h.city.length, L.city) ||
          tooLong(`The description of hotel ${i + 1}`, h.level.length, L.level) ||
          (f.hotels.findIndex((x) => x.city.toLowerCase() === h.city.toLowerCase()) !== i && `${h.city} is listed twice. Put its nights in one row.`),
      )
      .find(Boolean) ||
    (hotelNights > f.nights && `The hotel nights add up to ${hotelNights}, more than the ${what}'s ${f.nights} nights.`) ||
    ([["included items", f.includes], ["not included items", f.excludes]] as const).map(([name, xs]) => tooMany(name, xs.length, L.items) || (new Set(xs).size < xs.length && `The same line is listed twice in the ${name}.`)).find(Boolean) ||
    [...f.highlights, ...f.includes, ...f.excludes].map((x) => tooLong(`"${x.slice(0, 40)}…"`, x.length, L.item)).find(Boolean) ||
    tooMany("days in the plan", f.itinerary.length, L.days) ||
    f.itinerary.map((d, i) => ((!d.title || !d.text) && `Step ${i + 1} of the day-by-day plan needs both a title and a text.`) || tooLong(`The title of step ${i + 1}`, d.title.length, L.dayTitle) || tooLong(`The text of step ${i + 1}`, d.text.length, L.dayText)).find(Boolean) ||
    tooMany("departure dates", f.departures.length, L.departures) ||
    (f.departures.some((d) => !isDate(d)) && "Choose the departure dates with the date picker.") ||
    ((Number.isNaN(f.price_pkr) || f.price_pkr === 0) && "Enter the price as a whole amount in PKR, e.g. 385000. Leave it empty for \"Price on request\".") ||
    (f.checked_on && !isDate(f.checked_on) && "Choose the date checked with the date picker.") ||
    (f.checked_on && f.checked_on > todayPk() && "The date checked can't be in the future.") ||
    (f.price_pkr && !f.checked_on && "Enter the date the price was checked: it is shown next to it.") ||
    tooMany("FAQs", f.faqs.length, L.faqs) ||
    f.faqs.map((x, i) => ((!x.q || !x.a) && `FAQ ${i + 1} needs both a question and an answer.`) || tooLong(`Question ${i + 1}`, x.q.length, L.question) || tooLong(`Answer ${i + 1}`, x.a.length, L.answer)).find(Boolean) ||
    tooLong("The SEO title", f.seo_title.length, seoLimits.title) ||
    (f.seo_description && badDescription(f.seo_description) && `The SEO description is ${f.seo_description.length} characters; keep it between ${min} and ${max}.`) ||
    null
  );
}

/** Whether Google would get a good title and description, or null. */
export const metaProblem = (meta: { title: string; description: string }) =>
  (meta.title.length > seoLimits.title && `The page title is over ${seoLimits.title} characters, too long for Google. Write an SEO title.`) ||
  (badDescription(meta.description) && `The description for Google would be ${meta.description.length} characters, not ${min}–${max}. Write a longer summary or an SEO description.`) ||
  null;

/** What visitors read of the shared fields, for the "Last updated" date. Lists of values: Postgres returns object keys in its own order. */
export const packageText = (p: PackageFields) => [
  p.name,
  p.summary,
  p.nights,
  p.hotels.map((h) => [h.city, h.nights, h.level]),
  p.includes,
  p.excludes,
  p.itinerary.map((d) => [d.title, d.text]),
  p.departures.filter((d) => d >= todayPk()),
  p.price_pkr,
  p.faqs.map((f) => [f.q, f.a]),
  p.seo_title,
  p.seo_description,
];
