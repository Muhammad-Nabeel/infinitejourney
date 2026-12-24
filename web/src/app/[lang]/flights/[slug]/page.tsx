import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarClock, Plane } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { fitDescription, pageMeta } from "@/lib/seo";
import { enquiryPath } from "@/lib/enquiry";
import { routes, routeBySlug, routeSlug, routesFrom, routesTo } from "@/data/routes";
import { cityBySlug } from "@/data/places";
import { routeName, routePath, routeView, fromHubs, toHubs, hubIndexable } from "@/lib/route-helpers";
import { FlightSearchForm } from "@/components/search/FlightSearchForm";
import { SearchCard } from "@/components/search/styles";
import { Price } from "@/components/client/switchers";
import { Breadcrumbs, Faq, PageHero, RelatedLinks } from "@/components/ui";
import { RouteList } from "@/components/RouteList";
import { getContact } from "@/lib/contact";
import { tourPath } from "@/lib/tours";
import { getActiveTours } from "@/lib/tours-data";
import { getVisas } from "@/lib/visas-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...routes.map((r) => ({ slug: routeSlug(r) })),
    ...fromHubs().map((c) => ({ slug: `from-${c.slug}` })),
    ...toHubs().map((c) => ({ slug: `to-${c.slug}` })),
  ];
}

function resolve(slug: string) {
  const route = routeBySlug(slug);
  if (route) return { type: "route" as const, route };
  const m = slug.match(/^(from|to)-(.+)$/);
  const city = m ? cityBySlug(m[2]) : undefined;
  if (m && city) return { type: m[1] as "from" | "to", city, list: m[1] === "from" ? routesFrom(city.slug) : routesTo(city.slug) };
  return null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/flights/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const r = resolve(slug);
  if (!r) return {};
  if (r.type === "route") {
    const v = routeView(r.route);
    return pageMeta({
      locale,
      path: `/flights/${slug}`,
      title: `${v.from.name} to ${v.to.name} Flights: Fares & Airlines`,
      description: fitDescription(
        `Cheap ${v.from.name} to ${v.to.name} flights${v.airlineRows.length ? ` on ${v.airlineRows.slice(0, 3).map((a) => a.name.split(" (")[0]).join(", ")}` : ""}.`,
        ["Compare airlines, flight time and baggage, and get today's fare on WhatsApp from Infinite Journey.", "Compare airlines, flight time and baggage, and get today's fare on WhatsApp.", "Get today's fare on WhatsApp."],
      ),
      image: v.to.image,
      // Plan: no thin pages in Google. Indexed only once a hand-written intro is added.
      noindex: !r.route.intro?.length,
    });
  }
  const label = r.type === "from" ? `Flights from ${r.city.name}` : `Flights to ${r.city.name}`;
  return pageMeta({ locale, path: `/flights/${slug}`, title: `${label}: Routes & Airlines`, description: `${label}: ${r.list.length === 1 ? "1 route and the airlines that fly it" : `${r.list.length} routes and the airlines that fly them`}. Compare flight times and baggage, and get today's fare on WhatsApp from Infinite Journey.`, noindex: !hubIndexable(r.list.length) });
}

