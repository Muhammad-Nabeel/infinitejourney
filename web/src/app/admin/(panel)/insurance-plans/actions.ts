"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { isImageRef } from "@/lib/image-ref";
import { ageBands, insuranceDurations, isInsuranceRegion, MAX_DISCOUNT, MAX_LOADING, planLimits, toPrice, type AgeLoadings, type InsurancePlan } from "@/lib/insurance";
import { deletePlan, getPlanById, insertPlan, insuranceTag, listAllPlans, updatePlan, type PlanWrite } from "@/lib/insurance-data";

/*
 * Admin → Insurance Plans, as EasyTrip's (travel-app/src/app/admin/insurance-plans + api/admin/insurance-plans), with
 * server actions instead of an API. Save sends the whole plan; it is checked here and the updated list comes back.
 * Every change clears insuranceTag, so /travel-insurance, its search and the country pages show it at once.
 */

export type PlansResult = { ok: true; message: string; plans: InsurancePlan[] } | { ok: false; error: string };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const line = (v: unknown, max = 1000) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const tooLong = (what: string, n: number, max: number) => `${what} is ${n} characters; keep it to ${max} or fewer.`;

function check(v: Record<string, unknown>): { value: PlanWrite } | { error: string } {
  const insurer = line(v.insurer);
  const name = line(v.name);
  const coverage = line(v.coverage);
  const currency = line(v.currency).toUpperCase() || "PKR";
  const note = line(v.note);
  const insurer_logo = line(v.insurer_logo, 500);
  const insurer_logo_alt = line(v.insurer_logo_alt);
  const regions = (Array.isArray(v.regions) ? v.regions : []).filter(isInsuranceRegion);
  const discount = Number(v.discount_percent || 0);
  const sort_order = Math.max(0, Math.min(9999, Math.trunc(Number(v.sort_order) || 0)));

  // Prices: a cell that isn't empty must be a whole number above zero.
  const priceIn = Array.isArray(v.prices) ? v.prices.map(obj) : [];
  let badPrice = "";
  const prices = insuranceDurations.flatMap(({ code, label }) => {
    const row = priceIn.find((p) => p.duration === code) ?? {};
    const cell = (k: "individual" | "family") => {
      const raw = row[k];
      if (raw === null || raw === undefined || String(raw).trim() === "") return null;
      const n = toPrice(raw);
      if (n === null && !badPrice) badPrice = `${label}, ${k}: enter a price above zero, or leave it empty if the plan isn't sold for this length.`;
      return n;
    };
    const individual = cell("individual");
    const family = cell("family");
    return individual || family ? [{ duration: code, individual, family }] : [];
  });

  const loadIn = obj(v.age_loadings);
  let badLoading = "";
  const age_loadings = Object.fromEntries(
    ageBands.map(({ code, label }) => {
      const raw = loadIn[code];
      if (raw === null || raw === undefined || String(raw).trim() === "") return [code, null];
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0 || n > MAX_LOADING) badLoading ||= `Extra for ${label}: enter a whole percent from 0 to ${MAX_LOADING}, or leave it empty if the plan isn't sold to that age.`;
      return [code, Number.isInteger(n) ? n : null];
    }),
  ) as AgeLoadings;

  const featureIn = Array.isArray(v.features) ? v.features.map(obj) : [];
  const features = featureIn.map((f) => ({ label: line(f.label), value: line(f.value) })).filter((f) => f.label || f.value);

  const problem =
    (!insurer && "Enter the insurance company.") ||
    (insurer.length > planLimits.insurer && tooLong("The insurer", insurer.length, planLimits.insurer)) ||
    (!name && "Enter the plan name, e.g. Gold.") ||
    (name.length > planLimits.name && tooLong("The plan name", name.length, planLimits.name)) ||
    (!regions.length && "Tick at least one region the plan covers.") ||
    (!coverage && "Enter the medical cover, e.g. USD 50,000.") ||
    (coverage.length > planLimits.coverage && tooLong("The cover", coverage.length, planLimits.coverage)) ||
    (!/^[A-Z]{3}$/.test(currency) && "The currency is a 3-letter code, e.g. PKR.") ||
    badPrice ||
    (!prices.length && "Enter at least one price. Leave a cell empty when the plan isn't sold for that length.") ||
    badLoading ||
    (!Number.isInteger(discount) || discount < 0 || discount > MAX_DISCOUNT ? `The discount is a whole percent from 0 to ${MAX_DISCOUNT}.` : "") ||
    (features.length > planLimits.features && `Keep the features to ${planLimits.features} or fewer.`) ||
    features.map((f) => (!f.label ? "Every feature needs a name (the value can be empty)." : f.label.length > planLimits.featureLabel ? tooLong(`The feature "${f.label.slice(0, 20)}…"`, f.label.length, planLimits.featureLabel) : f.value.length > planLimits.featureValue ? tooLong(`The value of "${f.label}"`, f.value.length, planLimits.featureValue) : "")).find(Boolean) ||
    (new Set(features.map((f) => f.label.toLowerCase())).size < features.length && "Two features have the same name.") ||
    (note.length > planLimits.note && tooLong("The note", note.length, planLimits.note)) ||
    (insurer_logo && !isImageRef(insurer_logo) && "Logo: choose one from the library, or enter a path like /images/logo.png or a full https:// link.") ||
    (insurer_logo && !insurer_logo_alt && "Describe the logo (alt text), e.g. United Insurance logo.") ||
    (insurer_logo_alt.length > planLimits.logoAlt && tooLong("The logo description", insurer_logo_alt.length, planLimits.logoAlt)) ||
    null;
  if (problem) return { error: problem };

  return {
    value: {
      insurer,
      name,
      regions,
      coverage,
      currency,
      prices,
      features,
      age_loadings,
      discount_percent: discount,
      insurer_logo,
      insurer_logo_alt: insurer_logo ? insurer_logo_alt : "",
      note,
      is_active: v.is_active !== false,
      sort_order,
    },
  };
}

