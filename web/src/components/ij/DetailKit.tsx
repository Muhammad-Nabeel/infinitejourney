import Image from "next/image";
import { Check, Images, X, type LucideIcon } from "lucide-react";
import { isRemoteImage } from "@/lib/image-ref";
import { canOptimizeUpload } from "@/lib/storage/upload-hosts";
import { GalleryLightbox, PhotoButton } from "../client/GalleryLightbox";
import { InfinityRule } from "./motifs";

/*
 * Detail-page kit (docs/FRONTEND_REDESIGN_PLAN.md §4b): title block, gallery, sticky booking card, fact grid,
 * ticked lists and the itinerary timeline. Package pages use it through PackageDetail; visa and route pages follow.
 *
 * SEO rules built in (§7): the title block holds the page's only <h1>; each block of the main column is a
 * <section aria-labelledby> with a visible <h2>; itinerary days are an <ol> with an <h3> each; every photo is
 * next/image with alt text in the server HTML, and only the first one is high priority (rules 1–2, 17–19).
 */

const unoptimized = (src: string) => isRemoteImage(src) && !canOptimizeUpload(src);

/** Breadcrumbs → this: badge, <h1>, summary and a few chips (duration, cities). */
export function DetailTitle({ title, summary, badge, chips }: { title: string; summary: string; badge?: string; chips: { icon: LucideIcon; text: string }[] }) {
  return (
    <header className="container-page pt-8 pb-6 sm:pt-10">
      {badge ? <p dir="auto" className="chip mb-3 border-brand/25 bg-accent-soft text-brand-dark">{badge}</p> : null}
      <h1 dir="auto" className="max-w-4xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p dir="auto" className="mt-3 max-w-3xl text-lg text-slate-700">{summary}</p>
      {chips.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {chips.map(({ icon: Icon, text }) => (
            <li key={text} className="chip">
              <Icon className="size-4 text-brand-dark" aria-hidden /> <span dir="auto">{text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}

const GRID = { 1: "", 2: "sm:grid-cols-3 sm:grid-rows-1", 3: "sm:grid-cols-3 sm:grid-rows-2", 5: "sm:grid-cols-4 sm:grid-rows-2" } as const;

/**
 * One large photo and up to four small ones (two when there are fewer than five). Every photo is in the HTML, the
 * ones that do not fit are display:none (and, being lazy, not downloaded); the lightbox shows them all.
 * The first photo is the page's LCP image. Nothing is rendered without photos.
 */
export function DetailGallery({ name, images, alts = [], labels }: { name: string; images: string[]; /** From admin; empty = "<name>: photo 1". */ alts?: string[]; labels: { close: string; prev: string; next: string; photo: string; photos: string } }) {
  if (!images.length) return null;
  const photos = images.map((src, i) => ({ src, alt: alts[i] || `${name}: photo ${i + 1}`, unoptimized: unoptimized(src) }));
  const shown = photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : photos.length;
  const tile = (i: number) =>
    i === 0
      ? shown === 1
        ? "aspect-[16/7]"
        : `aspect-[4/3] sm:aspect-auto sm:h-full ${shown === 2 ? "sm:col-span-2" : "sm:col-span-2 sm:row-span-2"}`
      : i < shown
        ? "hidden sm:block sm:h-full"
        : "hidden";
  return (
    <div className="container-page">
      <GalleryLightbox photos={photos} labels={{ close: labels.close, prev: labels.prev, next: labels.next, photo: labels.photo }}>
        <div className="relative">
          <ul className={`grid gap-2 sm:gap-3 ${shown > 1 ? "sm:aspect-[2/1] lg:aspect-[5/2]" : ""} ${GRID[shown as keyof typeof GRID]}`}>
            {photos.map((ph, i) => (
              <li key={`${ph.src}-${i}`} className={tile(i)}>
                <PhotoButton index={i} className="relative block size-full overflow-hidden rounded-[var(--radius-card)] bg-navy-900">
                  <Image
                    src={ph.src}
                    alt={ph.alt}
                    fill
                    sizes={i === 0 ? (shown === 1 ? "(max-width: 1280px) 100vw, 1280px" : "(max-width: 640px) 100vw, 66vw") : shown === 5 ? "25vw" : "33vw"}
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    unoptimized={ph.unoptimized}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </PhotoButton>
              </li>
            ))}
          </ul>
          {photos.length > 1 ? (
            <PhotoButton index={0} className="chip absolute end-3 bottom-3 z-10 shadow-md">
              <Images className="size-4 text-brand-dark" aria-hidden /> {labels.photos.replace("{n}", String(photos.length))}
            </PhotoButton>
          ) : null}
        </div>
      </GalleryLightbox>
    </div>
  );
}

/** A block of the main column: <section> + <h2> + ∞ rule. */
export function DetailSection({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28" data-reveal>
      <h2 id={`${id}-title`} className="h2">{title}</h2>
      <InfinityRule className="mt-3" />
      {sub ? <p className="muted mt-3 text-sm">{sub}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export type Fact = { icon: LucideIcon; label: string; value: string };

/** Key facts as a <dl>: duration, cities, hotel level, price basis, departures. */
export function FactGrid({ facts }: { facts: Fact[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {/* A <dl> group may hold only <dt> and <dd>, so the icon sits inside the <dt>. */}
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} className="relative min-w-0 rounded-2xl border border-slate-200 bg-gradient-to-br from-accent-soft/80 to-white to-60% py-4 ps-17 pe-4">
          <dt className="text-sm text-slate-600">
            <span className="icon-ring absolute start-4 top-4 size-10">
              <Icon className="size-5" aria-hidden />
            </span>
            {label}
          </dt>
          <dd dir="auto" className="font-semibold first-letter:uppercase">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Ticked (included, highlights) or crossed (not included) list. */
export function TickList({ items, crossed = false, cols = 1 }: { items: string[]; crossed?: boolean; cols?: 1 | 2 }) {
  const Icon = crossed ? X : Check;
  return (
    <ul className={`grid gap-2.5 ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
      {items.map((x) => (
        <li key={x} dir="auto" className="flex gap-2.5">
          <Icon className={`mt-1 size-5 shrink-0 ${crossed ? "text-red-700" : "text-wa-dark"}`} aria-hidden /> {x}
        </li>
      ))}
    </ul>
  );
}

/** Day-by-day plan: an <ol>, an <h3> per day, joined by a dashed flight path. */
export function Timeline({ days, dayLabel }: { days: { title: string; text: string }[]; /** "Day {n}" */ dayLabel: string }) {
  return (
    <ol className="relative space-y-6">
      <span aria-hidden className="absolute start-[1.1875rem] top-3 bottom-3 border-s-2 border-dashed border-horizon-from/40" />
      {days.map((d, i) => (
        <li key={i} className="relative flex gap-4">
          <span aria-hidden className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-night text-sm font-bold text-white ring-4 ring-white">
            {i + 1}
          </span>
          <div className="min-w-0 pt-1.5">
            <h3 dir="auto" className="font-semibold">{dayLabel.replace("{n}", String(i + 1))}: {d.title}</h3>
            <p dir="auto" className="mt-1 text-slate-700">{d.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Sticky booking card: a night header with the price (or "price on request"), short summary rows, the enquiry
 * form, and trust notes. On phones it follows the main column, where it is the page's enquiry section (#book).
 */
export function BookingCard({ label, priceLabel, price, basis, rows, notes, children }: { label: string; priceLabel?: React.ReactNode; price: React.ReactNode; basis?: React.ReactNode; rows: { label: string; value: string }[]; notes: string[]; children: React.ReactNode }) {
  return (
    <aside id="book" aria-label={label} className="scroll-mt-28 lg:sticky lg:top-24 lg:self-start">
      <div className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-lift)] ring-1 ring-slate-200">
        <div className="relative bg-night px-6 py-5 text-white">
          {priceLabel ? <p className="text-sm text-white/75">{priceLabel}</p> : null}
          <p className="text-3xl font-bold">{price}</p>
          {basis ? <p dir="auto" className="mt-1 text-sm text-white/75">{basis}</p> : null}
          <span className="horizon-glow" aria-hidden />
        </div>
        <div className="p-6">
          {rows.length ? (
            <dl className="mb-5 divide-y divide-slate-200 text-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 py-2">
                  <dt className="text-slate-600">{r.label}</dt>
                  <dd dir="auto" className="text-end font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
          {notes.length ? (
            <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-700">
              {notes.map((n) => (
                <li key={n} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden /> {n}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
