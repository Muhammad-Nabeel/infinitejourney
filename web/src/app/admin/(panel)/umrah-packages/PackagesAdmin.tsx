"use client";

import { ArrowDown, ArrowUp, Copy, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/blog-rules";
import { formatDay } from "@/lib/dates";
import { packageLimits as L, packagePath, sharings, standardHighlights, standardTitle, starBadge, type UmrahPackageRow } from "@/lib/umrah-packages";
import {
  cardCls, Count, EditorBar, FaqsSection, Field, headCls, HotelsSection, iconBtn, IncludedSection, notCopied, PhotosSection, pkr, PlanSection, PriceSection, SeoFields, split, toInput,
  toPackageDraft, usePackages, type PackageDraft,
} from "../package-editor";
import { inputCls } from "../settings/ui";
import { movePackage, removePackage, savePackage, setPackageActive } from "./actions";

/* Admin → Umrah Packages: the list of packages, and an editor for one, laid out like Visa Settings. */

type Draft = PackageDraft & Pick<UmrahPackageRow, "kind" | "badge" | "distance"> & { stars: string };

const emptyDraft: Draft = {
  id: null,
  kind: "umrah",
  slug: "",
  name: "",
  title: "",
  badge: "",
  stars: "4",
  distance: "",
  summary: "",
  images: [{ src: "", alt: "" }],
  highlights: "",
  nights: "14",
  hotels: [
    { city: "Makkah", nights: "7", level: "" },
    { city: "Madinah", nights: "7", level: "" },
  ],
  includes: "",
  excludes: "",
  itinerary: [],
  departures: [],
  price_pkr: "",
  sharing: "quad",
  checked_on: "",
  faqs: [],
  is_active: false,
  seo_title: "",
  seo_description: "",
};

const toDraft = (p: UmrahPackageRow): Draft => ({ ...toPackageDraft(p), kind: p.kind, badge: p.badge, stars: p.stars === null ? "" : String(p.stars), distance: p.distance });
/** A new, hidden package with everything but the name, address, price and dates of an existing one. */
const copyOf = (p: UmrahPackageRow): Draft => ({ ...toDraft(p), ...notCopied });

export function PackagesAdmin({ initial, configured }: { initial: UmrahPackageRow[]; configured: boolean }) {
  const { rows: packages, editing, busy, run, open, close, saved, set, setSlug, notice } = usePackages<UmrahPackageRow, Draft>(initial);

  if (editing) {
    const d = editing.draft;
    const hajj = d.kind === "hajj";
    const parts = { kind: d.kind, name: d.name || "…", nights: Number(d.nights) || 0, stars: Number(d.stars) || null };
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePackage(toInput(d)), saved);
        }}
      >
        <EditorBar what="package" isNew={!d.id} busy={busy} configured={configured} onClose={close} />
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Package</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Package name" count={<Count n={d.name.length} max={L.name} />} hint="The name on the card, e.g. 10-Day Umrah.">
              <input value={d.name} onChange={(e) => set({ name: e.target.value, ...(editing.slugTouched ? {} : { slug: e.target.value.trim() ? slugify(`${e.target.value} package`) : "" }) })} className={inputCls} required />
            </Field>
            <Field label="Address" hint={hajj ? "The Hajj package is always at /hajj-packages." : editing.locked ? "Locked: this package has been live." : `/umrah-packages/${d.slug || "…"}`}>
              <input
                value={hajj ? "hajj-packages" : d.slug}
                disabled={hajj || editing.locked}
                onChange={(e) => setSlug(e.target.value)}
                className={`${inputCls} disabled:bg-slate-50`}
                required
              />
            </Field>
            <Field label="Page title" count={<Count n={d.title.length} max={L.title} />} hint="Empty = the standard title.">
              <input value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={standardTitle(parts)} className={inputCls} />
            </Field>
            <Field label="Label on the photo" count={<Count n={d.badge.length} max={L.badge} />} hint="Empty = the star level.">
              <input value={d.badge} onChange={(e) => set({ badge: e.target.value })} placeholder={starBadge(parts.stars)} className={inputCls} />
            </Field>
            <Field label="Nights">
              <input value={d.nights} inputMode="numeric" onChange={(e) => set({ nights: e.target.value })} className={inputCls} required />
            </Field>
            <Field label="Hotel star level" hint={hajj ? "Leave as Not set for Hajj." : undefined}>
              <select value={d.stars} onChange={(e) => set({ stars: e.target.value })} className={inputCls}>
                <option value="">Not set</option>
                {[3, 4, 5].map((n) => <option key={n} value={n}>{n}-star</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Distance to the Haram (optional)" count={<Count n={d.distance.length} max={L.distance} />}>
                <input value={d.distance} onChange={(e) => set({ distance: e.target.value })} placeholder="Within walking distance of the Haram" className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Summary" count={<Count n={d.summary.length} max={L.summary} />} hint="Under the title, and on the package's card.">
                <textarea value={d.summary} onChange={(e) => set({ summary: e.target.value })} rows={3} className={inputCls} />
              </Field>
            </div>
            {hajj ? null : (
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Shown on the website (needs a summary, what is included and, unless the price has no hotel in it, hotels)
              </label>
            )}
          </div>
        </section>

        <PriceSection d={d} set={set} sharings={sharings} />
        <PhotosSection d={d} set={set} />
        <HotelsSection d={d} set={set} example="4-star within walking distance of the Haram" />
        <IncludedSection d={d} set={set}>
          <Field label="Highlights (optional)" hint="One per line. Empty = the distance and the first three included items.">
            <textarea value={d.highlights} onChange={(e) => set({ highlights: e.target.value })} rows={4} placeholder={standardHighlights({ distance: d.distance, includes: split(d.includes) }).join("\n")} className={inputCls} />
          </Field>
        </IncludedSection>
        <PlanSection d={d} set={set} />
        <FaqsSection d={d} set={set} note={hajj ? undefined : "Only questions about this package. The general Umrah FAQs (Page Content) are added after them."} />

        <section className={cardCls}>
          <h2 className={headCls}>Search</h2>
          {hajj ? (
            <p className="mt-2 text-sm text-slate-600">The Hajj page&apos;s title and description for Google are in Admin → SEO.</p>
          ) : (
            <SeoFields d={d} set={set} title={d.title || standardTitle(parts)} titleHint="Empty = the page title;" descriptionHint="Empty = made from the summary, price and number of nights." />
          )}
        </section>
      </form>
    );
  }

  const umrah = packages.filter((p) => p.kind === "umrah");
  const rows = [...umrah, ...packages.filter((p) => p.kind === "hajj")];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{umrah.length} Umrah package{umrah.length === 1 ? "" : "s"}, {umrah.filter((p) => p.is_active).length} shown on the website.</p>
        <button type="button" onClick={() => open(emptyDraft)} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add package
        </button>
      </div>
      {notice}
      {rows.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Package</th>
                <th className="px-4 py-3 text-start font-semibold">Nights</th>
                <th className="px-4 py-3 text-start font-semibold">Price per person</th>
                <th className="px-4 py-3 text-start font-semibold">Last updated</th>
                <th className="px-4 py-3 text-center font-semibold">Shown</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p, i) => (
                <tr key={p.id} className={p.is_active ? "" : "bg-slate-50 text-slate-500"}>
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => open(toDraft(p), p.was_live)} className="text-start font-semibold text-navy-900 hover:underline">{p.name}</button>
                    <span className="block text-xs text-slate-500">{packagePath(p)}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    {p.nights}
                    {p.stars ? <span className="block text-xs text-slate-500">{p.stars}-star</span> : null}
                  </td>
                  <td className="px-4 py-2.5">
                    {p.price_pkr ? pkr(p.price_pkr) : "On request"}
                    {p.price_pkr && p.checked_on ? <span className="block text-xs text-slate-500">Checked {formatDay(p.checked_on, "short")}</span> : null}
                  </td>
                  <td className="px-4 py-2.5">{p.revised_on ? formatDay(p.revised_on, "short") : "—"}</td>
                  <td className="px-4 py-2.5 text-center">
                    {p.kind === "hajj" ? (
                      "Always"
                    ) : (
                      <input type="checkbox" checked={p.is_active} disabled={busy} onChange={(e) => { const on = e.target.checked; run(() => setPackageActive(p.id, on)); }} aria-label={`${p.name}: shown`} className="size-4 cursor-pointer accent-brand disabled:cursor-default" />
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-0.5">
                      {p.kind === "umrah" ? (
                        <>
                          <button type="button" className={iconBtn} disabled={busy || i === 0} onClick={() => run(() => movePackage(p.id, -1))} aria-label={`Move ${p.name} up`}><ArrowUp className="size-4" /></button>
                          <button type="button" className={iconBtn} disabled={busy || i === umrah.length - 1} onClick={() => run(() => movePackage(p.id, 1))} aria-label={`Move ${p.name} down`}><ArrowDown className="size-4" /></button>
                        </>
                      ) : null}
                      {p.is_active ? <a href={packagePath(p)} target="_blank" rel="noopener" className={iconBtn} aria-label={`View ${p.name}`}><ExternalLink className="size-4" /></a> : null}
                      {p.kind === "umrah" ? <button type="button" className={iconBtn} disabled={busy} onClick={() => open(copyOf(p))} aria-label={`Copy ${p.name} to a new package`}><Copy className="size-4" /></button> : null}
                      <button type="button" className={iconBtn} disabled={busy} onClick={() => open(toDraft(p), p.was_live)} aria-label={`Edit ${p.name}`}><Pencil className="size-4" /></button>
                      {p.kind === "umrah" ? (
                        <button type="button" className={`${iconBtn} hover:text-red-700`} disabled={busy} onClick={() => confirm(`Delete ${p.name}? Its page and text are gone for good. Unticking "Shown" keeps them.`) && run(() => removePackage(p.id))} aria-label={`Delete ${p.name}`}>
                          <Trash2 className="size-4" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : configured ? (
        <p className={cardCls}>No packages yet. Add the first one.</p>
      ) : null}
    </div>
  );
}