async function done(message: string): Promise<PlansResult> {
  updateTag(insuranceTag);
  revalidatePath("/", "layout");
  return { ok: true, message, plans: await listAllPlans() };
}

const fail = (e: unknown): PlansResult => ({ ok: false, error: (e as Error).message });
const gone: PlansResult = { ok: false, error: "This plan no longer exists; it may have been deleted in another tab. Reload the page." };

/** Creates (no id) or updates a plan from the editor. */
export async function savePlan(input: unknown): Promise<PlansResult> {
  await requireAdmin();
  const v = obj(input);
  const id = typeof v.id === "string" && v.id ? v.id : null;
  try {
    if (id && !(await getPlanById(id))) return gone;
    const checked = check(v);
    if ("error" in checked) return { ok: false, error: checked.error };
    if (id) await updatePlan(id, checked.value);
    else await insertPlan({ ...checked.value, sort_order: checked.value.sort_order || (await listAllPlans()).reduce((n, p) => Math.max(n, p.sort_order), 0) + 1 });
    const label = `${checked.value.insurer} ${checked.value.name}`;
    return await done(checked.value.is_active ? `Saved "${label}": live on /travel-insurance.` : `Saved "${label}". It is hidden from the website until you show it.`);
  } catch (e) {
    return fail(e);
  }
}

export async function setPlanActive(id: string, active: boolean): Promise<PlansResult> {
  await requireAdmin();
  try {
    const plan = await getPlanById(id);
    if (!plan) return gone;
    await updatePlan(id, { is_active: active });
    return await done(active ? `"${plan.name}" is shown on the website.` : `"${plan.name}" is hidden from the website.`);
  } catch (e) {
    return fail(e);
  }
}

/** Moves a plan one place up or down. Plans are renumbered 1, 2, 3… so the order is always clean. */
export async function movePlan(id: string, direction: -1 | 1): Promise<PlansResult> {
  await requireAdmin();
  try {
    const plans = await listAllPlans();
    const i = plans.findIndex((p) => p.id === id);
    const j = i + direction;
    if (i < 0) return gone;
    if (j < 0 || j >= plans.length) return { ok: true, message: "", plans };
    [plans[i], plans[j]] = [plans[j], plans[i]];
    await Promise.all(plans.map((p, n) => (p.sort_order === n + 1 ? null : updatePlan(p.id, { sort_order: n + 1 }))));
    return await done("Order saved.");
  } catch (e) {
    return fail(e);
  }
}

/** A hidden copy, to start a similar plan from. */
export async function duplicatePlan(id: string): Promise<PlansResult> {
  await requireAdmin();
  try {
    const plan = await getPlanById(id);
    if (!plan) return gone;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: oldId, created_at, updated_at, ...rest } = plan;
    const max = (await listAllPlans()).reduce((n, p) => Math.max(n, p.sort_order), 0);
    await insertPlan({ ...rest, name: `${plan.name} (copy)`.slice(0, planLimits.name), is_active: false, sort_order: max + 1 });
    return await done(`Copied "${plan.name}". The copy is hidden until you edit and show it.`);
  } catch (e) {
    return fail(e);
  }
}

export async function removePlan(id: string): Promise<PlansResult> {
  await requireAdmin();
  try {
    const plan = await getPlanById(id);
    if (!plan) return gone;
    await deletePlan(id);
    return await done(`Deleted "${plan.insurer} ${plan.name}".`);
  } catch (e) {
    return fail(e);
  }
}
