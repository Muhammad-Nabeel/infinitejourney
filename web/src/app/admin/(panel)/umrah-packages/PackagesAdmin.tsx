"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Copy, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { slugify, todayPk } from "@/lib/blog-rules";
import { formatDay } from "@/lib/dates";
import { seoLimits } from "@/lib/seo-copy";
import { packageLimits as L, packagePath, priceBasis, sharings, standardHighlights, standardTitle, starBadge, type Sharing, type UmrahPackageRow } from "@/lib/umrah-packages";
import { MediaUrlInput } from "../media/MediaPicker";
import { inputCls } from "../settings/ui";
import { movePackage, removePackage, savePackage, setPackageActive, type PackagesResult } from "./actions";

/*
 * Admin → Umrah Packages: the list of packages, and an editor for one, laid out like Visa Settings. Numbers and the
 * one-per-line lists are typed as text; the save action checks them.
 */

type HotelDraft = { city: string; nights: string; level: string };
type Draft = Pick<UmrahPackageRow, "kind" | "slug" | "name" | "title" | "badge" | "distance" | "summary" | "images" | "itinerary" | "departures" | "sharing" | "faqs" | "is_active" | "seo_title" | "seo_description"> & {
  id: string | null;
  stars: string;
  nights: string;
  hotels: HotelDraft[];
  /** One per line. */
  highlights: string;
  includes: string;
  excludes: string;
  price_pkr: string;
  checked_on: string;
};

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

const toDraft = (p: UmrahPackageRow): Draft => ({
  id: p.id,
  kind: p.kind,
  slug: p.slug,
  name: p.name,
  title: p.title,
  badge: p.badge,
  stars: p.stars === null ? "" : String(p.stars),
  distance: p.distance,
  summary: p.summary,
  images: p.images,
  highlights: p.highlights.join("\n"),
  nights: String(p.nights),
  hotels: p.hotels.map((h) => ({ ...h, nights: String(h.nights) })),
  includes: p.includes.join("\n"),
  excludes: p.excludes.join("\n"),
  itinerary: p.itinerary,
  departures: p.departures,
  price_pkr: p.price_pkr === null ? "" : String(p.price_pkr),
  sharing: p.sharing,
  checked_on: p.checked_on ?? "",
  faqs: p.faqs,
  is_active: p.is_active,
  seo_title: p.seo_title,
  seo_description: p.seo_description,
});
/** A new, hidden package with everything but the name, address, price and dates of an existing one. */
const copyOf = (p: UmrahPackageRow): Draft => ({ ...toDraft(p), id: null, slug: "", name: "", title: "", price_pkr: "", checked_on: "", departures: [], is_active: false, seo_title: "", seo_description: "" });
const split = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
/** What the server action receives. */
const toInput = (d: Draft) => ({ ...d, highlights: split(d.highlights), includes: split(d.includes), excludes: split(d.excludes) });

const pkr = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;
const replaceAt = <T,>(xs: T[], i: number, patch: Partial<T>) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x));
const removeAt = <T,>(xs: T[], i: number) => xs.filter((_, j) => j !== i);
/** Swaps an item with the one before it. */
const moveUp = <T,>(xs: T[], i: number) => xs.map((x, j) => (j === i - 1 ? xs[i] : j === i ? xs[i - 1] : x));

const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
const labelCls = "text-xs font-semibold text-slate-600";
const iconBtn = "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";
const addBtn = "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline";

function Count({ n, max, min }: { n: number; max: number; min?: number }) {
  const ok = n <= max && (min === undefined || n === 0 || n >= min);
  return <span className={`text-xs ${ok ? "text-slate-500" : "font-semibold text-red-700"}`}>{n} / {min !== undefined ? `${min}–` : ""}{max}</span>;
}

