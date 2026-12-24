"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { slugPattern, todayPk } from "@/lib/blog-rules";
import { isImageRef } from "@/lib/image-ref";
import { seoLimits } from "@/lib/seo-copy";
import type { TourRow } from "@/lib/tours";
import { listAllTours } from "@/lib/tours-data";
import { customerPrice, isVisaRegion, standardVisaDescription, standardVisaTitle, toPublicVisa, visaCurrencies, visaLimits, type VisaCurrency, type VisaOption, type VisaRow } from "@/lib/visas";
import { deleteVisa, getVisaById, insertVisa, listAllVisas, updateVisa, visasTag, type VisaWrite } from "@/lib/visas-data";

/*
 * Admin → Visa Settings, with EasyTrip's rules (travel-app/src/lib/admin-settings/visa-settings.ts):
 *   - A hidden visa can be saved half-written; showing it needs everything its page needs.
 *   - revised_on ("Last updated", sitemap date) is set when a visa is first shown, then moves only when what visitors
 *     read changes: not for a new rate that leaves the customer price the same, a photo or the order.
 *   - The address (slug) is locked once the visa has been live: changing it would break links and its ranking.
 */

export type VisasResult = { ok: true; message: string; visas: VisaRow[] } | { ok: false; error: string };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const line = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const para = (v: unknown, max = 5000) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const tooLong = (what: string, n: number, max: number) => n > max && `${what} is ${n} characters; keep it to ${max} or fewer.`;

/** "10,000" → 10000, "" → null (not entered), anything else → NaN. */
function amount(v: unknown): number | null {
  const s = String(v ?? "").replace(/[,\s]/g, "");
  if (!s) return null;
  return /^\d{1,8}$/.test(s) ? Number(s) : NaN;
}

/** What visitors read on the page, for the "Last updated" date. FAQs as pairs: Postgres returns their keys in another order. */
function pageText(r: VisaWrite) {
  const v = toPublicVisa(r as VisaRow);
  return JSON.stringify([v.country, v.label, v.summary, v.documents, v.steps, v.options, v.processing, v.faqs.map((f) => [f.q, f.a]), v.title, v.description]);
}

