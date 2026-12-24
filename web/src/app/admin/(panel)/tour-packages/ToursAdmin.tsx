"use client";

import { ArrowDown, ArrowUp, Copy, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/blog-rules";
import { formatDay } from "@/lib/dates";
import { bestTimeMax, standardTourSeoTitle, standardTourTitle, tourKinds, tourPath, tourSharings, type TourKind, type TourRow } from "@/lib/tours";
import { packageLimits as L } from "@/lib/umrah-packages";
import {
  cardCls, Count, EditorBar, FaqsSection, Field, headCls, HotelsSection, iconBtn, IncludedSection, notCopied, PhotosSection, pkr, PlanSection, PriceSection, SeoFields, toInput, toPackageDraft,
  usePackages, type PackageDraft,
} from "../package-editor";
import { inputCls } from "../settings/ui";
import { moveTour, removeTour, saveTour, setTourActive } from "./actions";

/* Admin → Tour Packages: the list of tours, and an editor for one, laid out like Umrah Packages. */

type Draft = PackageDraft & Pick<TourRow, "kind" | "best_time" | "visa_slug">;

const emptyDraft: Draft = {
  id: null,
  kind: "abroad",
  slug: "",
  name: "",
  title: "",
  summary: "",
  images: [{ src: "", alt: "" }],
  highlights: "",
  best_time: "",
  nights: "",
  hotels: [{ city: "", nights: "", level: "" }],
  includes: "",
  excludes: "",
  itinerary: [],
  departures: [],
  price_pkr: "",
  sharing: "twin",
  checked_on: "",
  visa_slug: "",
  faqs: [],
  is_active: false,
  seo_title: "",
  seo_description: "",
};

const toDraft = (t: TourRow): Draft => ({ ...toPackageDraft(t), kind: t.kind, best_time: t.best_time, visa_slug: t.visa_slug });
/** A new, hidden tour with everything but the name, address, price and dates of an existing one. */
const copyOf = (t: TourRow): Draft => ({ ...toDraft(t), ...notCopied });
const inPakistan = (t: { kind: TourKind }) => t.kind === "pakistan";

export function ToursAdmin({ initial, configured, visas }: { initial: TourRow[]; configured: boolean; visas: { slug: string; name: string }[] }) {
  const { rows: tours, editing, busy, run, open, close, saved, set, setSlug, notice } = usePackages<TourRow, Draft>(initial);

  if (editing) {
    const d = editing.draft;
    const parts = { kind: d.kind, name: d.name || "…" };
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveTour(toInput(d)), saved);
        }}
      >
        <EditorBar what="tour" isNew={!d.id} busy={busy} configured={configured} onClose={close} />
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Tour</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Tour name" count={<Count n={d.name.length} max={L.name} />} hint="The name on the card, e.g. Turkey.">
              <input value={d.name} onChange={(e) => set({ name: e.target.value, ...(editing.slugTouched ? {} : { slug: slugify(e.target.value) }) })} className={inputCls} required />
            </Field>
            <Field label="Type">
              <select value={d.kind} onChange={(e) => set({ kind: e.target.value as TourKind })} className={inputCls}>
                {/* A tour that has been live keeps its address, so it can't move in or out of /tours/pakistan */}
                {tourKinds.map((k) => <option key={k.key} value={k.key} disabled={editing.locked && (k.key === "pakistan") !== inPakistan(d)}>{k.label}</option>)}
              </select>
            </Field>
            <Field label="Address" hint={editing.locked ? "Locked: this tour has been live." : tourPath({ kind: d.kind, slug: d.slug || "…" })}>
              <input value={d.slug} disabled={editing.locked} onChange={(e) => setSlug(e.target.value)} className={`${inputCls} disabled:bg-slate-50`} required />
            </Field>
            <Field label="Page title" count={<Count n={d.title.length} max={L.title} />} hint="Empty = the standard title.">
              <input value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={standardTourTitle(parts)} className={inputCls} />
            </Field>
            <Field label="Nights">
              <input value={d.nights} inputMode="numeric" onChange={(e) => set({ nights: e.target.value })} className={inputCls} required />
            </Field>
            <Field label="Best time to go" count={<Count n={d.best_time.length} max={bestTimeMax} />}>
              <input value={d.best_time} onChange={(e) => set({ best_time: e.target.value })} placeholder="April to June and September to November" className={inputCls} />
            </Field>
            <Field label="Visa page (optional)" hint="Linked from the tour while that visa is shown.">
              <select value={d.visa_slug} onChange={(e) => set({ visa_slug: e.target.value })} className={inputCls}>
                <option value="">None</option>
                {visas.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Summary" count={<Count n={d.summary.length} max={L.summary} />} hint="Under the title, and on the tour's card.">
                <textarea value={d.summary} onChange={(e) => set({ summary: e.target.value })} rows={3} className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Highlights" hint={`The main places and activities, one per line, up to ${L.highlights}.`}>
                <textarea value={d.highlights} onChange={(e) => set({ highlights: e.target.value })} rows={5} className={inputCls} />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Shown on the website (needs a summary, highlights and best time; a tour abroad also hotels and what is
              included)
            </label>
          </div>
        </section>

        <PriceSection d={d} set={set} sharings={tourSharings} />
        <PhotosSection d={d} set={set} />
        <HotelsSection d={d} set={set} example="4-star in the city centre" />
        <IncludedSection d={d} set={set} />
        <PlanSection d={d} set={set} />
        <FaqsSection d={d} set={set} />

        <section className={cardCls}>
          <h2 className={headCls}>Search</h2>
          <SeoFields d={d} set={set} title={d.title || standardTourSeoTitle(parts)} titleHint="Empty = the title shown in grey;" descriptionHint="Empty = made from the summary." />
        </section>
      </form>
    );
  }

  const abroad = tours.filter((t) => !inPakistan(t));
  const pakistan = tours.filter(inPakistan);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{abroad.length} tours abroad and {pakistan.length} in northern Pakistan, {tours.filter((t) => t.is_active).length} shown on the website.</p>
        <button type="button" onClick={() => open(emptyDraft)} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add tour
        </button>
      </div>
      {notice}
      {tours.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Tour</th>
                <th className="px-4 py-3 text-start font-semibold">Type</th>
                <th className="px-4 py-3 text-start font-semibold">Nights</th>
                <th className="px-4 py-3 text-start font-semibold">Price per person</th>
                <th className="px-4 py-3 text-start font-semibold">Last updated</th>
                <th className="px-4 py-3 text-center font-semibold">Shown</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[abroad, pakistan].flatMap((group) =>
                group.map((t, i) => (
                  <tr key={t.id} className={t.is_active ? "" : "bg-slate-50 text-slate-500"}>
                    <td className="px-4 py-2.5">
                      <button type="button" onClick={() => open(toDraft(t), t.was_live)} className="text-start font-semibold text-navy-900 hover:underline">{t.name}</button>
                      <span className="block text-xs text-slate-500">{tourPath(t)}</span>
                    </td>
                    <td className="px-4 py-2.5">{tourKinds.find((k) => k.key === t.kind)!.label}</td>
                    <td className="px-4 py-2.5">{t.nights}</td>
                    <td className="px-4 py-2.5">
                      {t.price_pkr ? pkr(t.price_pkr) : "On request"}
                      {t.price_pkr && t.checked_on ? <span className="block text-xs text-slate-500">Checked {formatDay(t.checked_on, "short")}</span> : null}
                    </td>
                    <td className="px-4 py-2.5">{t.revised_on ? formatDay(t.revised_on, "short") : "—"}</td>
                    <td className="px-4 py-2.5 text-center">
                      <input type="checkbox" checked={t.is_active} disabled={busy} onChange={(e) => { const on = e.target.checked; run(() => setTourActive(t.id, on)); }} aria-label={`${t.name}: shown`} className="size-4 cursor-pointer accent-brand disabled:cursor-default" />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-0.5">
                        <button type="button" className={iconBtn} disabled={busy || i === 0} onClick={() => run(() => moveTour(t.id, -1))} aria-label={`Move ${t.name} up`}><ArrowUp className="size-4" /></button>
                        <button type="button" className={iconBtn} disabled={busy || i === group.length - 1} onClick={() => run(() => moveTour(t.id, 1))} aria-label={`Move ${t.name} down`}><ArrowDown className="size-4" /></button>
                        {t.is_active ? <a href={tourPath(t)} target="_blank" rel="noopener" className={iconBtn} aria-label={`View ${t.name}`}><ExternalLink className="size-4" /></a> : null}
                        <button type="button" className={iconBtn} disabled={busy} onClick={() => open(copyOf(t))} aria-label={`Copy ${t.name} to a new tour`}><Copy className="size-4" /></button>
                        <button type="button" className={iconBtn} disabled={busy} onClick={() => open(toDraft(t), t.was_live)} aria-label={`Edit ${t.name}`}><Pencil className="size-4" /></button>
                        <button type="button" className={`${iconBtn} hover:text-red-700`} disabled={busy} onClick={() => confirm(`Delete ${t.name}? Its page and text are gone for good. Unticking "Shown" keeps them.`) && run(() => removeTour(t.id))} aria-label={`Delete ${t.name}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      ) : configured ? (
        <p className={cardCls}>No tours yet. Add the first one.</p>
      ) : null}
    </div>
  );
}
