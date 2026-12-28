"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Copy, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { ageBands, defaultAgeLoadings, insuranceDurations, insuranceRegions, MAX_DISCOUNT, money, planLimits, regionLabel, type InsurancePlan, type InsuranceRegion } from "@/lib/insurance";
import { MediaUrlInput } from "../media/MediaPicker";
import { inputCls } from "../settings/ui";
import { duplicatePlan, movePlan, removePlan, savePlan, setPlanActive, type PlansResult } from "./actions";

/*
 * Admin → Insurance Plans, laid out like EasyTrip's (travel-app/src/app/admin/insurance-plans/page.tsx): the list of
 * plans, and an editor for one plan with its price grid. Prices are typed as on the insurer's sheet (before any
 * discount); an empty cell means the plan isn't sold for that length.
 */

type Cell = { individual: string; family: string };
type Draft = {
  id: string | null;
  insurer: string;
  name: string;
  regions: InsuranceRegion[];
  coverage: string;
  currency: string;
  prices: Record<string, Cell>;
  age_loadings: Record<string, string>;
  features: { label: string; value: string }[];
  discount_percent: string;
  insurer_logo: string;
  insurer_logo_alt: string;
  note: string;
  is_active: boolean;
  sort_order: string;
};

const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

const emptyDraft = (insurer = ""): Draft => ({
  id: null,
  insurer,
  name: "",
  regions: [],
  coverage: "",
  currency: "PKR",
  prices: Object.fromEntries(insuranceDurations.map((d) => [d.code, { individual: "", family: "" }])),
  age_loadings: Object.fromEntries(ageBands.map((b) => [b.code, str(defaultAgeLoadings[b.code])])),
  features: [],
  discount_percent: "0",
  insurer_logo: "",
  insurer_logo_alt: "",
  note: "",
  is_active: true,
  sort_order: "0",
});

const toDraft = (p: InsurancePlan): Draft => ({
  id: p.id,
  insurer: p.insurer,
  name: p.name,
  regions: p.regions,
  coverage: p.coverage,
  currency: p.currency,
  prices: Object.fromEntries(
    insuranceDurations.map((d) => {
      const row = p.prices.find((x) => x.duration === d.code);
      return [d.code, { individual: str(row?.individual), family: str(row?.family) }];
    }),
  ),
  age_loadings: Object.fromEntries(ageBands.map((b) => [b.code, str(p.age_loadings[b.code])])),
  features: p.features,
  discount_percent: String(p.discount_percent),
  insurer_logo: p.insurer_logo,
  insurer_logo_alt: p.insurer_logo_alt,
  note: p.note,
  is_active: p.is_active,
  sort_order: String(p.sort_order),
});

/** What the server action receives. */
const toInput = (d: Draft) => ({
  ...d,
  prices: insuranceDurations.map((x) => ({ duration: x.code, ...d.prices[x.code] })),
});

const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
const labelCls = "text-xs font-semibold text-slate-600";
const iconBtn = "inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";

