"use server";

import { revalidatePath, updateTag } from "next/cache";
import { umrahPageBySlug } from "@/data/umrah";
import { requireAdmin } from "@/lib/admin-session";
import { slugPattern, todayPk } from "@/lib/blog-rules";
import { isImageRef } from "@/lib/image-ref";
import { packageMeta } from "@/lib/packages";
import { seoLimits } from "@/lib/seo-copy";
import { isSharing, packageLimits as L, packagePath, priceBasis, standardHighlights, standardTitle, starBadge, type UmrahPackageRow } from "@/lib/umrah-packages";
import { deletePackage, getPackageById, insertPackage, listAllPackages, umrahPackagesTag, updatePackage, type UmrahPackageWrite } from "@/lib/umrah-packages-data";

/*
 * Admin → Umrah Packages. The rules of Visa Settings, for packages:
 *   - A hidden package can be saved half-written; showing it needs everything its page needs.
 *   - The address (slug) is locked once the package has been live: changing it would break links and its ranking.
 *   - revised_on ("Last updated", sitemap date) is set when a new package is first shown, then moves only when what
 *     visitors read changes: not for a photo, the order or a departure date that has passed.
 *   - The Hajj package is the page /hajj-packages, so it can be edited but not hidden, deleted or added a second time.
 */

export type PackagesResult = { ok: true; message: string; packages: UmrahPackageRow[] } | { ok: false; error: string };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const line = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const para = (v: unknown, max = 5000) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const lines = (v: unknown) => list(v).map((x) => line(x)).filter(Boolean);
const tooLong = (what: string, n: number, max: number) => n > max && `${what} is ${n} characters; keep it to ${max} or fewer.`;
const tooMany = (what: string, n: number, max: number) => n > max && `Keep the ${what} to ${max} or fewer.`;
const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

/** "385,000" → 385000, "" → null (not entered), anything else → NaN. */
function whole(v: unknown): number | null {
  const s = String(v ?? "").replace(/[,\s]/g, "");
  if (!s) return null;
  return /^\d{1,8}$/.test(s) ? Number(s) : NaN;
}

/** What visitors read on the page, for the "Last updated" date. Lists of values: Postgres returns object keys in its own order. */
function pageText(p: UmrahPackageWrite) {
  const today = todayPk();
  return JSON.stringify([
    p.name,
    p.title || standardTitle(p),
    p.badge || starBadge(p.stars),
    p.stars,
    p.distance,
    p.summary,
    p.highlights.length ? p.highlights : standardHighlights(p),
    p.nights,
    p.hotels.map((h) => [h.city, h.nights, h.level]),
    p.includes,
    p.excludes,
    p.itinerary.map((d) => [d.title, d.text]),
    p.departures.filter((d) => d >= today),
    p.price_pkr,
    priceBasis(p.sharing),
    p.faqs.map((f) => [f.q, f.a]),
    p.seo_title,
    p.seo_description,
  ]);
}

