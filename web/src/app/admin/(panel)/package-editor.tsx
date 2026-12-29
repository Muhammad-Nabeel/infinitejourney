"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, ArrowUp, Plus, X } from "lucide-react";
import { todayPk } from "@/lib/blog-rules";
import { seoLimits } from "@/lib/seo-copy";
import { packageLimits as L } from "@/lib/umrah-packages";
import { MediaUrlInput } from "./media/MediaPicker";
import { inputCls } from "./settings/ui";

/*
 * The parts Umrah Packages and Tour Packages have in common (the list, SEO and small parts are also used by catalog/): moving between the list and the editor, and the editor
 * sections for the fields both have. Numbers and the one-per-line lists are typed as text; the save action checks them
 * (package-checks.ts).
 */

export type SaveResult<Row> = { ok: true; message: string; rows: Row[] } | { ok: false; error: string };

/** The fields every package has, as typed. */
export type PackageDraft = {
  id: string | null;
  slug: string;
  name: string;
  title: string;
  summary: string;
  images: { src: string; alt: string }[];
  nights: string;
  hotels: { city: string; nights: string; level: string }[];
  /** One per line. */
  highlights: string;
  includes: string;
  excludes: string;
  itinerary: { title: string; text: string }[];
  departures: string[];
  price_pkr: string;
  sharing: string;
  checked_on: string;
  faqs: { q: string; a: string }[];
  is_active: boolean;
  seo_title: string;
  seo_description: string;
};
type StoredPackage = Omit<PackageDraft, "nights" | "hotels" | "highlights" | "includes" | "excludes" | "price_pkr" | "checked_on"> & {
  nights: number;
  hotels: { city: string; nights: number; level: string }[];
  highlights: string[];
  includes: string[];
  excludes: string[];
  price_pkr: number | null;
  checked_on: string | null;
};

export const toPackageDraft = (p: StoredPackage): PackageDraft => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  title: p.title,
  summary: p.summary,
  images: p.images,
  nights: String(p.nights),
  hotels: p.hotels.map((h) => ({ ...h, nights: String(h.nights) })),
  highlights: p.highlights.join("\n"),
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

/** What a copy of a package does not take over: its name, address, price and dates. A copy starts hidden. */
export const notCopied = { id: null, slug: "", name: "", title: "", price_pkr: "", checked_on: "", departures: [], is_active: false, seo_title: "", seo_description: "" };

export const split = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
/** What the save action receives. */
export const toInput = <D extends PackageDraft>(d: D) => ({ ...d, highlights: split(d.highlights), includes: split(d.includes), excludes: split(d.excludes) });

export const pkr = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;
export const replaceAt = <T,>(xs: T[], i: number, patch: Partial<T>) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x));
export const removeAt = <T,>(xs: T[], i: number) => xs.filter((_, j) => j !== i);
/** Swaps an item with the one before it. */
export const moveUp = <T,>(xs: T[], i: number) => xs.map((x, j) => (j === i - 1 ? xs[i] : j === i ? xs[i - 1] : x));

export const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
export const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
export const labelCls = "text-xs font-semibold text-slate-600";
export const iconBtn = "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";
export const addBtn = "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline";

/** The list's rows, the package being edited, and the message after a save. */
export function usePackages<Row, D extends { id: string | null; slug: string }>(initial: Row[]) {
  const [rows, setRows] = useState(initial);
  const [editing, setEditing] = useState<{ draft: D; saved: string; slugTouched: boolean; locked: boolean } | null>(null);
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

  return {
    rows,
    editing,
    busy,
    run(action: () => Promise<SaveResult<Row>>, after?: () => void) {
      setError("");
      setMessage("");
      startBusy(async () => {
        const r = await action();
        if (!r.ok) return setError(r.error);
        setRows(r.rows);
        setMessage(r.message);
        after?.();
      });
    },
    /** `locked`: the address can't change, because the package has been live. */
    open(draft: D, locked = false) {
      setEditing({ draft, saved: JSON.stringify(draft), slugTouched: Boolean(draft.id), locked });
      setError("");
      setMessage("");
      window.scrollTo({ top: 0 });
    },
    close() {
      if (dirty && !confirm("Leave without saving your changes?")) return;
      setEditing(null);
      setError("");
    },
    saved: () => setEditing(null),
    set: (patch: Partial<D>) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, ...patch } } : e)),
    /** The address as typed: it no longer follows the name. */
    setSlug: (slug: string) => setEditing((e) => (e ? { ...e, slugTouched: true, draft: { ...e.draft, slug: slug.toLowerCase() } } : e)),
    notice: (
      <>
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200">{error}</p> : null}
        {message ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800 ring-1 ring-green-200">{message}</p> : null}
      </>
    ),
  };
}

export function Count({ n, max, min }: { n: number; max: number; min?: number }) {
  const ok = n <= max && (min === undefined || n === 0 || n >= min);
  return <span className={`text-xs ${ok ? "text-slate-500" : "font-semibold text-red-700"}`}>{n} / {min !== undefined ? `${min}–` : ""}{max}</span>;
}