function Field({ label, hint, children, wide }: { label: string; hint?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={labelCls}>{label}</span>
      {children}
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function PlansAdmin({ initial, configured }: { initial: InsurancePlan[]; configured: boolean }) {
  const [plans, setPlans] = useState(initial);
  const [editing, setEditing] = useState<{ draft: Draft; saved: string } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, startBusy] = useTransition();
  const dirty = editing ? JSON.stringify(editing.draft) !== editing.saved : false;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function run(action: () => Promise<PlansResult>, after?: () => void) {
    setError("");
    setMessage("");
    startBusy(async () => {
      const r = await action();
      if (!r.ok) return setError(r.error);
      setPlans(r.plans);
      setMessage(r.message);
      after?.();
    });
  }

  const open = (d: Draft) => {
    setEditing({ draft: d, saved: JSON.stringify(d) });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0 });
  };
  const close = () => {
    if (dirty && !confirm("Leave without saving your changes?")) return;
    setEditing(null);
  };
  const set = (patch: Partial<Draft>) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, ...patch } } : e));

  const notice = (
    <>
      {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200">{error}</p> : null}
      {message ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800 ring-1 ring-green-200">{message}</p> : null}
    </>
  );

  if (editing) {
    const d = editing.draft;
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePlan(toInput(d)), () => setEditing(null));
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
            <ArrowLeft className="size-4" /> All plans
          </button>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Show on the website
            </label>
            <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
              {busy ? "Saving…" : d.id ? "Save plan" : "Add plan"}
            </button>
          </div>
        </div>
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Plan</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Insurance company">
              <input value={d.insurer} onChange={(e) => set({ insurer: e.target.value })} maxLength={planLimits.insurer} className={inputCls} placeholder="United Insurance" required />
            </Field>
            <Field label="Plan name" hint='Shown as "<name> plan", e.g. Gold plan.'>
              <input value={d.name} onChange={(e) => set({ name: e.target.value })} maxLength={planLimits.name} className={inputCls} placeholder="Gold" required />
            </Field>
            <Field label="Medical cover" hint="As visitors read it, e.g. USD 50,000.">
              <input value={d.coverage} onChange={(e) => set({ coverage: e.target.value })} maxLength={planLimits.coverage} className={inputCls} placeholder="USD 50,000" required />
            </Field>
            <Field label="Currency of the prices" hint="PKR prices follow the site's currency switcher.">
              <input value={d.currency} onChange={(e) => set({ currency: e.target.value.toUpperCase() })} maxLength={3} className={inputCls} />
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className={labelCls}>Regions this plan covers</legend>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {insuranceRegions.map((r) => (
                  <label key={r.code} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={d.regions.includes(r.code)}
                      onChange={(e) => set({ regions: e.target.checked ? [...d.regions, r.code] : d.regions.filter((x) => x !== r.code) })}
                      className="size-4 accent-brand"
                    />
                    {r.label}
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">A worldwide plan covers all three. Each country belongs to one region (Admin → Insurance Countries).</p>
            </fieldset>
            <Field label="Note under the plan name (optional)" hint="E.g. Rest of the world (not USA, Canada, Turkey or Australia). Leave empty to hide." wide>
              <input value={d.note} onChange={(e) => set({ note: e.target.value })} maxLength={planLimits.note} className={inputCls} />
            </Field>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Prices</h2>
          <p className="mt-1 text-sm text-slate-600">
            As on the insurer&apos;s sheet, before any discount. Individual = per person up to 65; family = one price for a husband, wife and up to 3 children under 18. Leave a cell empty when the plan isn&apos;t sold for
            that length.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="text-slate-600">
                  <th className="pb-2 text-start font-semibold">Trip length</th>
                  <th className="pb-2 text-start font-semibold">Individual ({d.currency || "PKR"})</th>
                  <th className="pb-2 text-start font-semibold">Family ({d.currency || "PKR"})</th>
                </tr>
              </thead>
              <tbody>
                {insuranceDurations.map((x) => (
                  <tr key={x.code}>
                    <th scope="row" className="py-1 pe-3 text-start font-medium whitespace-nowrap">{x.label}</th>
                    {(["individual", "family"] as const).map((k) => (
                      <td key={k} className="py-1 pe-3">
                        <input
                          inputMode="numeric"
                          value={d.prices[x.code][k]}
                          onChange={(e) => set({ prices: { ...d.prices, [x.code]: { ...d.prices[x.code], [k]: e.target.value } } })}
                          aria-label={`${x.label}, ${k} price`}
                          className={`${inputCls} max-w-40`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            {ageBands.map((b) => (
              <Field key={b.code} label={`Extra for ${b.label} (%)`} hint="Empty = not sold to this age.">
                <input inputMode="numeric" value={d.age_loadings[b.code]} onChange={(e) => set({ age_loadings: { ...d.age_loadings, [b.code]: e.target.value } })} className={inputCls} />
              </Field>
            ))}
            <Field label="Discount (%)" hint={`0–${MAX_DISCOUNT}. Shown as "% off", with the sheet price crossed out.`}>
              <input inputMode="numeric" value={d.discount_percent} onChange={(e) => set({ discount_percent: e.target.value })} className={inputCls} />
            </Field>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Features</h2>
          <p className="mt-1 text-sm text-slate-600">What the plan covers, listed on the plan card and in the search results. Leave none to hide the list.</p>
          <ul className="mt-4 space-y-2">
            {d.features.map((f, i) => (
              <li key={i} className="flex gap-2">
                <input value={f.label} onChange={(e) => set({ features: d.features.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} maxLength={planLimits.featureLabel} placeholder="Medical cover" aria-label={`Feature ${i + 1} name`} className={`${inputCls} max-w-56`} />
                <input value={f.value} onChange={(e) => set({ features: d.features.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} maxLength={planLimits.featureValue} placeholder="Up to USD 50,000 (optional)" aria-label={`Feature ${i + 1} value`} className={inputCls} />
                <button type="button" onClick={() => set({ features: d.features.filter((_, j) => j !== i) })} className={iconBtn} aria-label={`Remove feature ${i + 1}`}>
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          {d.features.length < planLimits.features ? (
            <button type="button" onClick={() => set({ features: [...d.features, { label: "", value: "" }] })} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline">
              <Plus className="size-4" /> Add a feature
            </button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Insurer logo (optional)</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Logo" hint="Shown on the plan card. Leave empty for none.">
              <MediaUrlInput value={d.insurer_logo} onChange={(v) => set({ insurer_logo: v })} folder="general" ariaLabel="Insurer logo" />
            </Field>
            <Field label="Logo description (alt text)" hint="Required with a logo, e.g. United Insurance logo.">
              <input value={d.insurer_logo_alt} onChange={(e) => set({ insurer_logo_alt: e.target.value })} maxLength={planLimits.logoAlt} className={inputCls} />
            </Field>
          </div>
        </section>
      </form>
    );
  }

  const insurer = plans[0]?.insurer ?? "";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {plans.length} plan{plans.length === 1 ? "" : "s"}, {plans.filter((p) => p.is_active).length} shown. The search lists them cheapest first; this order is used on /travel-insurance.
        </p>
        <button type="button" onClick={() => open(emptyDraft(insurer))} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add plan
        </button>
      </div>
      {notice}
      {plans.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Plan</th>
                <th className="px-4 py-3 text-start font-semibold">Cover</th>
                <th className="px-4 py-3 text-start font-semibold">Regions</th>
                <th className="px-4 py-3 text-end font-semibold">7 days / 1 year</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plans.map((p, i) => {
                const first = p.prices[0];
                const year = p.prices.find((x) => x.duration === "1Y");
                return (
                  <tr key={p.id} className={p.is_active ? "" : "bg-slate-50 text-slate-500"}>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => open(toDraft(p))} className="font-semibold text-navy-900 hover:underline">
                        {p.name}
                      </button>
                      <span className="block text-xs text-slate-500">
                        {p.insurer}
                        {p.discount_percent ? ` · ${p.discount_percent}% off` : ""}
                        {p.is_active ? "" : " · Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{p.coverage}</td>
                    <td className="px-4 py-3">{p.regions.map(regionLabel).join(", ")}</td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      {first?.individual ? money(first.individual, p.currency) : "—"} / {year?.individual ? money(year.individual, p.currency) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-0.5">
                        <button type="button" className={iconBtn} disabled={busy || i === 0} onClick={() => run(() => movePlan(p.id, -1))} aria-label={`Move ${p.name} up`}>
                          <ArrowUp className="size-4" />
                        </button>
                        <button type="button" className={iconBtn} disabled={busy || i === plans.length - 1} onClick={() => run(() => movePlan(p.id, 1))} aria-label={`Move ${p.name} down`}>
                          <ArrowDown className="size-4" />
                        </button>
                        <button type="button" className={iconBtn} disabled={busy} onClick={() => run(() => setPlanActive(p.id, !p.is_active))} aria-label={p.is_active ? `Hide ${p.name}` : `Show ${p.name}`} title={p.is_active ? "Hide from the website" : "Show on the website"}>
                          {p.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                        </button>
                        <button type="button" className={iconBtn} disabled={busy} onClick={() => open(toDraft(p))} aria-label={`Edit ${p.name}`}>
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" className={iconBtn} disabled={busy} onClick={() => run(() => duplicatePlan(p.id))} aria-label={`Copy ${p.name}`} title="Copy">
                          <Copy className="size-4" />
                        </button>
                        <button
                          type="button"
                          className={`${iconBtn} hover:text-red-700`}
                          disabled={busy}
                          onClick={() => confirm(`Delete the ${p.insurer} ${p.name} plan? Hiding it keeps its prices.`) && run(() => removePlan(p.id))}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : configured ? (
        <p className={cardCls}>No plans yet. Add the first one, or run supabase/insurance-seed.sql to load the United Insurance price sheet.</p>
      ) : null}
    </div>
  );
}
