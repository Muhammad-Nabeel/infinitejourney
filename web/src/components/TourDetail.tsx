import { CalendarDays, CircleCheck, Clock } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { productSchema } from "@/lib/seo";
import { site } from "@/lib/site";
import { tours, tourHref, type Tour } from "@/data/tours";
import { QuoteForm } from "./client/QuoteForm";
import { Price } from "./client/switchers";
import { Breadcrumbs, JsonLd, PageHero, RelatedLinks } from "./ui";

export function TourDetail({ tour, t, locale }: { tour: Tour; t: Dictionary; locale: Locale }) {
  const path = tourHref(tour);
  const others = tours.filter((x) => x.domestic === tour.domestic && x.slug !== tour.slug).map((x) => ({ label: `${x.name} tour`, href: href(locale, tourHref(x)) }));
  const crumbs = [{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, ...(tour.domestic ? [{ name: "Pakistan", path: "/tours/pakistan" }] : []), { name: tour.name, path }];

  return (
    <>
      <JsonLd data={productSchema({ name: `${tour.name} tour package`, description: tour.summary, image: tour.image || undefined, path, pricePKR: tour.fromPKR })} />
      <Breadcrumbs locale={locale} items={crumbs} />
      <PageHero title={`${tour.name} Tour Packages from Pakistan`} sub={tour.summary} image={tour.image || undefined} />
      <section className="container-page grid gap-10 py-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5"><dt className="flex items-center gap-1 text-sm text-slate-600"><CalendarDays className="size-4" aria-hidden /> Best time</dt><dd className="mt-1 font-semibold">{tour.bestTime}</dd></div>
            <div className="card p-5"><dt className="flex items-center gap-1 text-sm text-slate-600"><Clock className="size-4" aria-hidden /> Suggested length</dt><dd className="mt-1 font-semibold">{tour.suggestedDays}</dd></div>
            <div className="card p-5"><dt className="text-sm text-slate-600">Price</dt><dd className="mt-1 font-semibold">{tour.fromPKR ? <>{t.common.from} <Price pkr={tour.fromPKR} /> <span className="block text-xs font-normal text-slate-500">{t.common.perPerson}{tour.checked ? ` · checked ${tour.checked}` : ""}</span></> : t.common.askPrice}</dd></div>
          </dl>
          <h2 className="h2 mt-10 mb-4">Highlights</h2>
          <ul className="space-y-2">
            {tour.highlights.map((h) => <li key={h} className="flex gap-2"><CircleCheck className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {h}</li>)}
          </ul>
          <p className="mt-6 text-slate-700">Every tour is planned around your dates, budget and group. Tell us what you would like to see and we send a day-by-day plan with hotels, transport and the price per person.</p>
        </div>
        <div className="lg:col-span-2">
          <QuoteForm
            kind="tours"
            title={`${tour.name}: ${t.common.getQuote}`}
            intro={`Assalam o Alaikum, I would like a ${tour.name} tour quote.`}
            submitLabel={t.search.submitTours}
            note={site.replyPromise}
            fields={[
              { name: "month", label: t.search.month, type: "month" },
              { name: "days", label: "Days", type: "number", defaultValue: "" },
              { name: "travellers", label: t.search.travellers, type: "number", defaultValue: "2" },
              { name: "city", label: t.search.departureCity, type: "select", options: ["Lahore", "Karachi", "Islamabad", "Multan", "Faisalabad"] },
              { name: "name", label: t.common.name, full: true },
            ]}
          />
        </div>
      </section>
      <RelatedLinks title={t.common.related} links={[...(tour.visaSlug ? [{ label: "Visa for this trip", href: href(locale, `/visa/${tour.visaSlug}`) }] : []), ...others]} />
    </>
  );
}
