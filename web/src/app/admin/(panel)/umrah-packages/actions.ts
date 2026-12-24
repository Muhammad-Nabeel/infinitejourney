"use server";

import { revalidatePath, updateTag } from "next/cache";
import { umrahPageBySlug } from "@/data/umrah";
import { requireAdmin } from "@/lib/admin-session";
import { todayPk } from "@/lib/blog-rules";
import { packageMeta } from "@/lib/packages";
import { isSharing, packageLimits as L, packagePath, priceBasis, retiredSlugs, standardHighlights, standardTitle, starBadge, type UmrahPackageRow } from "@/lib/umrah-packages";
import { deletePackage, getPackageById, insertPackage, listAllPackages, umrahPackagesTag, updatePackage, type UmrahPackageWrite } from "@/lib/umrah-packages-data";
import { line, metaProblem, nameProblem, obj, packageProblem, packageText, readPackage, tooLong, whole } from "../package-checks";
import type { SaveResult } from "../package-editor";

/*
 * Admin → Umrah Packages. The rules of Visa Settings, for packages:
 *   - A hidden package can be saved half-written; showing it needs everything its page needs.
 *   - The address (slug) is locked once the package has been live: changing it would break links and its ranking.
 *   - revised_on ("Last updated", sitemap date) is set when a new package is first shown, then moves only when what
 *     visitors read changes: not for a photo, the order or a departure date that has passed.
 *   - The Hajj package is the page /hajj-packages, so it can be edited but not hidden, deleted or added a second time.
 */

type PackagesResult = SaveResult<UmrahPackageRow>;

/** What visitors read on the page, for the "Last updated" date. */
const pageText = (p: UmrahPackageWrite) =>
  JSON.stringify([packageText(p), p.title || standardTitle(p), p.badge || starBadge(p.stars), p.stars, p.distance, p.highlights.length ? p.highlights : standardHighlights(p), priceBasis(p.sharing)]);

function check(v: Record<string, unknown>, existing: UmrahPackageRow | null): { value: UmrahPackageWrite } | { error: string } {
  const kind = existing?.kind ?? "umrah";
  const hajj = kind === "hajj";
  const slug = hajj ? existing!.slug : line(v.slug).toLowerCase();
  const fields = readPackage(v);
  // The Hajj page's title and description for Google are in Admin → SEO.
  if (hajj) fields.seo_title = fields.seo_description = "";
  const badge = line(v.badge);
  const stars = whole(v.stars);
  const distance = line(v.distance);
  const is_active = hajj || v.is_active === true;
  const locked = existing?.was_live ?? false;

  const problem =
    nameProblem(fields.name, slug, "package", { name: "10-Day Umrah Visa", slug: "10-day-umrah-visa" }) ||
    (locked && slug !== existing!.slug && `This package has been live at /umrah-packages/${existing!.slug}, so its address can't change: links to it and its ranking would break.`) ||
    (!hajj && umrahPageBySlug(slug) && `/umrah-packages/${slug} is already the page "${umrahPageBySlug(slug)!.title}". Choose another address.`) ||
    (slug === "hajj-package" && "/umrah-packages/hajj-package forwards to the Hajj page. Choose another address.") ||
    (retiredSlugs.includes(slug) && `/umrah-packages/${slug} belonged to a deleted package and forwards to the Umrah page. Choose another address.`) ||
    tooLong("The label on the photo", badge.length, L.badge) ||
    (stars !== null && !(stars >= 1 && stars <= 5) && "The hotel star level is a number from 1 to 5.") ||
    tooLong("The distance", distance.length, L.distance) ||
    packageProblem(fields, "package");
  if (problem) return { error: problem };
  if (!isSharing(v.sharing)) return { error: "Choose the room sharing the price is for." };

  const value: UmrahPackageWrite = {
    ...fields,
    kind,
    slug,
    badge,
    stars,
    distance,
    sharing: v.sharing,
    is_active,
    was_live: locked || is_active,
    sort_order: existing?.sort_order ?? 0,
    revised_on: existing?.revised_on ?? null,
  };

  // Showing a package: everything its page, its card and Google need.
  if (is_active) {
    const missing =
      (!value.summary && "Write the summary: it is the text under the title and on the package's card.") ||
      (!value.hotels.length && value.sharing !== "none" && "Add the hotels, or choose \"No hotel (visa only)\" under Room sharing.") ||
      (!value.includes.length && "List what is included.") ||
      (!hajj && metaProblem(packageMeta(value as UmrahPackageRow))) ||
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
  return { ok: true, message, rows: await listAllPackages() };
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
    if (j < 0 || j >= umrah.length) return { ok: true, message: "", rows: all };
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
