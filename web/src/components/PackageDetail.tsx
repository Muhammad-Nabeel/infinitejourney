import Link from "next/link";
import { BedDouble, CalendarDays, Check, Moon, Phone, Sun, X } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { tripSchema } from "@/lib/seo";
import type { PackageView } from "@/lib/packages";
import { PackageEnquiry } from "./client/PackageEnquiry";
import { Price } from "./client/switchers";
import { PackageCard } from "./PackageCard";
import { Breadcrumbs, Faq, JsonLd, Photo } from "./ui";
import { getContact } from "@/lib/contact";
import { getReplyPromise } from "@/lib/site-pages";

function Gallery({ images, name }: { images: string[]; name: string }) {
  if (!images.length) return <Photo src="" alt={name} className="aspect-[16/7] w-full rounded-[var(--radius-card)]" />;
  const [first, ...rest] = images;
  return (
    <div className={`grid gap-2 sm:gap-3 ${rest.length ? "sm:grid-cols-3 sm:grid-rows-2" : ""}`}>
      <div className={`group overflow-hidden rounded-[var(--radius-card)] ${rest.length ? "sm:col-span-2 sm:row-span-2" : ""}`}>
        <Photo src={first} alt={`${name}: photo 1`} priority sizes="(max-width: 640px) 100vw, 66vw" className={`w-full transition-transform duration-500 group-hover:scale-105 ${rest.length ? "aspect-[4/3] sm:aspect-auto sm:h-full" : "aspect-[16/7]"}`} />
      </div>
      {rest.slice(0, 2).map((src, i) => (
        <div key={src} className="group hidden overflow-hidden rounded-[var(--radius-card)] sm:block">
          <Photo src={src} alt={`${name}: photo ${i + 2}`} sizes="33vw" className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-105" />
        </div>
      ))}
    </div>
  );
}

export async function PackageDetail({ p, t, locale, related }: { p: PackageView; t: Dictionary; locale: Locale; related: PackageView[] }) {
  const contact = await getContact();
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  const upcoming = p.departures.filter((d) => new Date(d) >= new Date(new Date().toDateString()));

  return (
    <>
      <JsonLd data={tripSchema({ name: `${p.name} package`, description: p.summary, image: p.images[0], path: p.path, pricePKR: p.fromPKR, itinerary: p.itinerary })} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, ...p.parents, { name: p.name, path: p.path }]} />

      <header className="container-page pt-6 pb-6">
        {p.badge ? <p className="mb-2 inline-block rounded-full bg-sand px-3 py-1 text-sm font-semibold">{p.badge}</p> : null}
        <h1 className="max-w-4xl text-3xl font-bold tracking-tight sm:text-4xl">{p.h1}</h1>
        <p className="mt-3 max-w-3xl text-lg text-slate-700">{p.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
          <li className="flex items-center gap-1.5"><Moon className="size-4 text-brand" aria-hidden /> {p.durationLabel}</li>
          {p.hotels.length ? <li className="flex items-center gap-1.5"><BedDouble className="size-4 text-brand" aria-hidden /> {p.hotels.map((h) => h.city).join(" · ")}</li> : null}
          {p.bestTime ? <li className="flex items-center gap-1.5"><Sun className="size-4 text-brand" aria-hidden /> Best time: {p.bestTime}</li> : null}
        </ul>
      </header>

      <div className="container-page"><Gallery images={p.images} name={p.name} /></div>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-3">
        <div className="min-w-0 space-y-12 lg:col-span-2">
          {p.highlights.length ? (
            <section data-reveal>
              <h2 className="h2 mb-4">Highlights</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {p.highlights.map((h) => <li key={h} className="flex gap-2"><Check className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {h}</li>)}
              </ul>
            </section>
          ) : null}

          {p.hotels.length ? (
            <section data-reveal>
              <h2 className="h2 mb-4">Hotels</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.hotels.map((h) => (
                  <li key={h.city} className="card p-4">
                    <p className="font-semibold">{h.city} · {h.nights} night{h.nights > 1 ? "s" : ""}</p>
                    <p className="mt-1 text-sm text-slate-600">{h.level}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-500">Hotel names are confirmed in your written quote, based on dates and availability.</p>
            </section>
          ) : null}

          {p.itinerary.length ? (
            <section data-reveal>
              <h2 className="h2 mb-1">Day-by-day plan</h2>
              <p className="mb-5 text-sm text-slate-500">A sample plan. We tailor the pace, cities and hotels to your group.</p>
              <ol className="relative space-y-5 border-s-2 border-slate-200 ps-6">
                {p.itinerary.map((d, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -start-[2.15rem] top-0 flex size-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">{i + 1}</span>
                    <h3 className="font-semibold">Day {i + 1}: {d.title}</h3>
                    <p className="mt-1 text-slate-700">{d.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {p.includes.length || p.excludes.length ? (
            <section data-reveal className="grid gap-6 sm:grid-cols-2">
              <div>
                <h2 className="mb-3 text-xl font-bold">Included</h2>
                <ul className="space-y-2">{p.includes.map((x) => <li key={x} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-wa-dark" aria-hidden /> {x}</li>)}</ul>
              </div>
              <div>
                <h2 className="mb-3 text-xl font-bold">Not included</h2>
                <ul className="space-y-2">{p.excludes.map((x) => <li key={x} className="flex gap-2"><X className="mt-1 size-4 shrink-0 text-red-600" aria-hidden /> {x}</li>)}</ul>
              </div>
            </section>
          ) : null}

          <section data-reveal>
            <h2 className="h2 mb-4">Dates</h2>
            {upcoming.length ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {upcoming.map((d) => <li key={d} className="card flex items-center gap-2 p-4"><CalendarDays className="size-5 text-brand" aria-hidden /> {fmtDate(d)}</li>)}
              </ul>
            ) : (
              <p className="text-slate-700">No fixed group dates right now: choose your own dates and we plan the trip around them. Ask us about upcoming group departures.</p>
            )}
            {p.visaSlug ? <p className="mt-4 text-sm"><Link href={href(locale, `/visa/${p.visaSlug}`)} className="font-semibold text-brand-dark underline-offset-4 hover:underline">Visa documents for this trip →</Link></p> : null}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6 shadow-lg">
            <p className="text-xs uppercase tracking-wide text-slate-500">From</p>
            {p.fromPKR ? (
              <p className="text-3xl font-bold text-accent"><Price pkr={p.fromPKR} /></p>
            ) : (
              <p className="text-2xl font-bold text-accent">PKR <span className="text-slate-500">on request</span></p>
            )}
            <p className="text-sm text-slate-600">{p.priceBasis}{p.checked ? ` · checked ${new Date(p.checked).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}</p>
            <hr className="my-5 border-slate-200" />
            <PackageEnquiry packageName={p.name} departures={p.departures} priceBasis={p.priceBasis} />
            <a href={`tel:${contact.phoneE164}`} className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-dark" dir="ltr"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
            <p className="mt-2 text-center text-xs text-slate-500">{await getReplyPromise()}</p>
          </div>
        </aside>
      </div>

      <Faq title={t.common.faq} faqs={p.faqs} />

      {related.length ? (
        <section className="section container-page">
          <h2 className="h2 mb-6">You may also like</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((r) => <li key={r.key} data-reveal><PackageCard p={r} locale={locale} /></li>)}
          </ul>
        </section>
      ) : null}
    </>
  );
}
