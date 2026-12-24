import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { airlines, airlineBySlug } from "@/data/airlines";
import { routes } from "@/data/routes";
import { RouteList } from "@/components/RouteList";
import { Breadcrumbs } from "@/components/ui";
import { getContact } from "@/lib/contact";

export const dynamicParams = false;
export const generateStaticParams = () => airlines.map((a) => ({ airline: a.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/airlines/[airline]">) {
  const a = airlineBySlug((await params).airline);
  if (!a) return {};
  const count = routes.filter((r) => r.airlines.includes(a.iata)).length;
  return pageMeta({
    locale: await getLocale(),
    path: `/airlines/${a.slug}`,
    title: `${a.name} Tickets from Pakistan`,
    description: `Book ${a.name} tickets from Pakistan with Infinite Journey: ${count} ${count === 1 ? "route" : "routes"}, flight times, baggage tips and today's fares on WhatsApp.`,
    noindex: count === 0,
  });
}

export default async function AirlinePage({ params }: PageProps<"/[lang]/airlines/[airline]">) {
  const contact = await getContact();
  const a = airlineBySlug((await params).airline);
  if (!a) notFound();
  const t = await getDictionary();
  const locale = await getLocale();
  const served = routes.filter((r) => r.airlines.includes(a.iata));

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }, { name: a.name, path: `/airlines/${a.slug}` }]} />
      <section className="container-page py-10">
        <div className="flex flex-wrap items-center gap-6">
          {a.logo ? <Image src={a.logo} alt={`${a.name} logo`} width={160} height={80} className="h-16 w-auto object-contain" /> : null}
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{a.name} Tickets from Pakistan</h1>
            <p className="mt-2 text-slate-600">Airline code {a.iata} · Hub: {a.hub}</p>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700">
          We book {a.name} on the routes below and on many more. Send us your route and date: we compare {a.name} with other airlines on price, timing and baggage, and reply on WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link rel="nofollow" href={href(locale, enquiryPath("flights", href(locale, `/airlines/${a.slug}`), { Airline: a.name }))} className="btn-primary">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
          <a href={`tel:${contact.phoneE164}`} className="btn-outline">Confirm baggage on call: {contact.phoneDisplay}</a>
        </div>
      </section>
      {served.length ? (
        <section className="container-page pb-16">
          <h2 className="h2 mb-5">{a.name.split(" (")[0]} routes we sell</h2>
          <RouteList routes={served} locale={locale} />
        </section>
      ) : null}
    </>
  );
}