export default async function FlightPage({ params }: PageProps<"/[lang]/flights/[slug]">) {
  const contact = await getContact();
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) notFound();
  const t = await getDictionary();
  const locale = await getLocale();

  if (r.type !== "route") {
    const label = r.type === "from" ? `Flights from ${r.city.name}` : `Flights to ${r.city.name}`;
    return (
      <>
        <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: label, path: `/flights/${slug}` }]} />
        <PageHero title={label} sub={`${r.city.airportName} (${r.city.airport}). Pick a route for airlines, flight times and fares.`} image={r.city.image} />
        <section className="section container-page">
          <RouteList routes={r.list} locale={locale} />
        </section>
      </>
    );
  }

  const route = r.route;
  const v = routeView(route, ...(await Promise.all([getVisas(), getActiveTours()])));
  const name = routeName(route);
  const src = href(locale, `/flights/${slug}`);

  const related = [
    v.reverse && { label: `${routeName(v.reverse)} flights`, href: href(locale, routePath(v.reverse)) },
    ...v.nearby.map((n) => ({ label: `${routeName(n)} flights`, href: href(locale, routePath(n)) })),
    { label: `Flights from ${v.from.name}`, href: href(locale, `/flights/from-${v.from.slug}`) },
    { label: `Flights to ${v.to.name}`, href: href(locale, `/flights/to-${v.to.slug}`) },
    v.visaSlug && { label: `${v.to.country} visa`, href: href(locale, `/visa/${v.visaSlug}`) },
    v.tour && { label: `${v.tour.name} tour`, href: href(locale, tourPath(v.tour)) },
    v.umrah && { label: "Umrah packages", href: href(locale, "/umrah-packages") },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: `${name} flights`, path: `/flights/${slug}` }]} />
      <PageHero title={`${v.from.name} to ${v.to.name} Flights: Fares, Airlines & Flight Time`} image={v.to.image}>
        <SearchCard>
          <FlightSearchForm t={t.search} locale={locale} presetFrom={`${v.from.name} (${v.from.airport})`} presetTo={`${v.to.name} (${v.to.airport})`} />
        </SearchCard>
      </PageHero>

      <section className="container-page grid gap-8 py-12 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {route.intro?.length ? (
            <div className="prose-ij max-w-none">{route.intro.map((p, i) => <p key={i}>{p}</p>)}</div>
          ) : (
            <p className="text-lg leading-relaxed text-slate-700">
              Compare {v.airlineRows.length ? `${v.airlineRows.length} airline${v.airlineRows.length > 1 ? "s" : ""}` : "airlines"} on the {name} route. Send us your date and we reply on WhatsApp with options, baggage and the price per person.
            </p>
          )}

          <h2 className="h2 mt-10 mb-4">Airlines on this route</h2>
          {v.airlineRows.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-start text-sm">
                <thead>
                  <tr className="border-b border-slate-300 text-start text-slate-600">
                    <th className="py-2 pe-4 text-start font-semibold">Airline</th>
                    <th className="py-2 pe-4 text-start font-semibold">Direct or stops</th>
                    <th className="py-2 pe-4 text-start font-semibold">Flight time</th>
                    <th className="py-2 text-start font-semibold">Baggage</th>
                  </tr>
                </thead>
                <tbody>
                  {v.airlineRows.map((a) => (
                    <tr key={a.code} className="border-b border-slate-200">
                      <td className="py-3 pe-4 font-medium">{a.slug ? <Link href={href(locale, `/airlines/${a.slug}`)} className="hover:text-brand-dark hover:underline">{a.name}</Link> : a.name}</td>
                      <td className="py-3 pe-4">{v.stopsText}</td>
                      <td className="py-3 pe-4">{route.stops === "direct" && route.duration ? route.duration : "Depends on connection"}</td>
                      <td className="py-3">
                        Depends on fare. Confirm on{" "}
                        <a href={`tel:${contact.phoneE164}`} className="text-brand-dark underline">call</a> or{" "}
                        <Link rel="nofollow" href={href(locale, enquiryPath("question", src, { Question: "Baggage allowance", Airline: a.name, Route: name }))} aria-label={`Send a question about ${a.name} baggage`} className="text-brand-dark underline">send a question</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-slate-500">Airlines that usually serve this route. Schedules change by season; we confirm current options when we quote.</p>
            </div>
          ) : (
            <p className="text-slate-700">Options on this route change by season. Send us your date and we will tell you which airlines are flying that week.</p>
          )}

          <h2 className="h2 mt-10 mb-4">Good to know</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="card p-5"><dt className="font-semibold">Airports</dt><dd className="mt-1 text-slate-700">{v.from.airportName} ({v.from.airport}) → {v.to.airportName} ({v.to.airport})</dd></div>
            <div className="card p-5"><dt className="font-semibold">Cheapest time to fly</dt><dd className="mt-1 text-slate-700">{v.cheapest}</dd></div>
            <div className="card p-5"><dt className="font-semibold">Visa</dt><dd className="mt-1 text-slate-700">{v.domestic ? "No visa needed: this is a domestic flight." : <>Pakistani passport holders need a {v.to.country} visa.{v.visaSlug ? <> <Link href={href(locale, `/visa/${v.visaSlug}`)} className="text-brand-dark underline">See documents</Link>.</> : null}</>}</dd></div>
            <div className="card p-5"><dt className="font-semibold">Documents at the airport</dt><dd className="mt-1"><ul className="list-disc space-y-1 ps-5 text-slate-700">{v.docs.map((d) => <li key={d}>{d}</li>)}</ul></dd></div>
          </dl>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <Plane className="size-7 text-brand" aria-hidden />
            {route.fareFromPKR ? (
              <>
                <p className="mt-3 text-sm text-slate-600">{t.common.from}</p>
                <p className="text-3xl font-bold"><Price pkr={route.fareFromPKR} /></p>
                <p className="text-sm text-slate-500">{route.stops === "direct" ? "one-way" : "one-way, lowest found"} · {t.common.perPerson}</p>
                {route.fareChecked ? <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><CalendarClock className="size-3.5" aria-hidden /> {t.common.fareChecked}: {new Date(route.fareChecked).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p> : null}
              </>
            ) : (
              <>
                <p className="mt-3 text-xl font-bold">Ask for today&apos;s fare</p>
                <p className="mt-1 text-sm text-slate-600">Fares change daily. We check all airlines for your date and reply on WhatsApp.</p>
              </>
            )}
            <Link rel="nofollow" href={href(locale, enquiryPath("flights", src, { From: `${v.from.name} (${v.from.airport})`, To: `${v.to.name} (${v.to.airport})` }))} className="btn-primary mt-5 w-full">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
          </div>
        </aside>
      </section>

      <Faq title={t.common.faq} faqs={v.faqs} />
      <div className="pt-12"><RelatedLinks title={t.common.related} links={related} /></div>
    </>
  );
}
