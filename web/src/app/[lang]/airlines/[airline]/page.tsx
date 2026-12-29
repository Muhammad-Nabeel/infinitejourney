import { InfinityRule } from "@/components/ij/motifs";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { isRemoteImage } from "@/lib/image-ref";
import { slugId } from "@/lib/page-guide-blocks";
import { shortAirline } from "@/lib/flights";
import { airlineMeta, getFlights } from "@/lib/flights-data";
import { RouteList } from "@/components/RouteList";
import { Breadcrumbs } from "@/components/ui";
import { FaqSection, Section } from "@/components/ij";
import { BaggageTable } from "@/components/BaggageTable";
import { GuideText } from "@/components/PageGuide";
import { getContact } from "@/lib/contact";

/** Airlines come from Admin → Airline Partners. One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return (await getFlights()).airlines.map((a) => ({ airline: a.slug }));
}

const heading = "mb-3 text-xl font-bold sm:text-2xl";

export async function generateMetadata({ params }: PageProps<"/[lang]/airlines/[airline]">) {
  const flights = await getFlights();
  const a = flights.airlineBySlug((await params).airline);
  if (!a) return {};
  return pageMeta({
    locale: await getLocale(),
    path: `/airlines/${a.slug}`,
    ...airlineMeta(a),
    // Plan: no thin pages in Google. Indexed only with routes and an introduction (Admin → Airline Partners).
    noindex: !a.text || !flights.servedBy(a.iata).length,
  });
}

export default async function AirlinePage({ params }: PageProps<"/[lang]/airlines/[airline]">) {
  const flights = await getFlights();
  const a = flights.airlineBySlug((await params).airline);
  if (!a) notFound();
  const [t, locale, contact] = await Promise.all([getDictionary(), getLocale(), getContact()]);
  const name = shortAirline(a.name);
  const served = flights.servedBy(a.iata);
  const others = flights.flyingAirlines.filter((x) => x.slug !== a.slug && x.text);
  const quote = href(locale, enquiryPath("flights", href(locale, `/airlines/${a.slug}`), { Airline: a.name }));

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: a.name, path: `/airlines/${a.slug}` }]} />
      <header className="container-page pt-10">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          {a.logo ? <Image src={a.logo} unoptimized={isRemoteImage(a.logo)} alt={`${a.name} logo`} width={160} height={80} className="h-16 w-auto object-contain" /> : null}
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{a.grounded ? a.name : `${a.name} Tickets from Pakistan`}</h1>
        </div>
        <div className="mt-6 max-w-3xl space-y-4 text-lg leading-relaxed text-slate-700">
          {a.grounded ? (
            <p>{a.grounded} If you hold an old booking, contact the airline about a refund. For new travel, compare the airlines below or send us your route and date.</p>
          ) : a.text ? (
            <>
              {a.text.intro.map((p) => <p key={p}>{p}</p>)}
              <p className="text-base">{a.text.from ? <><strong className="font-semibold text-navy-900">{name} flies from:</strong> {a.text.from}. </> : null}<strong className="font-semibold text-navy-900">Home base:</strong> {a.hub}. <strong className="font-semibold text-navy-900">Airline code:</strong> {a.iata}.</p>
            </>
          ) : (
            <p>Send us your route and date: we compare {name} with other airlines on price, timing and baggage, and reply with the total per person.</p>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link rel="nofollow" href={quote} className="btn-primary">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
          <a href={`tel:${contact.phoneE164}`} dir="ltr" className="btn-outline"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
        </div>
      </header>

      {a.text && (a.text.baggage.length || a.text.sections.length) ? (
        <div className="container-page grid gap-10 py-12 sm:py-14 lg:grid-cols-3">
          {a.text.baggage.length ? <section aria-labelledby="baggage-title">
            <h2 id="baggage-title" className={heading}>{name} baggage allowance</h2>
            <InfinityRule className="mb-4" />
            <BaggageTable rows={a.text.baggage} label={`${name} economy baggage by fare`} />
            <p className="mt-4 text-sm text-slate-600">
              Economy class, checked in December 2026. Allowances change by route and offer, so go by your ticket or the{" "}
              <a href={a.baggageUrl} target="_blank" rel="noopener" className="text-brand-dark underline">{name} website</a>.{" "}
              <Link href={href(locale, "/tools/baggage-allowance")} className="text-brand-dark underline">Compare baggage by airline</Link>
            </p>
          </section> : null}
          {a.text.sections.map((x) => (
            <section key={x.title} aria-labelledby={slugId(x.title)}>
              <h2 id={slugId(x.title)} className={heading}>{x.title}</h2>
              <InfinityRule className="mb-4" />
              <GuideText text={x.text} fill={(s) => s} />
            </section>
          ))}
        </div>
      ) : null}

      {served.length ? (
        <Section id="routes" title={`${name} routes from Pakistan`} className={a.text ? "" : "pt-0"}>
          <RouteList routes={served} locale={locale} airline={a.iata} />
        </Section>
      ) : null}
      {a.text?.faqs.length ? <FaqSection title={`${name}: questions`} faqs={a.text.faqs} /> : null}
      <Section id="other-airlines" title="Other airlines from Pakistan">
        <ul className="flex flex-wrap gap-2">
          {others.map((x) => (
            <li key={x.slug}>
              <Link href={href(locale, `/airlines/${x.slug}`)} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{shortAirline(x.name)}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
