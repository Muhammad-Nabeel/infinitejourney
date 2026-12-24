"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { countrySlug, isInsuranceRegion, type InsuranceCountry } from "@/lib/insurance";
import { countryLimits } from "@/lib/insurance-country-content";
import { defaultCountries } from "@/lib/insurance-default-countries";
import { deleteCountry, getCountryByCode, insertMissingCountries, insuranceTag, listAllCountries, upsertCountries, type CountryWrite } from "@/lib/insurance-data";
import { seoLimits } from "@/lib/seo-copy";

/*
 * Admin → Insurance Countries, as EasyTrip's (travel-app/src/app/admin/insurance-countries), with server actions.
 * Rules (docs/ADMIN_DRIVEN_SITE_PLAN.md 3, 7, 8):
 *   - The address (slug) is locked once the page has been in Google: changing it would break links and its ranking.
 *   - A page goes into Google ("Show in Google") only with its own intro, so no page is only generated text.
 *   - revised_at ("Last updated", sitemap date) moves only when the page's own text changes, not for a flag.
 */

export type CountriesResult = { ok: true; message: string; countries: InsuranceCountry[] } | { ok: false; error: string };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const line = (v: unknown, max = 1000) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const para = (v: unknown, max = 20000) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const tooLong = (what: string, n: number, max: number) => `${what} is ${n} characters; keep it to ${max} or fewer.`;

/** The fields whose change is a real change to the page (moves "Last updated", revised_at). */
const pageText = (c: Pick<InsuranceCountry, "name" | "intro" | "requirements" | "details" | "faqs" | "seo_title" | "seo_description">) =>
  JSON.stringify([c.name, c.intro, c.requirements, c.details, c.faqs, c.seo_title, c.seo_description]);

function check(v: Record<string, unknown>, existing: InsuranceCountry | null): { value: CountryWrite } | { error: string } {
  const code = (existing?.code ?? line(v.code)).toUpperCase();
  const name = line(v.name);
  const slug = line(v.slug).toLowerCase() || countrySlug(name);
  const region = v.region;
  const seo_title = line(v.seo_title);
  const seo_description = line(v.seo_description);
  const intro = para(v.intro);
  const requirements = para(v.requirements);
  const details = para(v.details);
  const faqIn = Array.isArray(v.faqs) ? v.faqs.map(obj) : [];
  const faqs = faqIn.map((f) => ({ q: line(f.q), a: para(f.a) })).filter((f) => f.q || f.a);
  const indexable = v.indexable === true;
  const { descriptionMin: min, descriptionMax: max } = seoLimits;

  const problem =
    (!/^[A-Z]{2}$/.test(code) && "The country code is the 2-letter ISO code, e.g. DE for Germany.") ||
    (!name && "Enter the country name.") ||
    (name.length > countryLimits.name && tooLong("The name", name.length, countryLimits.name)) ||
    (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && "The address may only use lowercase letters, numbers and single hyphens, e.g. united-kingdom.") ||
    (existing?.indexable && slug !== existing.slug && `This page has been in Google at /travel-insurance/${existing.slug}, so its address can't change: links to it and its ranking would break.`) ||
    (!isInsuranceRegion(region) && "Choose the price region.") ||
    (seo_title.length > seoLimits.title && tooLong("The SEO title", seo_title.length, seoLimits.title)) ||
    (seo_description && (seo_description.length < min || seo_description.length > max) && `The SEO description is ${seo_description.length} characters; keep it between ${min} and ${max}.`) ||
    (intro.length > countryLimits.intro && tooLong("The intro", intro.length, countryLimits.intro)) ||
    (requirements.length > countryLimits.text && tooLong("The requirements", requirements.length, countryLimits.text)) ||
    (details.length > countryLimits.text && tooLong("The details", details.length, countryLimits.text)) ||
    (faqs.length > countryLimits.faqs && `Keep the FAQs to ${countryLimits.faqs} or fewer.`) ||
    faqs.map((f, i) => (!f.q || !f.a ? `FAQ ${i + 1} needs both a question and an answer.` : f.q.length > countryLimits.question ? tooLong(`Question ${i + 1}`, f.q.length, countryLimits.question) : f.a.length > countryLimits.answer ? tooLong(`Answer ${i + 1}`, f.a.length, countryLimits.answer) : "")).find(Boolean) ||
    (indexable && intro.length < countryLimits.introMin && `Write this country's own intro (at least ${countryLimits.introMin} characters) before showing the page in Google, so it isn't only standard text.`) ||
    null;
  if (problem) return { error: problem };

  return {
    value: {
      code,
      name,
      slug,
      region: region as CountryWrite["region"],
      is_active: v.is_active !== false,
      indexable,
      is_popular: v.is_popular === true,
      seo_title,
      seo_description,
      intro,
      requirements,
      details,
      faqs,
    },
  };
}