function Field({ label, count, hint, children }: { label: string; count?: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={`flex items-center justify-between gap-2 ${labelCls}`}>
        <span>{label}</span>
        {count}
      </span>
      {children}
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

/** "Move up" and "Remove" at the end of a row in a list. */
function RowButtons({ what, i, onUp, onRemove }: { what: string; i: number; onUp?: () => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0">
      {onUp ? <button type="button" onClick={onUp} disabled={i === 0} className={iconBtn} aria-label={`Move ${what} ${i + 1} up`}><ArrowUp className="size-4" /></button> : null}
      <button type="button" onClick={onRemove} className={iconBtn} aria-label={`Remove ${what} ${i + 1}`}><X className="size-4" /></button>
    </div>
  );
}

export function PackagesAdmin({ initial, configured }: { initial: UmrahPackageRow[]; configured: boolean }) {
  const [packages, setPackages] = useState(initial);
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

  function run(action: () => Promise<PackagesResult>, after?: () => void) {
    setError("");
    setMessage("");
    startBusy(async () => {
      const r = await action();
      if (!r.ok) return setError(r.error);
      setPackages(r.packages);
      setMessage(r.message);
      after?.();
    });
  }

  const open = (draft: Draft, locked = false) => {
    setEditing({ draft, saved: JSON.stringify(draft), slugTouched: Boolean(draft.id), locked });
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
    const hajj = d.kind === "hajj";
    const parts = { kind: d.kind, name: d.name || "…", nights: Number(d.nights) || 0, stars: Number(d.stars) || null };
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePackage(toInput(d)), () => setEditing(null));
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
            <ArrowLeft className="size-4" /> All packages
          </button>
          <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
            {busy ? "Saving…" : d.id ? "Save package" : "Add package"}
          </button>
        </div>
        {notice}

        <section className={cardCls}>
          <h2 className={headCls}>Package</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Package name" count={<Count n={d.name.length} max={L.name} />} hint="The name on the card, e.g. Standard Umrah.">
              <input value={d.name} onChange={(e) => set({ name: e.target.value, ...(editing.slugTouched ? {} : { slug: e.target.value.trim() ? slugify(`${e.target.value} package`) : "" }) })} className={inputCls} required />
            </Field>
            <Field label="Address" hint={hajj ? "The Hajj package is always at /hajj-packages." : editing.locked ? "Locked: this package has been live." : `/umrah-packages/${d.slug || "…"}`}>
              <input
                value={hajj ? "hajj-packages" : d.slug}
                disabled={hajj || editing.locked}
                onChange={(e) => {
                  setEditing((x) => (x ? { ...x, slugTouched: true } : x));
                  set({ slug: e.target.value.toLowerCase() });
                }}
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
                <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Shown on the website (needs a summary, hotels and what is included)
              </label>
            )}
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Price and dates</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Price per person (PKR)" hint='Only a price you have checked. Empty = "Price on request".'>
              <input value={d.price_pkr} inputMode="numeric" onChange={(e) => set({ price_pkr: e.target.value })} placeholder="385000" className={inputCls} />
            </Field>
            <Field label="Room sharing" hint={`Shown as "${priceBasis(d.sharing)}".`}>
              <select value={d.sharing} onChange={(e) => set({ sharing: e.target.value as Sharing })} className={inputCls}>
                {sharings.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Price checked on" hint="Shown next to the price.">
              <input type="date" max={todayPk()} value={d.checked_on} onChange={(e) => set({ checked_on: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <p className={`mt-5 ${labelCls}`}>Group departure dates</p>
          <p className="mt-1 text-xs text-slate-500">Only real group dates. With none, customers choose their own. A date that has passed is no longer shown.</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {d.departures.map((x, i) => (
              <li key={i} className="flex items-center gap-1">
                <input type="date" value={x} onChange={(e) => set({ departures: d.departures.map((y, j) => (j === i ? e.target.value : y)) })} aria-label={`Departure ${i + 1}`} className={inputCls} />
                <RowButtons what="departure" i={i} onRemove={() => set({ departures: removeAt(d.departures, i) })} />
              </li>
            ))}
          </ul>
          {d.departures.length < L.departures ? (
            <button type="button" onClick={() => set({ departures: [...d.departures, ""] })} className={addBtn}><Plus className="size-4" /> Add a departure</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Photos</h2>
          <p className="mt-1 text-sm text-slate-600">The first photo is the cover, also used on the card. Describe each photo in a few words for Google and screen readers.</p>
          <ul className="mt-4 space-y-4">
            {d.images.map((x, i) => (
              <li key={i} className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <MediaUrlInput value={x.src} onChange={(src) => set({ images: replaceAt(d.images, i, { src }) })} ariaLabel={`Photo ${i + 1}`} />
                  <input value={x.alt} onChange={(e) => set({ images: replaceAt(d.images, i, { alt: e.target.value }) })} placeholder="Description (alt text)" aria-label={`Description of photo ${i + 1}`} className={`${inputCls} self-start`} />
                </div>
                <RowButtons what="photo" i={i} onUp={() => set({ images: moveUp(d.images, i) })} onRemove={() => set({ images: removeAt(d.images, i) })} />
              </li>
            ))}
          </ul>
          {d.images.length < L.images ? (
            <button type="button" onClick={() => set({ images: [...d.images, { src: "", alt: "" }] })} className={addBtn}><Plus className="size-4" /> Add a photo</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Hotels</h2>
          <ul className="mt-4 space-y-2">
            {d.hotels.map((h, i) => (
              <li key={i} className="flex items-center gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-[10rem_6rem_1fr]">
                  <input value={h.city} onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { city: e.target.value }) })} placeholder="City" aria-label={`City of hotel ${i + 1}`} className={inputCls} />
                  <input value={h.nights} inputMode="numeric" onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { nights: e.target.value }) })} placeholder="Nights" aria-label={`Nights in hotel ${i + 1}`} className={inputCls} />
                  <input value={h.level} onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { level: e.target.value }) })} placeholder="4-star within walking distance of the Haram" aria-label={`Description of hotel ${i + 1}`} className={inputCls} />
                </div>
                <RowButtons what="hotel" i={i} onUp={() => set({ hotels: moveUp(d.hotels, i) })} onRemove={() => set({ hotels: removeAt(d.hotels, i) })} />
              </li>
            ))}
          </ul>
          {d.hotels.length < L.hotels ? (
            <button type="button" onClick={() => set({ hotels: [...d.hotels, { city: "", nights: "", level: "" }] })} className={addBtn}><Plus className="size-4" /> Add a hotel</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>What&apos;s included</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Included" hint="One per line.">
              <textarea value={d.includes} onChange={(e) => set({ includes: e.target.value })} rows={7} className={inputCls} />
            </Field>
            <Field label="Not included" hint="One per line.">
              <textarea value={d.excludes} onChange={(e) => set({ excludes: e.target.value })} rows={7} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Highlights (optional)" hint="One per line. Empty = the distance and the first three included items.">
                <textarea value={d.highlights} onChange={(e) => set({ highlights: e.target.value })} rows={4} placeholder={standardHighlights({ distance: d.distance, includes: split(d.includes) }).join("\n")} className={inputCls} />
              </Field>
            </div>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Day-by-day plan</h2>
          <ul className="mt-4 space-y-3">
            {d.itinerary.map((x, i) => (
              <li key={i} className="flex gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-[14rem_1fr]">
                  <input value={x.title} onChange={(e) => set({ itinerary: replaceAt(d.itinerary, i, { title: e.target.value }) })} placeholder="Title" aria-label={`Title of step ${i + 1}`} className={`${inputCls} self-start`} />
                  <textarea value={x.text} onChange={(e) => set({ itinerary: replaceAt(d.itinerary, i, { text: e.target.value }) })} rows={2} placeholder="What happens" aria-label={`Text of step ${i + 1}`} className={inputCls} />
                </div>
                <RowButtons what="step" i={i} onUp={() => set({ itinerary: moveUp(d.itinerary, i) })} onRemove={() => set({ itinerary: removeAt(d.itinerary, i) })} />
              </li>
            ))}
          </ul>
          {d.itinerary.length < L.days ? (
            <button type="button" onClick={() => set({ itinerary: [...d.itinerary, { title: "", text: "" }] })} className={addBtn}><Plus className="size-4" /> Add a step</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>FAQs</h2>
          {hajj ? null : <p className="mt-1 text-sm text-slate-600">Only questions about this package. The general Umrah FAQs (Page Content) are added after them.</p>}
          <ul className="mt-4 space-y-3">
            {d.faqs.map((f, i) => (
              <li key={i} className="flex gap-2">
                <div className="grid flex-1 gap-2">
                  <input value={f.q} onChange={(e) => set({ faqs: replaceAt(d.faqs, i, { q: e.target.value }) })} placeholder="Question" aria-label={`Question ${i + 1}`} className={inputCls} />
                  <textarea value={f.a} onChange={(e) => set({ faqs: replaceAt(d.faqs, i, { a: e.target.value }) })} rows={2} placeholder="Answer" aria-label={`Answer ${i + 1}`} className={inputCls} />
                </div>
                <RowButtons what="question" i={i} onUp={() => set({ faqs: moveUp(d.faqs, i) })} onRemove={() => set({ faqs: removeAt(d.faqs, i) })} />
              </li>
            ))}
          </ul>
          {d.faqs.length < L.faqs ? (
            <button type="button" onClick={() => set({ faqs: [...d.faqs, { q: "", a: "" }] })} className={addBtn}><Plus className="size-4" /> Add a question</button>
          ) : null}
        </section>

        <section className={cardCls}>
          <h2 className={headCls}>Search</h2>
          {hajj ? (
            <p className="mt-2 text-sm text-slate-600">The Hajj page&apos;s title and description for Google are in Admin → SEO.</p>
          ) : (
            <div className="mt-4 grid gap-4">
              <Field label="SEO title" count={<Count n={d.seo_title.length} max={seoLimits.title} />} hint='Empty = the page title; " | Infinite Journey" is added when it fits.'>
                <input value={d.seo_title} onChange={(e) => set({ seo_title: e.target.value })} placeholder={d.title || standardTitle(parts)} className={inputCls} />
              </Field>
              <Field label="SEO description" count={<Count n={d.seo_description.length} max={seoLimits.descriptionMax} min={seoLimits.descriptionMin} />} hint="Empty = made from the summary and the number of nights.">
                <textarea value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} rows={3} className={inputCls} />
              </Field>
            </div>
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
