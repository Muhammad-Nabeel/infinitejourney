import { InfinityRule } from "@/components/ij/motifs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarClock, Clock, MapPin, Phone, Plane } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { fitDescription, pageMeta } from "@/lib/seo";
import { enquiryPath } from "@/lib/enquiry";
import { routes, routeBySlug, routeSlug, routesFrom, routesTo, type Route } from "@/data/routes";
import { cityBySlug, type City } from "@/data/places";
import { flightHubTexts } from "@/data/flight-hub-texts";
import { routeName, routePath, routeView, fromHubs, toHubs, hubIndexable } from "@/lib/route-helpers";
import { FlightSearchForm } from "@/components/search/FlightSearchForm";
import { SearchCard } from "@/components/search/styles";
import { Price } from "@/components/client/switchers";
import { Breadcrumbs, SearchHero } from "@/components/ui";
import { Band, FaqSection, Section } from "@/components/ij";
import { DetailSection, FactGrid, TickList, type Fact } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { RouteList } from "@/components/RouteList";
import { getContact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { slugId } from "@/lib/page-guide-blocks";
import { getReplyPromise } from "@/lib/site-pages";
import { fillTokens } from "@/lib/tokens";
import { tourPath } from "@/lib/tours";
import { getActiveTours } from "@/lib/tours-data";
import { umrahVisaSlug } from "@/lib/visas";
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
        `Cheap ${v.from.name} to ${v.to.name} flights${v.airlineRows.length ? ` on ${v.airlineRows.slice(0, 3).map((a) => a.name).join(", ")}` : ""}.`,
        ["Compare airlines, flight time and baggage, and get today's fare on WhatsApp from Infinite Journey.", "Compare airlines, flight time and baggage, and get today's fare on WhatsApp.", "Get today's fare on WhatsApp."],
      ),
      image: v.to.image,
      // Plan: no thin pages in Google. Indexed only once a hand-written intro is added.
      noindex: !r.route.intro?.length,
    });
  }
  const label = r.type === "from" ? `Flights from ${r.city.name}` : `Flights to ${r.city.name}`;
  const hub = flightHubTexts[slug];
  return pageMeta({
    locale,
    path: `/flights/${slug}`,
    title: hub?.title ?? `${label}: Routes & Airlines`,
    description: hub?.description ?? `${label}: ${r.list.length === 1 ? "1 route and the airlines that fly it" : `${r.list.length} routes and the airlines that fly them`}. Compare flight times and baggage, and get today's fare on WhatsApp from Infinite Journey.`,
    image: r.city.image,
    noindex: !hubIndexable(r.list.length),
  });
}

/** /flights/from-lahore, /flights/to-dubai: the city's routes, with its own text from data/flight-hub-texts.ts. */
async function CityHub({ slug, type, city, list }: { slug: string; type: "from" | "to"; city: City; list: Route[] }) {
  const [t, locale, contact, replyPromise, visas, tours] = await Promise.all([getDictionary(), getLocale(), getContact(), getReplyPromise(), getVisas(), getActiveTours()]);
  const hub = flightHubTexts[slug];
  const fill = (x: string) => fillTokens(x, contact, replyPromise);
  const label = `Flights ${type} ${city.name}`;
  const airport = `${city.name} (${city.airport})`;
  // The place's own visa and tour, taken from any of its routes.
  const v = type === "to" ? routeView(list[0], visas, tours) : undefined;
  const cities = type === "from" ? fromHubs() : toHubs();

  const related = [
    v?.umrah && { label: "Umrah packages", href: "/umrah-packages" },
    v?.umrah && visas.some((x) => x.slug === umrahVisaSlug) && { label: "Umrah visa", href: `/visa/${umrahVisaSlug}` },
    v?.visaSlug && { label: `${v.visaName} visit visa`, href: `/visa/${v.visaSlug}` },
    v?.tour && { label: `${v.tour.name} tour`, href: tourPath(v.tour) },
    ...cities.filter((c) => c.slug !== city.slug).map((c) => ({ label: `Flights ${type} ${c.name}`, href: `/flights/${type}-${c.slug}` })),
    { label: "Baggage allowance by airline", href: "/tools/baggage-allowance" },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: label, path: `/flights/${slug}` }]} />
      <SearchHero title={hub?.h1 ?? label} sub={hub?.intro[0] ?? `${city.airportName} (${city.airport}). Pick a route for airlines, flight times and fares.`} image={city.image}>
        <SearchCard>
          <FlightSearchForm t={t.search} locale={locale} presetFrom={type === "from" ? airport : ""} presetTo={type === "to" ? airport : ""} />
        </SearchCard>
      </SearchHero>

      <Section id="routes" title={`Routes ${type} ${city.name}`} sub="Open a route for its airlines, flight time, cheapest months and airport tips.">
        <RouteList routes={list} locale={locale} />
      </Section>
      {hub ? (
        <Band>
          <div className="grid gap-10 lg:grid-cols-3">
            {hub.sections.map((x) => (
              <section key={x.title} aria-labelledby={slugId(x.title)}>
                <h2 id={slugId(x.title)} className="text-xl font-bold sm:text-2xl">{x.title}</h2>
                <InfinityRule className="mt-3 mb-4" />
                <GuideText text={x.text} fill={fill} />
              </section>
            ))}
          </div>
        </Band>
      ) : null}
      {hub ? <FaqSection title={`${label}: questions`} faqs={hub.faqs.map((f) => ({ q: f.q, a: fill(f.a) }))} /> : null}
      <Section id="related" title={t.common.related}>
        <ChipLinks links={related.map((l) => ({ ...l, href: href(locale, l.href) }))} />
      </Section>
    </>
  );
}

