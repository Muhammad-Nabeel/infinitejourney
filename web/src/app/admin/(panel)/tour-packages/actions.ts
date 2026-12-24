"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { todayPk } from "@/lib/blog-rules";
import { tourMeta } from "@/lib/packages";
import { bestTimeMax, isTourKind, isTourSharing, standardTourTitle, tourBadge, tourPath, tourPriceBasis, type TourRow } from "@/lib/tours";
import { deleteTour, getTourById, insertTour, listAllTours, toursTag, updateTour, type TourWrite } from "@/lib/tours-data";
import { listAllVisas } from "@/lib/visas-data";
import { line, metaProblem, nameProblem, obj, packageProblem, packageText, readPackage, tooLong } from "../package-checks";
import type { SaveResult } from "../package-editor";

/*
 * Admin → Tour Packages. The rules of Umrah Packages, for tours:
 *   - A hidden tour can be saved half-written; showing it needs everything its page needs.
 *   - The address (slug, and /tours/ or /tours/pakistan/) is locked once the tour has been live.
 *   - revised_on ("Last updated", sitemap date) is set when a new tour is first shown, then moves only when what
 *     visitors read changes: not for a photo, the order, the linked visa or a departure date that has passed.
 *   - A tour that a visa page links to can be hidden (the link disappears) but not deleted.
 */

type ToursResult = SaveResult<TourRow>;

/** What visitors read on the page, for the "Last updated" date. */
const pageText = (t: TourWrite) => JSON.stringify([packageText(t), t.title || standardTourTitle(t), tourBadge(t.kind), t.highlights, t.best_time, tourPriceBasis(t.sharing)]);

function check(v: Record<string, unknown>, existing: TourRow | null, visaSlugs: string[]): { value: TourWrite } | { error: string } {
  const slug = line(v.slug).toLowerCase();
  const fields = readPackage(v);
  const best_time = line(v.best_time);
  const is_active = v.is_active === true;
  const locked = existing?.was_live ?? false;
  if (!isTourKind(v.kind)) return { error: "Choose the type of tour." };
  const kind = v.kind;

  const problem =
    nameProblem(fields.name, slug, "tour", { name: "Turkey", slug: "turkey" }) ||
    (slug === "pakistan" && "/tours/pakistan is the Pakistan tours page. Choose another address.") ||
    (locked && tourPath({ kind, slug }) !== tourPath(existing!) && `This tour has been live at ${tourPath(existing!)}, so its address can't change: links to it and its ranking would break.`) ||
    tooLong("The best time to go", best_time.length, bestTimeMax) ||
    packageProblem(fields, "tour");
  if (problem) return { error: problem };
  if (!isTourSharing(v.sharing)) return { error: "Choose the room sharing the price is for." };

  const visa_slug = line(v.visa_slug);
  const value: TourWrite = {
    ...fields,
    kind,
    slug,
    best_time,
    sharing: v.sharing,
    // A visa deleted since the tour was saved is dropped
    visa_slug: visaSlugs.includes(visa_slug) ? visa_slug : "",
    is_active,
    was_live: locked || is_active,
    sort_order: existing?.sort_order ?? 0,
    revised_on: existing?.revised_on ?? null,
  };

  // Showing a tour: everything its page, its card and Google need. The northern Pakistan tours have no hotels or lists yet.
  if (is_active) {
    const missing =
      (!value.summary && "Write the summary: it is the text under the title and on the tour's card.") ||
      (!best_time && "Enter the best time to go.") ||
      (!value.highlights.length && "Add the highlights.") ||
      (kind !== "pakistan" && !value.hotels.length && "Add the hotels.") ||
      (kind !== "pakistan" && !value.includes.length && "List what is included.") ||
      metaProblem(tourMeta(value as TourRow)) ||
      null;
    if (missing) return { error: `Not shown yet: ${missing[0].toLowerCase()}${missing.slice(1)}` };
  }

  const firstShown = is_active && !locked;
  if (firstShown || (locked && pageText(existing!) !== pageText(value))) value.revised_on = todayPk();
  return { value };
}