function check(v: Record<string, unknown>, existing: UmrahPackageRow | null): { value: UmrahPackageWrite } | { error: string } {
  const kind = existing?.kind ?? "umrah";
  const hajj = kind === "hajj";
  const slug = hajj ? existing!.slug : line(v.slug).toLowerCase();
  const name = line(v.name);
  const title = line(v.title);
  const badge = line(v.badge);
  const stars = whole(v.stars);
  const distance = line(v.distance);
  const summary = line(v.summary);
  const images = list(v.images).map(obj).map((x) => ({ src: line(x.src), alt: line(x.alt) })).filter((x) => x.src);
  const highlights = lines(v.highlights);
  const nights = whole(v.nights);
  const hotels = list(v.hotels)
    .map(obj)
    .map((h) => ({ city: line(h.city), nights: whole(h.nights), level: line(h.level) }))
    .filter((h) => h.city || h.nights !== null || h.level);
  const includes = lines(v.includes);
  const excludes = lines(v.excludes);
  const itinerary = list(v.itinerary).map(obj).map((d) => ({ title: line(d.title), text: line(d.text) })).filter((d) => d.title || d.text);
  const departures = [...new Set(lines(v.departures))].sort();
  const price_pkr = whole(v.price_pkr);
  const checked_on = line(v.checked_on) || null;
  const faqs = list(v.faqs).map(obj).map((f) => ({ q: line(f.q), a: para(f.a) })).filter((f) => f.q || f.a);
  const is_active = hajj || v.is_active === true;
  // The Hajj page's title and description for Google are in Admin → SEO.
  const seo_title = hajj ? "" : line(v.seo_title);
  const seo_description = hajj ? "" : line(v.seo_description);
  const locked = existing?.was_live ?? false;
  const { descriptionMin: min, descriptionMax: max } = seoLimits;
  const badDescription = (d: string) => d.length < min || d.length > max;

  const problem =
    (!name && "Enter the package name, e.g. Standard Umrah.") ||
    tooLong("The package name", name.length, L.name) ||
    (!slugPattern.test(slug) && "The address may only use lowercase letters, numbers and single hyphens, e.g. standard-umrah-package.") ||
    (locked && slug !== existing!.slug && `This package has been live at /umrah-packages/${existing!.slug}, so its address can't change: links to it and its ranking would break.`) ||
    (!hajj && umrahPageBySlug(slug) && `/umrah-packages/${slug} is already the page "${umrahPageBySlug(slug)!.title}". Choose another address.`) ||
    (slug === "hajj-package" && "/umrah-packages/hajj-package forwards to the Hajj page. Choose another address.") ||
    tooLong("The page title", title.length, L.title) ||
    tooLong("The label on the photo", badge.length, L.badge) ||
    (stars !== null && !(stars >= 1 && stars <= 5) && "The hotel star level is a number from 1 to 5.") ||
    tooLong("The distance", distance.length, L.distance) ||
    tooLong("The summary", summary.length, L.summary) ||
    ((nights === null || !(nights >= 1 && nights <= 90)) && "Enter the number of nights, from 1 to 90.") ||
    tooMany("photos", images.length, L.images) ||
    images.map((x, i) => (!isImageRef(x.src) && `Photo ${i + 1}: choose one from the library, or enter a path like /images/umrah.jpg or a full https:// link.`) || tooLong(`The description of photo ${i + 1}`, x.alt.length, L.imageAlt)).find(Boolean) ||
    tooMany("highlights", highlights.length, L.highlights) ||
    tooMany("hotels", hotels.length, L.hotels) ||
    hotels
      .map(
        (h, i) =>
          (!h.city && `Hotel ${i + 1} needs a city.`) ||
          (!(h.nights !== null && h.nights >= 1 && h.nights <= 90) && `Hotel ${i + 1} (${h.city}): enter the number of nights.`) ||
          tooLong(`The city of hotel ${i + 1}`, h.city.length, L.city) ||
          tooLong(`The description of hotel ${i + 1}`, h.level.length, L.level) ||
          (hotels.findIndex((x) => x.city.toLowerCase() === h.city.toLowerCase()) !== i && `${h.city} is listed twice. Put its nights in one row.`),
      )
      .find(Boolean) ||
    (hotels.reduce((n, h) => n + h.nights!, 0) > nights! && `The hotel nights add up to ${hotels.reduce((n, h) => n + h.nights!, 0)}, more than the package's ${nights} nights.`) ||
    ([["included items", includes], ["not included items", excludes]] as const).map(([what, xs]) => tooMany(what, xs.length, L.items) || (new Set(xs).size < xs.length && `The same line is listed twice in the ${what}.`)).find(Boolean) ||
    [...highlights, ...includes, ...excludes].map((x) => tooLong(`"${x.slice(0, 40)}…"`, x.length, L.item)).find(Boolean) ||
    tooMany("days in the plan", itinerary.length, L.days) ||
    itinerary.map((d, i) => ((!d.title || !d.text) && `Step ${i + 1} of the day-by-day plan needs both a title and a text.`) || tooLong(`The title of step ${i + 1}`, d.title.length, L.dayTitle) || tooLong(`The text of step ${i + 1}`, d.text.length, L.dayText)).find(Boolean) ||
    tooMany("departure dates", departures.length, L.departures) ||
    (departures.some((d) => !isDate(d)) && "Choose the departure dates with the date picker.") ||
    ((Number.isNaN(price_pkr) || price_pkr === 0) && "Enter the price as a whole amount in PKR, e.g. 385000. Leave it empty for \"Price on request\".") ||
    (!isSharing(v.sharing) && "Choose the room sharing the price is for.") ||
    (checked_on && !isDate(checked_on) && "Choose the date checked with the date picker.") ||
    (checked_on && checked_on > todayPk() && "The date checked can't be in the future.") ||
    (price_pkr && !checked_on && "Enter the date the price was checked: it is shown next to it.") ||
    tooMany("FAQs", faqs.length, L.faqs) ||
    faqs.map((f, i) => ((!f.q || !f.a) && `FAQ ${i + 1} needs both a question and an answer.`) || tooLong(`Question ${i + 1}`, f.q.length, L.question) || tooLong(`Answer ${i + 1}`, f.a.length, L.answer)).find(Boolean) ||
    tooLong("The SEO title", seo_title.length, seoLimits.title) ||
    (seo_description && badDescription(seo_description) && `The SEO description is ${seo_description.length} characters; keep it between ${min} and ${max}.`) ||
    null;
  if (problem) return { error: problem };

  const value: UmrahPackageWrite = {
    kind,
    slug,
    name,
    title,
    badge,
    stars,
    distance,
    summary,
    images,
    highlights,
    nights: nights!,
    hotels: hotels as UmrahPackageWrite["hotels"],
    includes,
    excludes,
    itinerary,
    departures,
    price_pkr,
    sharing: v.sharing as UmrahPackageWrite["sharing"],
    checked_on,
    faqs,
    is_active,
    was_live: locked || is_active,
    sort_order: existing?.sort_order ?? 0,
    seo_title,
    seo_description,
    revised_on: existing?.revised_on ?? null,
  };

  // Showing a package: everything its page, its card and Google need.
  if (is_active) {
    const meta = packageMeta(value as UmrahPackageRow);
    const missing =
      (!summary && "Write the summary: it is the text under the title and on the package's card.") ||
      (!hotels.length && "Add the hotels.") ||
      (!includes.length && "List what is included.") ||
      (!hajj && meta.title.length > seoLimits.title && `The page title is over ${seoLimits.title} characters, too long for Google. Write an SEO title.`) ||
      (!hajj && badDescription(meta.description) && `The description for Google would be ${meta.description.length} characters, not ${min}–${max}. Write a longer summary or an SEO description.`) ||
      null;
    if (missing) return { error: `Not ${hajj ? "saved" : "shown yet"}: ${missing[0].toLowerCase()}${missing.slice(1)}` };
  }

  const firstShown = is_active && !locked;
  if (firstShown || (locked && pageText(existing!) !== pageText(value))) value.revised_on = todayPk();
  return { value };
}