function check(v: Record<string, unknown>, existing: VisaRow | null, tours: TourRow[]): { value: VisaWrite } | { error: string } {
  const country = line(v.country);
  const label = line(v.label);
  const title_name = line(v.title_name) || country;
  const slug = line(v.slug).toLowerCase();
  const image = line(v.image);
  const image_alt = line(v.image_alt);
  const summary = line(v.summary);
  const documents = list(v.documents).map((x) => line(x)).filter(Boolean);
  const steps = list(v.steps).map((x) => line(x)).filter(Boolean);
  const options = list(v.options)
    .map(obj)
    .map((o) => ({ name: line(o.name), currency: o.currency as VisaCurrency, rate: amount(o.rate), service_charge: amount(o.service_charge) }))
    .filter((o) => o.name || o.rate !== null || o.service_charge !== null) satisfies VisaOption[];
  const processing = line(v.processing);
  const checked_on = line(v.checked_on) || null;
  const faqs = list(v.faqs).map(obj).map((f) => ({ q: line(f.q), a: para(f.a) })).filter((f) => f.q || f.a);
  const tour_slug = line(v.tour_slug);
  const seo_title = line(v.seo_title);
  const seo_description = line(v.seo_description);
  const is_active = v.is_active === true;
  const priced = options.some((o) => customerPrice(o) !== null);
  const names = options.map((o) => o.name.toLowerCase());
  const { descriptionMin: min, descriptionMax: max } = seoLimits;
  const badDescription = (d: string) => d.length < min || d.length > max;
  const L = visaLimits;

  const problem =
    (!country && "Enter the country.") ||
    tooLong("The country", country.length, L.country) ||
    (!label && "Enter the visa name, e.g. Thailand visit visa.") ||
    tooLong("The visa name", label.length, L.label) ||
    tooLong("The short name", title_name.length, L.titleName) ||
    (!slugPattern.test(slug) && "The address may only use lowercase letters, numbers and single hyphens, e.g. thailand-visit-visa.") ||
    (existing?.revised_on && slug !== existing.slug && `This visa has been live at /visa/${existing.slug}, so its address can't change: links to it and its ranking would break.`) ||
    (!isVisaRegion(v.region) && "Choose the region.") ||
    (image && !isImageRef(image) && "Photo: choose one from the library, or enter a path like /images/dubai.jpg or a full https:// link.") ||
    tooLong("The photo description", image_alt.length, L.imageAlt) ||
    tooLong("The summary", summary.length, L.summary) ||
    (documents.length > L.items && `Keep the documents to ${L.items} or fewer.`) ||
    (steps.length > L.items && `Keep the steps to ${L.items} or fewer.`) ||
    documents.map((x, i) => tooLong(`Document ${i + 1}`, x.length, L.item)).find(Boolean) ||
    steps.map((x, i) => tooLong(`Step ${i + 1}`, x.length, L.item)).find(Boolean) ||
    (new Set(documents).size < documents.length && "The same document is listed twice.") ||
    (new Set(steps).size < steps.length && "The same step is listed twice.") ||
    (options.length > L.options && `Keep the visa types to ${L.options} or fewer.`) ||
    options
      .map(
        (o, i) =>
          (!o.name && `Visa type ${i + 1} needs a name, e.g. E-visa.`) ||
          tooLong(`The name of visa type ${i + 1}`, o.name.length, L.option) ||
          (!visaCurrencies.includes(o.currency) && `Choose a currency for "${o.name}".`) ||
          ((Number.isNaN(o.rate) || Number.isNaN(o.service_charge)) && `"${o.name}": enter whole amounts, e.g. 10000. Leave a field empty if you don't have the amount yet.`) ||
          (o.rate === 0 && `"${o.name}": our rate can't be 0. Leave it empty if you don't have it yet.`) ||
          (names.indexOf(o.name.toLowerCase()) !== i && `Two visa types are called "${o.name}".`),
      )
      .find(Boolean) ||
    tooLong("The processing time", processing.length, L.processing) ||
    (checked_on && (!/^\d{4}-\d{2}-\d{2}$/.test(checked_on) || Number.isNaN(Date.parse(checked_on))) && "Choose the date checked with the date picker.") ||
    (checked_on && checked_on > todayPk() && "The date checked can't be in the future.") ||
    ((priced || processing) && !checked_on && "Enter the date the prices and processing time were checked: it is shown next to them.") ||
    (faqs.length > L.faqs && `Keep the FAQs to ${L.faqs} or fewer.`) ||
    faqs.map((f, i) => ((!f.q || !f.a) && `FAQ ${i + 1} needs both a question and an answer.`) || tooLong(`Question ${i + 1}`, f.q.length, L.question) || tooLong(`Answer ${i + 1}`, f.a.length, L.answer)).find(Boolean) ||
    (tour_slug && !tours.some((t) => t.slug === tour_slug && t.kind !== "pakistan") && "Choose the related tour from the list.") ||
    tooLong("The SEO title", seo_title.length, seoLimits.title) ||
    (seo_description && badDescription(seo_description) && `The SEO description is ${seo_description.length} characters; keep it between ${min} and ${max}.`) ||
    null;
  if (problem) return { error: problem };

  // Showing a visa: everything its page, its card and Google need.
  if (is_active) {
    const missing =
      (!summary && "Write the summary: it is the text under the title and on the visa's card.") ||
      (!documents.length && "List the documents.") ||
      (!steps.length && "List the steps.") ||
      (!seo_title && standardVisaTitle(title_name).length > seoLimits.title && `The standard Google title is over ${seoLimits.title} characters with this short name. Shorten it, or write an SEO title.`) ||
      (!seo_description && badDescription(standardVisaDescription(label)) && `The standard Google description is not ${min}–${max} characters with this visa name. Write an SEO description.`) ||
      null;
    if (missing) return { error: `Not shown yet: ${missing[0].toLowerCase()}${missing.slice(1)}` };
  }

  const value: VisaWrite = {
    slug,
    country,
    label,
    title_name,
    region: v.region as VisaWrite["region"],
    image,
    image_alt: image ? image_alt : "",
    summary,
    documents,
    steps,
    options,
    processing,
    checked_on,
    faqs,
    tour_slug,
    is_active,
    sort_order: existing?.sort_order ?? 0,
    seo_title,
    seo_description,
    revised_on: existing?.revised_on ?? null,
  };
  const firstShown = is_active && !existing?.revised_on;
  if (firstShown || (existing?.revised_on && pageText(existing) !== pageText(value))) value.revised_on = todayPk();
  return { value };
}