async function done(message: string): Promise<CountriesResult> {
  updateTag(insuranceTag);
  revalidatePath("/", "layout");
  return { ok: true, message, countries: await listAllCountries() };
}

const fail = (e: unknown): CountriesResult => ({ ok: false, error: (e as Error).message });
const gone: CountriesResult = { ok: false, error: "This country no longer exists; it may have been deleted in another tab. Reload the page." };

/** Adds (isNew) or updates a country from the editor. */
export async function saveCountry(input: unknown, isNew: boolean): Promise<CountriesResult> {
  await requireAdmin();
  const v = obj(input);
  try {
    const existing = await getCountryByCode(line(v.code).toUpperCase());
    if (isNew && existing) return { ok: false, error: `${existing.name} (${existing.code}) is already in the list. Edit it instead.` };
    if (!isNew && !existing) return gone;
    const checked = check(v, existing);
    if ("error" in checked) return { ok: false, error: checked.error };
    const changed = !existing || pageText(existing) !== pageText(checked.value);
    await upsertCountries([{ ...checked.value, ...(changed ? { revised_at: new Date().toISOString() } : {}) }]);
    const c = checked.value;
    return await done(
      !c.is_active
        ? `Saved ${c.name}. It is hidden: its page is gone and it isn't offered in the search.`
        : `Saved ${c.name}: /travel-insurance/${c.slug}${c.indexable ? "" : " (not in Google yet)"}.`,
    );
  } catch (e) {
    return fail(e);
  }
}

/** Show / hide, in Google or not, popular or not, from the list. The same checks as the editor; no date change. */
export async function setCountryFlag(code: string, flag: "is_active" | "indexable" | "is_popular", value: boolean): Promise<CountriesResult> {
  await requireAdmin();
  try {
    const existing = await getCountryByCode(code);
    if (!existing) return gone;
    const checked = check({ ...existing, [flag]: value }, existing);
    if ("error" in checked) return { ok: false, error: `${existing.name}: ${checked.error}` };
    await upsertCountries([checked.value]);
    const what = { is_active: value ? "shown on the website" : "hidden from the website", indexable: value ? "now in Google and the sitemap" : "no longer in Google (noindex)", is_popular: value ? "listed as popular" : "no longer listed as popular" }[flag];
    return await done(`${existing.name}: ${what}.`);
  } catch (e) {
    return fail(e);
  }
}

/** Adds the countries of the starting list that aren't stored yet; nothing already there changes. */
export async function importDefaultCountries(): Promise<CountriesResult> {
  await requireAdmin();
  try {
    const stored = new Set((await listAllCountries()).map((c) => c.code));
    const missing = defaultCountries().filter((c) => !stored.has(c.code));
    await insertMissingCountries(missing.map((c) => ({ ...c, is_active: true, indexable: false, seo_title: "", seo_description: "", intro: "", requirements: "", details: "", faqs: [] })));
    return await done(missing.length ? `Added ${missing.length} countr${missing.length === 1 ? "y" : "ies"}: ${missing.map((c) => c.name).join(", ")}.` : "Every country of the starting list is already here.");
  } catch (e) {
    return fail(e);
  }
}

export async function removeCountry(code: string): Promise<CountriesResult> {
  await requireAdmin();
  try {
    const existing = await getCountryByCode(code);
    if (!existing) return gone;
    await deleteCountry(code);
    return await done(`Deleted ${existing.name}.`);
  } catch (e) {
    return fail(e);
  }
}
