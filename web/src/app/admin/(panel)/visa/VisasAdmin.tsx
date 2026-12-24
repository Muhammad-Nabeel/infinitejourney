"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { slugify, todayPk } from "@/lib/blog-rules";
import { formatDay } from "@/lib/dates";
import { seoLimits } from "@/lib/seo-copy";
import { customerPrice, lowestPrice, standardVisaDescription, standardVisaTitle, toPublicVisa, visaCurrencies, visaLimits, visaRegions, type VisaCurrency, type VisaRegion, type VisaRow } from "@/lib/visas";
import { MediaUrlInput } from "../media/MediaPicker";
import { inputCls } from "../settings/ui";
import { moveVisa, removeVisa, saveVisa, setVisaActive, type VisasResult } from "./actions";

/*
 * Admin → Visa Settings: the list of visas, and an editor for one visa's prices, page text and FAQs, laid out like
 * Insurance Countries. Amounts, documents and steps are typed as text; the save action checks them.
 */

type OptionDraft = { name: string; currency: VisaCurrency; rate: string; service_charge: string };
type Draft = Omit<VisaRow, "id" | "documents" | "steps" | "options" | "checked_on" | "sort_order" | "revised_on" | "created_at" | "updated_at"> & {
  id: string | null;
  /** One per line. */
  documents: string;
  steps: string;
  options: OptionDraft[];
  checked_on: string;
};

const emptyOption: OptionDraft = { name: "", currency: "PKR", rate: "", service_charge: "" };
const emptyDraft: Draft = {
  id: null,
  slug: "",
  country: "",
  label: "",
  title_name: "",
  region: "asia",
  image: "",
  image_alt: "",
  summary: "",
  documents: "",
  steps: "",
  options: [emptyOption],
  processing: "",
  checked_on: "",
  faqs: [],
  tour_slug: "",
  is_active: false,
  seo_title: "",
  seo_description: "",
};

const str = (n: number | null) => (n === null ? "" : String(n));
const toDraft = (v: VisaRow): Draft => ({
  id: v.id,
  slug: v.slug,
  country: v.country,
  label: v.label,
  title_name: v.title_name,
  region: v.region,
  image: v.image,
  image_alt: v.image_alt,
  summary: v.summary,
  documents: v.documents.join("\n"),
  steps: v.steps.join("\n"),
  options: v.options.map((o) => ({ ...o, rate: str(o.rate), service_charge: str(o.service_charge) })),
  processing: v.processing,
  checked_on: v.checked_on ?? "",
  faqs: v.faqs,
  tour_slug: v.tour_slug,
  is_active: v.is_active,
  seo_title: v.seo_title,
  seo_description: v.seo_description,
});
/** What the server action receives. */
const toInput = (d: Draft) => ({ ...d, documents: d.documents.split("\n"), steps: d.steps.split("\n") });

const money = (n: number, currency: string) => `${currency} ${n.toLocaleString("en-PK")}`;
const typed = (s: string) => (/^[\d,\s]*\d[\d,\s]*$/.test(s) ? Number(s.replace(/[,\s]/g, "")) : null);

const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
const labelCls = "text-xs font-semibold text-slate-600";
const iconBtn = "inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";
const addBtn = "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline";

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

/** "From PKR 16,500", "On request" or "—" for the list. */
function priceSummary(v: VisaRow) {
  if (!v.options.length) return "—";
  const pub = toPublicVisa(v).options;
  const low = lowestPrice(pub);
  return low ? `${pub.length > 1 ? "From " : ""}${money(low.price, low.currency)}` : pub.length ? "Two currencies" : "On request";
}