export function Field({ label, count, hint, children }: { label: string; count?: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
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
export function RowButtons({ what, i, onUp, onRemove }: { what: string; i: number; onUp?: () => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0">
      {onUp ? <button type="button" onClick={onUp} disabled={i === 0} className={iconBtn} aria-label={`Move ${what} ${i + 1} up`}><ArrowUp className="size-4" /></button> : null}
      <button type="button" onClick={onRemove} className={iconBtn} aria-label={`Remove ${what} ${i + 1}`}><X className="size-4" /></button>
    </div>
  );
}

/** "All packages" and the save button above the editor. */
export function EditorBar({ what, many = `${what}s`, isNew, busy, configured, onClose }: { what: string; many?: string; isNew: boolean; busy: boolean; configured: boolean; onClose: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline">
        <ArrowLeft className="size-4" /> All {many}
      </button>
      <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
        {busy ? "Saving…" : `${isNew ? "Add" : "Save"} ${what}`}
      </button>
    </div>
  );
}

type SectionProps = { d: PackageDraft; set: (patch: Partial<PackageDraft>) => void };

export function PriceSection({ d, set, sharings }: SectionProps & { sharings: readonly { key: string; label: string; basis: string }[] }) {
  return (
    <section className={cardCls}>
      <h2 className={headCls}>Price and dates</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label="Price per person (PKR)" hint='Only a price you have checked. Empty = "Price on request".'>
          <input value={d.price_pkr} inputMode="numeric" onChange={(e) => set({ price_pkr: e.target.value })} placeholder="385000" className={inputCls} />
        </Field>
        <Field label="Room sharing" hint={`Shown as "${sharings.find((s) => s.key === d.sharing)?.basis}".`}>
          <select value={d.sharing} onChange={(e) => set({ sharing: e.target.value })} className={inputCls}>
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
  );
}

export function PhotosSection({ d, set }: SectionProps) {
  return (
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
  );
}

export function HotelsSection({ d, set, example }: SectionProps & { example: string }) {
  return (
    <section className={cardCls}>
      <h2 className={headCls}>Hotels</h2>
      <ul className="mt-4 space-y-2">
        {d.hotels.map((h, i) => (
          <li key={i} className="flex items-center gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-[10rem_6rem_1fr]">
              <input value={h.city} onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { city: e.target.value }) })} placeholder="City" aria-label={`City of hotel ${i + 1}`} className={inputCls} />
              <input value={h.nights} inputMode="numeric" onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { nights: e.target.value }) })} placeholder="Nights" aria-label={`Nights in hotel ${i + 1}`} className={inputCls} />
              <input value={h.level} onChange={(e) => set({ hotels: replaceAt(d.hotels, i, { level: e.target.value }) })} placeholder={example} aria-label={`Description of hotel ${i + 1}`} className={inputCls} />
            </div>
            <RowButtons what="hotel" i={i} onUp={() => set({ hotels: moveUp(d.hotels, i) })} onRemove={() => set({ hotels: removeAt(d.hotels, i) })} />
          </li>
        ))}
      </ul>
      {d.hotels.length < L.hotels ? (
        <button type="button" onClick={() => set({ hotels: [...d.hotels, { city: "", nights: "", level: "" }] })} className={addBtn}><Plus className="size-4" /> Add a hotel</button>
      ) : null}
    </section>
  );
}

/** Included and not included, one per line; `children` is the package's highlights field. */
export function IncludedSection({ d, set, children }: SectionProps & { children?: React.ReactNode }) {
  return (
    <section className={cardCls}>
      <h2 className={headCls}>What&apos;s included</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Included" hint="One per line.">
          <textarea value={d.includes} onChange={(e) => set({ includes: e.target.value })} rows={7} className={inputCls} />
        </Field>
        <Field label="Not included" hint="One per line.">
          <textarea value={d.excludes} onChange={(e) => set({ excludes: e.target.value })} rows={7} className={inputCls} />
        </Field>
        {children ? <div className="sm:col-span-2">{children}</div> : null}
      </div>
    </section>
  );
}

export function PlanSection({ d, set }: SectionProps) {
  return (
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
  );
}

export function FaqsSection({ d, set, note }: SectionProps & { note?: string }) {
  return (
    <section className={cardCls}>
      <h2 className={headCls}>FAQs</h2>
      {note ? <p className="mt-1 text-sm text-slate-600">{note}</p> : null}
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
  );
}

type SeoDraft = Pick<PackageDraft, "seo_title" | "seo_description">;

/** The SEO title and description; `title`: the title Google gets when the field is empty. */
export function SeoFields({ d, set, title, titleHint, descriptionHint }: { d: SeoDraft; set: (patch: Partial<SeoDraft>) => void; title: string; titleHint: string; descriptionHint: string }) {
  return (
    <div className="mt-4 grid gap-4">
      <Field label="SEO title" count={<Count n={d.seo_title.length} max={seoLimits.title} />} hint={`${titleHint} " | Infinite Journey" is added when it fits.`}>
        <input value={d.seo_title} onChange={(e) => set({ seo_title: e.target.value })} placeholder={title} className={inputCls} />
      </Field>
      <Field label="SEO description" count={<Count n={d.seo_description.length} max={seoLimits.descriptionMax} min={seoLimits.descriptionMin} />} hint={descriptionHint}>
        <textarea value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} rows={3} className={inputCls} />
      </Field>
    </div>
  );
}