const ChipLinks = ({ links }: { links: { label: string; href: string }[] }) => (
  <ul className="flex flex-wrap gap-2">
    {links.map((l) => (
      <li key={l.href}>
        <Link href={l.href} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
      </li>
    ))}
  </ul>
);

export default async function FlightPage({ params }: PageProps<"/[lang]/flights/[slug]">) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) notFound();
  if (r.type !== "route") return <CityHub slug={slug} type={r.type} city={r.city} list={r.list} />;

  const route = r.route;
  const [t, locale, contact, visas, tours] = await Promise.all([getDictionary(), getLocale(), getContact(), getVisas(), getActiveTours()]);
  const v = routeView(route, visas, tours);
  const name = routeName(route);
  const src = href(locale, `/flights/${slug}`);

  const facts: Fact[] = [
    { icon: Clock, label: "Non-stop flight time", value: route.duration ?? "Depends on the routing" },
    { icon: Plane, label: "Direct or with a stop", value: v.stopsText },
    { icon: MapPin, label: "Airports", value: `${v.from.airport} → ${v.to.airport}` },
  ];

  const related = [
    v.reverse && { label: `${routeName(v.reverse)} flights`, href: href(locale, routePath(v.reverse)) },
    ...v.nearby.map((n) => ({ label: `${routeName(n)} flights`, href: href(locale, routePath(n)) })),
    { label: `Flights from ${v.from.name}`, href: href(locale, `/flights/from-${v.from.slug}`) },
    { label: `Flights to ${v.to.name}`, href: href(locale, `/flights/to-${v.to.slug}`) },
    v.tour && { label: `${v.tour.name} tour`, href: href(locale, tourPath(v.tour)) },
    v.umrah && { label: "Umrah packages", href: href(locale, "/umrah-packages") },
    { label: "Baggage allowance by airline", href: href(locale, "/tools/baggage-allowance") },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: `${name} flights`, path: `/flights/${slug}` }]} />
      <SearchHero title={`${name} Flights: Fares, Airlines & Flight Time`} image={v.to.image}>
        <SearchCard>
          <FlightSearchForm t={t.search} locale={locale} presetFrom={`${v.from.name} (${v.from.airport})`} presetTo={`${v.to.name} (${v.to.airport})`} />
        </SearchCard>
      </SearchHero>

      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          <div>
            {route.intro?.length ? (
              <div className="prose-ij max-w-none text-lg">{route.intro.map((p) => <p key={p}>{p}</p>)}</div>
            ) : (
              <p className="mb-6 text-lg leading-relaxed text-slate-700">
                Compare {v.airlineRows.length ? `${v.airlineRows.length} airline${v.airlineRows.length > 1 ? "s" : ""}` : "airlines"} on the {name} route. Send us your date and we reply with options, baggage and the price per person.
              </p>
            )}
            <FactGrid facts={facts} />
          </div>

          <DetailSection id="airlines" title={`Airlines that fly ${name}`}>
            {v.airlineRows.length ? (
              <>
                <table className="w-full border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="border-b border-slate-300 text-sm text-slate-600">
                      <th scope="col" className="py-2 pe-4 text-start font-semibold">Airline</th>
                      <th scope="col" className="py-2 pe-4 text-start font-semibold">Flight</th>
                      <th scope="col" className="py-2 text-start font-semibold">Baggage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.airlineRows.map((a) => (
                      <tr key={a.code} className="border-b border-slate-200">
                        <th scope="row" className="py-3 pe-4 text-start font-medium">{a.slug ? <Link href={href(locale, `/airlines/${a.slug}`)} className="text-brand-dark underline-offset-4 hover:underline">{a.name}</Link> : a.name}</th>
                        <td className="py-3 pe-4">{a.nonStop ? (route.duration ? `Non-stop, ${route.duration}` : "Non-stop") : "1 stop"}</td>
                        <td className="py-3">
                          <Link rel="nofollow" href={href(locale, enquiryPath("question", src, { Question: "Baggage allowance", Airline: a.name, Route: name }))} aria-label={`Ask about ${a.name} baggage`} className="text-brand-dark underline">Ask us</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-sm text-slate-500">
                  These airlines usually serve the route. Schedules change by season, and baggage depends on the fare, so we confirm both for your date.{" "}
                  <a href={`tel:${contact.phoneE164}`} className="whitespace-nowrap text-brand-dark underline">Call {contact.phoneDisplay}</a>
                </p>
              </>
            ) : (
              <p className="text-slate-700">Options on this route change by season. Send us your date and we tell you which airlines are flying that week.</p>
            )}
          </DetailSection>

          <DetailSection id="cheapest" title={`Cheapest time to fly ${name}`}>
            <p className="leading-relaxed text-slate-700">{v.cheapest}</p>
          </DetailSection>

          {route.sections?.map((x) => (
            <DetailSection key={x.title} id={slugId(x.title)} title={x.title}>
              <GuideText text={x.text} fill={(s) => s} />
            </DetailSection>
          ))}

          <DetailSection id="documents" title={v.domestic ? "What to bring to the airport" : "Visa and documents to carry"}>
            <TickList items={v.docs} />
            {v.visaSlug ? (
              <p className="mt-5 text-slate-700">
                No visa yet? <Link href={href(locale, `/visa/${v.visaSlug}`)} className="font-semibold text-brand-dark underline underline-offset-4">{v.visaName} visa: documents and how to apply</Link>
              </p>
            ) : null}
          </DetailSection>
        </div>

        <aside aria-label={`${name} ticket price`} className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-lift)] ring-1 ring-slate-200">
            <div className="relative bg-night px-6 py-5 text-white">
              <p className="text-sm text-white/75">{name} ticket price{route.fareFromPKR ? `, ${t.common.from.toLowerCase()}` : ""}</p>
              <p className="mt-1 text-2xl font-bold">{route.fareFromPKR ? <Price pkr={route.fareFromPKR} /> : "Ask for today's fare"}</p>
              {route.fareFromPKR ? <p className="mt-1 text-sm text-white/75">{route.stops === "direct" ? "one-way" : "one-way, lowest found"} · {t.common.perPerson}</p> : null}
              <span className="horizon-glow" aria-hidden />
            </div>
            <div className="p-6">
              {route.fareFromPKR && route.fareChecked ? (
                <p className="flex items-center gap-1.5 text-sm text-slate-600"><CalendarClock className="size-4 shrink-0" aria-hidden /> {t.common.fareChecked}: {formatDay(route.fareChecked)}</p>
              ) : (
                <p className="text-sm text-slate-700">Fares change during the day, so we do not print one that may be gone. Send your date: we compare the airlines and reply with the total per person, baggage included in the comparison.</p>
              )}
              <Link rel="nofollow" href={href(locale, enquiryPath("flights", src, { From: `${v.from.name} (${v.from.airport})`, To: `${v.to.name} (${v.to.airport})` }))} className="btn-primary mt-5 w-full">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
              <a href={`tel:${contact.phoneE164}`} dir="ltr" className="btn-outline mt-3 w-full"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
            </div>
          </div>
        </aside>
      </div>

      <FaqSection title={`${name} flights: questions`} faqs={v.faqs} />
      <Section id="related" title={t.common.related}>
        <ChipLinks links={related} />
      </Section>
    </>
  );
}