export function VisasAdmin({ initial, configured, tours }: { initial: VisaRow[]; configured: boolean; tours: { slug: string; name: string }[] }) {
  const [visas, setVisas] = useState(initial);
  const [editing, setEditing] = useState<{ draft: Draft; saved: string; slugTouched: boolean; locked: boolean } | null>(null);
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

  function run(action: () => Promise<VisasResult>, after?: () => void) {
    setError("");
    setMessage("");
    startBusy(async () => {
      const r = await action();
      if (!r.ok) return setError(r.error);
      setVisas(r.visas);
      setMessage(r.message);
      after?.();
    });
  }

  const open = (v: VisaRow | null) => {
    const draft = v ? toDraft(v) : emptyDraft;
    setEditing({ draft, saved: JSON.stringify(draft), slugTouched: Boolean(v), locked: Boolean(v?.revised_on) });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0 });
  };
  const close = () => {
    if (dirty && !confirm("Leave without saving your changes?")) return;
    setEditing(null);
    setError("");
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
    const setOption = (i: number, patch: Partial<OptionDraft>) => set({ options: d.options.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    const setFaq = (i: number, patch: Partial<{ q: string; a: string }>) => set({ faqs: d.faqs.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveVisa(toInput(d)), () => setEditing(null));
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
            <ArrowLeft className="size-4" /> All visas
          </button>
          <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
            {busy ? "Saving…" : d.id ? "Save visa" : "Add visa"}
          </button>
        </div>
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Visa</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Visa name" count={<Count n={d.label.length} max={visaLimits.label} />} hint="The page title and the name on the card, e.g. Thailand visit visa.">
              <input value={d.label} onChange={(e) => set({ label: e.target.value, ...(editing.slugTouched ? {} : { slug: slugify(e.target.value) }) })} className={inputCls} required />
            </Field>
            <Field label="Address" hint={editing.locked ? "Locked: this visa has been live." : `/visa/${d.slug || "…"}`}>
              <input
                value={d.slug}
                disabled={editing.locked}
                onChange={(e) => {
                  setEditing((x) => (x ? { ...x, slugTouched: true } : x));
                  set({ slug: e.target.value.toLowerCase() });
                }}
                className={`${inputCls} disabled:bg-slate-50`}
                required
              />
            </Field>
            <Field label="Country" hint="Flight pages to this country link here.">
              <input value={d.country} onChange={(e) => set({ country: e.target.value })} className={inputCls} required />
            </Field>
            <Field label="Short name" hint={`Google title: "${standardVisaTitle(d.title_name || d.country || "…")}"`}>
              <input value={d.title_name} onChange={(e) => set({ title_name: e.target.value })} placeholder={d.country} className={inputCls} />
            </Field>
            <Field label="Region" hint="The group it is listed under on /visa.">
              <select value={d.region} onChange={(e) => set({ region: e.target.value as VisaRegion })} className={inputCls}>
                {visaRegions.map((r) => (
                  <option key={r.key} value={r.key}>{r.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Related tour (optional)">
              <select value={d.tour_slug} onChange={(e) => set({ tour_slug: e.target.value })} className={inputCls}>
                <option value="">None</option>
                {tours.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.name}</option>
                ))}
              </select>
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>Photo (optional)</span>
              <MediaUrlInput value={d.image} onChange={(image) => set({ image })} ariaLabel="Photo" />
            </div>
            <Field label="Photo description (alt text)" count={<Count n={d.image_alt.length} max={visaLimits.imageAlt} />} hint="Empty = the country.">
              <input value={d.image_alt} onChange={(e) => set({ image_alt: e.target.value })} placeholder={d.country} className={inputCls} />
            </Field>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Shown on the website (needs a summary, documents and steps)
            </label>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Visa types and prices</h2>
          <p className="mt-1 text-sm text-slate-600">
            Per person. Customers see only the last column. Our rate and the service charge stay in admin; leave the service charge empty to show the fee as on request.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="text-start text-slate-600">
                <tr>
                  <th className="pb-2 pe-2 text-start text-xs font-semibold">Visa type</th>
                  <th className="w-24 pb-2 pe-2 text-start text-xs font-semibold">Currency</th>
                  <th className="w-32 pb-2 pe-2 text-start text-xs font-semibold">Our rate (B2B)</th>
                  <th className="w-32 pb-2 pe-2 text-start text-xs font-semibold">Service charge</th>
                  <th className="w-32 pb-2 pe-2 text-start text-xs font-semibold">Customer pays</th>
                  <th className="w-8 pb-2"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {d.options.map((o, i) => {
                  const total = customerPrice({ rate: typed(o.rate), service_charge: typed(o.service_charge) });
                  return (
                    <tr key={i}>
                      <td className="py-1 pe-2"><input value={o.name} onChange={(e) => setOption(i, { name: e.target.value })} placeholder="E-visa" aria-label={`Visa type ${i + 1}`} className={inputCls} /></td>
                      <td className="py-1 pe-2">
                        <select value={o.currency} onChange={(e) => setOption(i, { currency: e.target.value as VisaCurrency })} aria-label={`Currency ${i + 1}`} className={inputCls}>
                          {visaCurrencies.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </td>
                      <td className="py-1 pe-2"><input value={o.rate} inputMode="numeric" onChange={(e) => setOption(i, { rate: e.target.value })} aria-label={`Our rate ${i + 1}`} className={inputCls} /></td>
                      <td className="py-1 pe-2"><input value={o.service_charge} inputMode="numeric" onChange={(e) => setOption(i, { service_charge: e.target.value })} aria-label={`Service charge ${i + 1}`} className={inputCls} /></td>
                      <td className="py-1 pe-2 font-semibold text-navy-900">{total === null ? <span className="font-normal text-slate-500">On request</span> : money(total, o.currency)}</td>
                      <td className="py-1">
                        <button type="button" onClick={() => set({ options: d.options.filter((_, j) => j !== i) })} className={iconBtn} aria-label={`Remove visa type ${i + 1}`}><X className="size-4" /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {d.options.length < visaLimits.options ? (
            <button type="button" onClick={() => set({ options: [...d.options, emptyOption] })} className={addBtn}><Plus className="size-4" /> Add a visa type</button>
          ) : null}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Processing time" count={<Count n={d.processing.length} max={visaLimits.processing} />} hint="Only a time you have confirmed. Empty = we confirm it when they apply.">
              <input value={d.processing} onChange={(e) => set({ processing: e.target.value })} placeholder="5 to 7 working days" className={inputCls} />
            </Field>
            <Field label="Prices and processing time checked on" hint="Shown next to them on the page.">
              <input type="date" max={todayPk()} value={d.checked_on} onChange={(e) => set({ checked_on: e.target.value })} className={inputCls} />
            </Field>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Page text</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Summary (under the title)" count={<Count n={d.summary.length} max={visaLimits.summary} />} hint="The first sentence is also the text on the visa's card.">
              <textarea value={d.summary} onChange={(e) => set({ summary: e.target.value })} rows={3} className={inputCls} />
            </Field>
            <Field label="Documents" hint="One per line.">
              <textarea value={d.documents} onChange={(e) => set({ documents: e.target.value })} rows={7} className={inputCls} />
            </Field>
            <Field label="Steps (how it works)" hint="One per line, in order.">
              <textarea value={d.steps} onChange={(e) => set({ steps: e.target.value })} rows={5} className={inputCls} />
            </Field>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>FAQs</h2>
          <ul className="mt-4 space-y-3">
            {d.faqs.map((f, i) => (
              <li key={i} className="flex gap-2">
                <div className="grid flex-1 gap-2">
                  <input value={f.q} onChange={(e) => setFaq(i, { q: e.target.value })} placeholder="Question" aria-label={`Question ${i + 1}`} className={inputCls} />
                  <textarea value={f.a} onChange={(e) => setFaq(i, { a: e.target.value })} rows={2} placeholder="Answer" aria-label={`Answer ${i + 1}`} className={inputCls} />
                </div>
                <button type="button" onClick={() => set({ faqs: d.faqs.filter((_, j) => j !== i) })} className={iconBtn} aria-label={`Remove question ${i + 1}`}><X className="size-4" /></button>
              </li>
            ))}
          </ul>
          {d.faqs.length < visaLimits.faqs ? (
            <button type="button" onClick={() => set({ faqs: [...d.faqs, { q: "", a: "" }] })} className={addBtn}><Plus className="size-4" /> Add a question</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Search</h2>
          <div className="mt-4 grid gap-4">
            <Field label="SEO title" count={<Count n={d.seo_title.length} max={seoLimits.title} />} hint='Empty = the standard title; " | Infinite Journey" is added when it fits.'>
              <input value={d.seo_title} onChange={(e) => set({ seo_title: e.target.value })} placeholder={standardVisaTitle(d.title_name || d.country || "…")} className={inputCls} />
            </Field>
            <Field label="SEO description" count={<Count n={d.seo_description.length} max={seoLimits.descriptionMax} min={seoLimits.descriptionMin} />} hint="Empty = the standard description.">
              <textarea value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} rows={3} placeholder={standardVisaDescription(d.label || "…")} className={inputCls} />
            </Field>
          </div>
        </section>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{visas.length} visas, {visas.filter((v) => v.is_active).length} shown on the website.</p>
        <button type="button" onClick={() => open(null)} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add visa
        </button>
      </div>
      {notice}
      {visas.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Visa</th>
                <th className="px-4 py-3 text-start font-semibold">Region</th>
                <th className="px-4 py-3 text-start font-semibold">Customer price</th>
                <th className="px-4 py-3 text-start font-semibold">Last updated</th>
                <th className="px-4 py-3 text-center font-semibold">Shown</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visas.map((v, i) => (
                <tr key={v.id} className={v.is_active ? "" : "bg-slate-50 text-slate-500"}>
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => open(v)} className="text-start font-semibold text-navy-900 hover:underline">{v.label}</button>
                    <span className="block text-xs text-slate-500">/visa/{v.slug}</span>
                  </td>
                  <td className="px-4 py-2.5">{visaRegions.find((r) => r.key === v.region)?.title}</td>
                  <td className="px-4 py-2.5">
                    {priceSummary(v)}
                    {v.options.length ? <span className="block text-xs text-slate-500">{v.options.length} visa type{v.options.length === 1 ? "" : "s"}</span> : null}
                  </td>
                  <td className="px-4 py-2.5">{v.revised_on ? formatDay(v.revised_on, "short") : "Never shown"}</td>
                  <td className="px-4 py-2.5 text-center">
                    <input type="checkbox" checked={v.is_active} disabled={busy} onChange={(e) => { const on = e.target.checked; run(() => setVisaActive(v.id, on)); }} aria-label={`${v.label}: shown`} className="size-4 cursor-pointer accent-brand disabled:cursor-default" />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-0.5">
                      <button type="button" className={iconBtn} disabled={busy || i === 0} onClick={() => run(() => moveVisa(v.id, -1))} aria-label={`Move ${v.label} up`}><ArrowUp className="size-4" /></button>
                      <button type="button" className={iconBtn} disabled={busy || i === visas.length - 1} onClick={() => run(() => moveVisa(v.id, 1))} aria-label={`Move ${v.label} down`}><ArrowDown className="size-4" /></button>
                      {v.is_active ? <a href={`/visa/${v.slug}`} target="_blank" rel="noopener" className={iconBtn} aria-label={`View ${v.label}`}><ExternalLink className="size-4" /></a> : null}
                      <button type="button" className={iconBtn} disabled={busy} onClick={() => open(v)} aria-label={`Edit ${v.label}`}><Pencil className="size-4" /></button>
                      <button type="button" className={`${iconBtn} hover:text-red-700`} disabled={busy} onClick={() => confirm(`Delete ${v.label}? Its page and text are gone for good. Unticking "Shown" keeps them.`) && run(() => removeVisa(v.id))} aria-label={`Delete ${v.label}`}>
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
        <p className={cardCls}>No visas yet. Add the first one.</p>
      ) : null}
    </div>
  );
}