/** Every page that shows or links to a tour reads them with toursTag. */
async function done(message: string): Promise<ToursResult> {
  updateTag(toursTag);
  revalidatePath("/", "layout");
  return { ok: true, message, rows: await listAllTours() };
}

const fail = (e: unknown): ToursResult => ({ ok: false, error: (e as Error).message });
const gone: ToursResult = { ok: false, error: "This tour no longer exists; it may have been deleted in another tab. Reload the page." };
const visaSlugs = async () => (await listAllVisas()).map((v) => v.slug);

/** Creates (no id) or updates a tour from the editor. */
export async function saveTour(input: unknown): Promise<ToursResult> {
  await requireAdmin();
  const v = obj(input);
  const id = typeof v.id === "string" && v.id ? v.id : null;
  try {
    const existing = id ? await getTourById(id) : null;
    if (id && !existing) return gone;
    const checked = check(v, existing, await visaSlugs());
    if ("error" in checked) return { ok: false, error: checked.error };
    const value = checked.value;
    if (existing) await updateTour(existing.id, value);
    else await insertTour({ ...value, sort_order: (await listAllTours()).reduce((n, x) => Math.max(n, x.sort_order), 0) + 1 });
    return await done(value.is_active ? `Saved ${value.name}: live at ${tourPath(value)}.` : `Saved ${value.name}. It is hidden from the website until you tick Shown.`);
  } catch (e) {
    return fail(e);
  }
}

/** Show or hide from the list, with the same checks as the editor. */
export async function setTourActive(id: string, active: boolean): Promise<ToursResult> {
  await requireAdmin();
  try {
    const existing = await getTourById(id);
    if (!existing) return gone;
    const checked = check({ ...existing, is_active: active }, existing, await visaSlugs());
    if ("error" in checked) return { ok: false, error: `${existing.name}: ${checked.error}` };
    const { was_live, revised_on } = checked.value;
    await updateTour(id, { is_active: active, was_live, revised_on });
    return await done(active ? `${existing.name} is shown on the website.` : `${existing.name} is hidden: its page and the links to it are gone.`);
  } catch (e) {
    return fail(e);
  }
}

/** Moves a tour one place up or down among the tours abroad, or among those in Pakistan. All are renumbered 1, 2, 3… so the order is always clean. */
export async function moveTour(id: string, direction: -1 | 1): Promise<ToursResult> {
  await requireAdmin();
  try {
    const all = await listAllTours();
    const tour = all.find((x) => x.id === id);
    if (!tour) return gone;
    const group = all.filter((x) => (x.kind === "pakistan") === (tour.kind === "pakistan"));
    const other = all.filter((x) => !group.includes(x));
    const i = group.indexOf(tour);
    const j = i + direction;
    if (j < 0 || j >= group.length) return { ok: true, message: "", rows: all };
    [group[i], group[j]] = [group[j], group[i]];
    const order = tour.kind === "pakistan" ? [...other, ...group] : [...group, ...other];
    await Promise.all(order.map((x, n) => (x.sort_order === n + 1 ? null : updateTour(x.id, { sort_order: n + 1 }))));
    return await done("Order saved.");
  } catch (e) {
    return fail(e);
  }
}

export async function removeTour(id: string): Promise<ToursResult> {
  await requireAdmin();
  try {
    const existing = await getTourById(id);
    if (!existing) return gone;
    const visa = existing.kind === "pakistan" ? undefined : (await listAllVisas()).find((v) => v.tour_slug === existing.slug);
    if (visa) return { ok: false, error: `${visa.label} links to ${existing.name}. Choose another related tour in Visa Settings first, or untick Shown to hide this one.` };
    await deleteTour(id);
    return await done(`Deleted ${existing.name}.`);
  } catch (e) {
    return fail(e);
  }
}
