import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { searchOptions } from "@/lib/search-props";
import { waLink } from "@/lib/whatsapp";
import { routes } from "@/data/routes";
import { fromHubs } from "@/lib/route-helpers";
import { SearchBox } from "@/components/client/SearchBox";
import { RouteList } from "@/components/RouteList";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { AirlineLogos } from "@/components/sections";
import { WhatsAppIcon } from "@/components/brand-icons";
import { getContact } from "@/lib/contact";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/flights",
    title: "Cheap Flights & Air Tickets from Pakistan",
    description: "Air tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Jeddah, London and more, plus domestic flights. Compare airlines and get fares on WhatsApp.",
  });
}

const groups = [
  { key: "gulf", title: "Gulf and Saudi Arabia" },
  { key: "uk-europe", title: "UK and Europe" },
  { key: "asia", title: "Asia holidays" },
  { key: "domestic", title: "Domestic flights in Pakistan" },
] as const;

export default async function FlightsPage() {
  const contact = await getContact();
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }]} />
      <PageHero title="Cheap Flights from Pakistan" sub="Domestic and international air tickets. Search once and we compare airlines for you, then send options on WhatsApp." image="/images/london-tower.jpg">
        <SearchBox t={t.search} locale={locale} {...searchOptions} tabs={["flights"]} />
      </PageHero>

      <section className="section container-page space-y-12">
        {groups.map((g) => (
          <div key={g.key}>
            <h2 className="h2 mb-5">{g.title}</h2>
            <RouteList routes={routes.filter((r) => r.group === g.key)} locale={locale} />
          </div>
        ))}
        <div>
          <h2 className="mb-3 text-lg font-bold">Flights by departure city</h2>
          <ul className="flex flex-wrap gap-2">
            {fromHubs().map((c) => (
              <li key={c.slug}><Link href={href(locale, `/flights/from-${c.slug}`)} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm hover:border-brand">Flights from {c.name}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="insurance" className="section scroll-mt-28 bg-sand">
        <div className="container-page grid items-center gap-8 md:grid-cols-2">
          <div>
            <ShieldCheck className="size-10 text-brand" aria-hidden />
            <h2 className="h2 mt-3">Travel insurance</h2>
            <p className="mt-3 text-slate-700">Add travel medical insurance to your flight, visa or Umrah booking. It is required for Schengen visas and strongly recommended for every trip. We arrange cover for the exact dates of your trip, and you pay with your ticket.</p>
          </div>
          <div className="card p-6">
            <p className="font-semibold">Ask for a travel insurance quote</p>
            <p className="mt-1 text-sm text-slate-600">Tell us your destination, dates and ages of travellers.</p>
            <a href={waLink(contact.whatsapp, "Assalam o Alaikum, I need travel insurance.\nDestination: \nDates: \nTravellers and ages: ")} target="_blank" rel="noopener" className="btn-wa mt-4"><WhatsAppIcon /> {t.common.askWhatsapp}</a>
          </div>
        </div>
      </section>

      <AirlineLogos t={t} locale={locale} />
    </>
  );
}