/** Every page that shows or links to a package reads them with umrahPackagesTag. */
async function done(message: string): Promise<PackagesResult> {
  updateTag(umrahPackagesTag);
  revalidatePath("/", "layout");
  return { ok: true, message, packages: await listAllPackages() };
}

const fail = (e: unknown): PackagesResult => ({ ok: false, error: (e as Error).message });
const gone: PackagesResult = { ok: false, error: "This package no longer exists; it may have been deleted in another tab. Reload the page." };
const keepHajj: PackagesResult = { ok: false, error: "The Hajj package is the page /hajj-packages, so it can't be hidden or deleted." };

/** Creates (no id) or updates a package from the editor. */
export async function savePackage(input: unknown): Promise<PackagesResult> {
  await requireAdmin();
  const v = obj(input);
  const id = typeof v.id === "string" && v.id ? v.id : null;
  try {
    const existing = id ? await getPackageById(id) : null;
    if (id && !existing) return gone;
    const checked = check(v, existing);
    if ("error" in checked) return { ok: false, error: checked.error };
    const value = checked.value;
    if (existing) await updatePackage(existing.id, value);
    else await insertPackage({ ...value, sort_order: (await listAllPackages()).reduce((n, x) => (x.kind === "umrah" ? Math.max(n, x.sort_order) : n), 0) + 1 });
    return await done(value.is_active ? `Saved ${value.name}: live at ${packagePath(value)}.` : `Saved ${value.name}. It is hidden from the website until you tick Shown.`);
  } catch (e) {
    return fail(e);
  }
}

/** Show or hide from the list, with the same checks as the editor. */
export async function setPackageActive(id: string, active: boolean): Promise<PackagesResult> {
  await requireAdmin();
  try {
    const existing = await getPackageById(id);
    if (!existing) return gone;
    if (existing.kind === "hajj") return keepHajj;
    const checked = check({ ...existing, is_active: active }, existing);
    if ("error" in checked) return { ok: false, error: `${existing.name}: ${checked.error}` };
    const { was_live, revised_on } = checked.value;
    await updatePackage(id, { is_active: active, was_live, revised_on });
    return await done(active ? `${existing.name} is shown on the website.` : `${existing.name} is hidden: its page and the links to it are gone.`);
  } catch (e) {
    return fail(e);
  }
}

/** Moves an Umrah package one place up or down. They are renumbered 1, 2, 3… so the order is always clean. */
export async function movePackage(id: string, direction: -1 | 1): Promise<PackagesResult> {
  await requireAdmin();
  try {
    const all = await listAllPackages();
    const umrah = all.filter((x) => x.kind === "umrah");
    const i = umrah.findIndex((x) => x.id === id);
    const j = i + direction;
    if (i < 0) return gone;
    if (j < 0 || j >= umrah.length) return { ok: true, message: "", packages: all };
    [umrah[i], umrah[j]] = [umrah[j], umrah[i]];
    await Promise.all(umrah.map((x, n) => (x.sort_order === n + 1 ? null : updatePackage(x.id, { sort_order: n + 1 }))));
    return await done("Order saved.");
  } catch (e) {
    return fail(e);
  }
}

export async function removePackage(id: string): Promise<PackagesResult> {
  await requireAdmin();
  try {
    const existing = await getPackageById(id);
    if (!existing) return gone;
    if (existing.kind === "hajj") return keepHajj;
    await deletePackage(id);
    return await done(`Deleted ${existing.name}.`);
  } catch (e) {
    return fail(e);
  }
}
