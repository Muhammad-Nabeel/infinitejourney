"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { ArrowLeft, Download, ExternalLink, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { countrySlug, insuranceRegions, regionLabel, regionForCountry, type InsuranceCountry, type InsuranceRegion } from "@/lib/insurance";
import { countryLimits, defaultDescription, defaultFaqs, defaultIntro, defaultRequirements, defaultTitle } from "@/lib/insurance-country-content";
import { seoLimits } from "@/lib/seo-copy";
import { inputCls } from "../settings/ui";
import { importDefaultCountries, removeCountry, saveCountry, setCountryFlag, type CountriesResult } from "./actions";

/*
 * Admin → Insurance Countries, as EasyTrip's (travel-app/src/app/admin/insurance-countries/page.tsx): the list with
 * search, region filter and quick switches, and an editor for one country's page. Text left empty is filled from
 * the standard copy (shown greyed in each empty field), so a country works before anyone writes for it.
 */

type Draft = Omit<InsuranceCountry, "created_at" | "updated_at" | "revised_at">;

const emptyDraft: Draft = {
  code: "",
  name: "",
  slug: "",
  region: "world",
  is_active: true,
  indexable: false,
  is_popular: false,
  seo_title: "",
  seo_description: "",
  intro: "",
  requirements: "",
  details: "",
  faqs: [],
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const toDraft = ({ created_at, updated_at, revised_at, ...c }: InsuranceCountry): Draft => c;

const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
const labelCls = "text-xs font-semibold text-slate-600";
const iconBtn = "inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";

function Count({ n, max, min }: { n: number; max: number; min?: number }) {
  const ok = n <= max && (min === undefined || n === 0 || n >= min);
  return <span className={`text-xs ${ok ? "text-slate-500" : "font-semibold text-red-700"}`}>{n} / {min !== undefined ? `${min}–` : ""}{max}</span>;
}

function Field({ label, count, hint, children, wide }: { label: string; count?: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={`flex items-center justify-between gap-2 ${labelCls}`}>
        <span>{label}</span>
        {count}
      </span>
      {children}
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

function Switch({ checked, disabled, onChange, label }: { checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} title={label} className="size-4 cursor-pointer accent-brand disabled:cursor-default" />
  );
}

export function CountriesAdmin({ initial, configured }: { initial: InsuranceCountry[]; configured: boolean }) {
  const [countries, setCountries] = useState(initial);
  const [editing, setEditing] = useState<{ draft: Draft; saved: string; isNew: boolean; slugTouched: boolean; locked: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<InsuranceRegion | "all">("all");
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

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => (region === "all" || c.region === region) && (!q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.slug.includes(q)));
  }, [countries, query, region]);

  function run(action: () => Promise<CountriesResult>, after?: () => void) {
    setError("");
    setMessage("");
    startBusy(async () => {
      const r = await action();
      if (!r.ok) return setError(r.error);
      setCountries(r.countries);
      setMessage(r.message);
      after?.();
    });
  }

  const open = (c: InsuranceCountry | null) => {
    const draft = c ? toDraft(c) : emptyDraft;
    setEditing({ draft, saved: JSON.stringify(draft), isNew: !c, slugTouched: Boolean(c), locked: Boolean(c?.indexable) });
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
    const name = d.name || "this country";
    const code = d.code || "XX";
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCountry(d, editing.isNew), () => setEditing(null));
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
            <ArrowLeft className="size-4" /> All countries
          </button>
          <div className="flex items-center gap-3">
            {!editing.isNew && d.is_active ? (
              <a href={`/travel-insurance/${d.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-dark hover:underline">
                View page <ExternalLink className="size-3.5" />
              </a>
            ) : null}
            <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
              {busy ? "Saving…" : editing.isNew ? "Add country" : "Save country"}
            </button>
          </div>
        </div>
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Country</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="ISO code" hint={editing.isNew ? "2 letters, e.g. DE for Germany. It can't be changed later." : "Can't be changed."}>
              <input
                value={d.code}
                disabled={!editing.isNew}
                maxLength={2}
                onChange={(e) => {
                  const c = e.target.value.toUpperCase().replace(/[^A-Z]/g, "");
                  set({ code: c, ...(c.length === 2 ? { region: regionForCountry(c) } : {}) });
                }}
                className={`${inputCls} disabled:bg-slate-50`}
                required
              />
            </Field>
            <Field label="Name" count={<Count n={d.name.length} max={countryLimits.name} />}>
              <input
                value={d.name}
                onChange={(e) => set({ name: e.target.value, ...(editing.slugTouched ? {} : { slug: countrySlug(e.target.value) }) })}
                className={inputCls}
                required
              />
            </Field>
            <Field label="Address" hint={editing.locked ? "Locked: this page has been in Google." : `/travel-insurance/${d.slug || "…"}`}>
              <input
                value={d.slug}
                disabled={editing.locked}
                onChange={(e) => {
                  setEditing((x) => (x ? { ...x, slugTouched: true } : x));
                  set({ slug: e.target.value.toLowerCase() });
                }}
                className={`${inputCls} disabled:bg-slate-50`}
              />
            </Field>
            <Field label="Price region" hint="Decides which plans and prices this country gets.">
              <select value={d.region} onChange={(e) => set({ region: e.target.value as InsuranceRegion })} className={inputCls}>
                {insuranceRegions.map((r) => (
                  <option key={r.code} value={r.code}>{r.label}</option>
                ))}
              </select>
            </Field>
            <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm"><Switch checked={d.is_active} onChange={(v) => set({ is_active: v })} label="Shown" /> Shown (page and search)</label>
              <label className="flex items-center gap-2 text-sm"><Switch checked={d.indexable} onChange={(v) => set({ indexable: v })} label="Show in Google" /> Show in Google (needs its own intro)</label>
              <label className="flex items-center gap-2 text-sm"><Switch checked={d.is_popular} onChange={(v) => set({ is_popular: v })} label="Popular" /> Popular (on the hub and first in the search)</label>
            </div>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Page text</h2>
          <p className="mt-1 text-sm text-slate-600">Plain text: a blank line starts a new paragraph, &quot;## &quot; a sub-heading, &quot;- &quot; a list item. Empty fields use the standard text shown in grey.</p>
          <div className="mt-4 grid gap-4">
            <Field label="Intro (under the title)" count={<Count n={d.intro.length} max={countryLimits.intro} min={countryLimits.introMin} />} hint="Write this one yourself before showing the page in Google.">
              <textarea value={d.intro} onChange={(e) => set({ intro: e.target.value })} rows={3} placeholder={defaultIntro(code, name, d.region)} className={inputCls} />
            </Field>
            <Field label="Insurance requirements" count={<Count n={d.requirements.length} max={countryLimits.text} />}>
              <textarea value={d.requirements} onChange={(e) => set({ requirements: e.target.value })} rows={8} placeholder={defaultRequirements(code, name, d.region)} className={inputCls} />
            </Field>
            <Field label="More details (optional)" count={<Count n={d.details.length} max={countryLimits.text} />} hint="An extra section, e.g. embassy rules or tips. Leave empty to hide.">
              <textarea value={d.details} onChange={(e) => set({ details: e.target.value })} rows={5} className={inputCls} />
            </Field>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>FAQs</h2>
          <p className="mt-1 text-sm text-slate-600">
            {d.faqs.length ? "These replace the standard questions." : `With none, the page shows ${defaultFaqs(code, name, d.region).length} standard questions.`}{" "}
            {!d.faqs.length ? (
              <button type="button" onClick={() => set({ faqs: defaultFaqs(code, name, d.region) })} className="font-semibold text-brand-dark hover:underline">
                Start from the standard questions
              </button>
            ) : null}
          </p>
          <ul className="mt-4 space-y-3">
            {d.faqs.map((f, i) => (
              <li key={i} className="flex gap-2">
                <div className="grid flex-1 gap-2">
                  <input value={f.q} onChange={(e) => set({ faqs: d.faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)) })} placeholder="Question" aria-label={`Question ${i + 1}`} className={inputCls} />
                  <textarea value={f.a} onChange={(e) => set({ faqs: d.faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)) })} rows={2} placeholder="Answer" aria-label={`Answer ${i + 1}`} className={inputCls} />
                </div>
                <button type="button" onClick={() => set({ faqs: d.faqs.filter((_, j) => j !== i) })} className={iconBtn} aria-label={`Remove question ${i + 1}`}>
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          {d.faqs.length < countryLimits.faqs ? (
            <button type="button" onClick={() => set({ faqs: [...d.faqs, { q: "", a: "" }] })} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline">
              <Plus className="size-4" /> Add a question
            </button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Search</h2>
          <div className="mt-4 grid gap-4">
            <Field label="SEO title" count={<Count n={d.seo_title.length} max={seoLimits.title} />} hint='Empty = the standard title; " | Infinite Journey" is added when it fits.'>
              <input value={d.seo_title} onChange={(e) => set({ seo_title: e.target.value })} placeholder={defaultTitle(code, name, d.region)} className={inputCls} />
            </Field>
            <Field label="SEO description" count={<Count n={d.seo_description.length} max={seoLimits.descriptionMax} min={seoLimits.descriptionMin} />} hint="Empty = the standard description. {price} is replaced by the current starting price.">
              <textarea value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} rows={3} placeholder={defaultDescription(code, name, d.region, null)} className={inputCls} />
            </Field>
          </div>
        </section>
      </form>
    );
  }

  const inGoogle = countries.filter((c) => c.is_active && c.indexable).length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or code" aria-label="Search countries" className={`${inputCls} ps-9`} />
        </label>
        <select value={region} onChange={(e) => setRegion(e.target.value as InsuranceRegion | "all")} aria-label="Region" className={`${inputCls} w-auto`}>
          <option value="all">All regions</option>
          {insuranceRegions.map((r) => (
            <option key={r.code} value={r.code}>{r.label}</option>
          ))}
        </select>
        <button type="button" onClick={() => run(importDefaultCountries)} disabled={busy || !configured} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-50">
          <Download className="size-4" /> Add missing countries
        </button>
        <button type="button" onClick={() => open(null)} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add country
        </button>
      </div>
      <p className="text-sm text-slate-600">
        {countries.length} countries, {countries.filter((c) => c.is_active).length} shown, {inGoogle} in Google. Showing {shown.length}.
      </p>
      {notice}
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Country</th>
                <th className="px-4 py-3 text-start font-semibold">Region</th>
                <th className="px-4 py-3 text-center font-semibold">Shown</th>
                <th className="px-4 py-3 text-center font-semibold">In Google</th>
                <th className="px-4 py-3 text-center font-semibold">Popular</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((c) => (
                <tr key={c.code} className={c.is_active ? "" : "bg-slate-50 text-slate-500"}>
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => open(c)} className="font-semibold text-navy-900 hover:underline">{c.name}</button>
                    <span className="block text-xs text-slate-500">
                      {c.code} · /travel-insurance/{c.slug}
                      {c.intro ? "" : " · standard intro"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">{regionLabel(c.region)}</td>
                  <td className="px-4 py-2.5 text-center"><Switch checked={c.is_active} disabled={busy} onChange={(v) => run(() => setCountryFlag(c.code, "is_active", v))} label={`${c.name}: shown`} /></td>
                  <td className="px-4 py-2.5 text-center"><Switch checked={c.indexable} disabled={busy} onChange={(v) => run(() => setCountryFlag(c.code, "indexable", v))} label={`${c.name}: in Google`} /></td>
                  <td className="px-4 py-2.5 text-center"><Switch checked={c.is_popular} disabled={busy} onChange={(v) => run(() => setCountryFlag(c.code, "is_popular", v))} label={`${c.name}: popular`} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-0.5">
                      <button type="button" className={iconBtn} disabled={busy} onClick={() => open(c)} aria-label={`Edit ${c.name}`}><Pencil className="size-4" /></button>
                      <button type="button" className={`${iconBtn} hover:text-red-700`} disabled={busy} onClick={() => confirm(`Delete ${c.name}? Its page goes away. Unticking "Shown" keeps its text.`) && run(() => removeCountry(c.code))} aria-label={`Delete ${c.name}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : configured ? (
        <p className={cardCls}>{countries.length ? "No country matches." : 'No countries yet. Use "Add missing countries" to load the starting list.'}</p>
      ) : null}
    </div>
  );
}