/** Every page that shows or links to a visa reads them with visasTag. */
async function done(message: string): Promise<VisasResult> {
  updateTag(visasTag);
  revalidatePath("/", "layout");
  return { ok: true, message, visas: await listAllVisas() };
}

const fail = (e: unknown): VisasResult => ({ ok: false, error: (e as Error).message });
const gone: VisasResult = { ok: false, error: "This visa no longer exists; it may have been deleted in another tab. Reload the page." };

/** Creates (no id) or updates a visa from the editor. */
export async function saveVisa(input: unknown): Promise<VisasResult> {
  await requireAdmin();
  const v = obj(input);
  const id = typeof v.id === "string" && v.id ? v.id : null;
  try {
    const existing = id ? await getVisaById(id) : null;
    if (id && !existing) return gone;
    const checked = check(v, existing, await listAllTours());
    if ("error" in checked) return { ok: false, error: checked.error };
    const value = checked.value;
    if (existing) await updateVisa(existing.id, value);
    else await insertVisa({ ...value, sort_order: (await listAllVisas()).reduce((n, x) => Math.max(n, x.sort_order), 0) + 1 });
    return await done(value.is_active ? `Saved ${value.label}: live at /visa/${value.slug}.` : `Saved ${value.label}. It is hidden from the website until you tick Shown.`);
  } catch (e) {
    return fail(e);
  }
}

/** Show or hide from the list, with the same checks as the editor. */
export async function setVisaActive(id: string, active: boolean): Promise<VisasResult> {
  await requireAdmin();
  try {
    const existing = await getVisaById(id);
    if (!existing) return gone;
    const checked = check({ ...existing, is_active: active }, existing, await listAllTours());
    if ("error" in checked) return { ok: false, error: `${existing.label}: ${checked.error}` };
    await updateVisa(id, { is_active: active, revised_on: checked.value.revised_on });
    return await done(active ? `${existing.label} is shown on the website.` : `${existing.label} is hidden: its page and the links to it are gone.`);
  } catch (e) {
    return fail(e);
  }
}

/** Moves a visa one place up or down. Visas are renumbered 1, 2, 3… so the order is always clean. */
export async function moveVisa(id: string, direction: -1 | 1): Promise<VisasResult> {
  await requireAdmin();
  try {
    const visas = await listAllVisas();
    const i = visas.findIndex((x) => x.id === id);
    const j = i + direction;
    if (i < 0) return gone;
    if (j < 0 || j >= visas.length) return { ok: true, message: "", visas };
    [visas[i], visas[j]] = [visas[j], visas[i]];
    await Promise.all(visas.map((x, n) => (x.sort_order === n + 1 ? null : updateVisa(x.id, { sort_order: n + 1 }))));
    return await done("Order saved.");
  } catch (e) {
    return fail(e);
  }
}

export async function removeVisa(id: string): Promise<VisasResult> {
  await requireAdmin();
  try {
    const existing = await getVisaById(id);
    if (!existing) return gone;
    await deleteVisa(id);
    return await done(`Deleted ${existing.label}.`);
  } catch (e) {
    return fail(e);
  }
}
