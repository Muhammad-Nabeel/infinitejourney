import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { searchOptions } from "@/lib/search-props";
import { waLink } from "@/lib/whatsapp";
import { routes } from "@/data/routes";
import { fromHubs } from "@/lib/route-helpers";
import { SearchBox } from "@/components/client/SearchBox";
import { RouteList } from "@/components/RouteList";
import { Breadcrumbs, PageHero, Faq } from "@/components/ui";
import { AirlineLogos } from "@/components/sections";
import { WhatsAppIcon } from "@/components/brand-icons";
import { getContact } from "@/lib/contact";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { GuideHeading, GuideText, PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("flights");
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
      <PageHero {...await getBanner("flights")}>
        <SearchBox t={t.search} locale={locale} {...searchOptions} tabs={["flights"]} />
      </PageHero>

      <PageGuideBlocks
        guide={await getPageGuide("flights")}
        locale={locale}
        auto={{
          "flight-routes": (b) => (
            <>
              <GuideHeading block={b} />
              <div className="space-y-12">
                {groups.map((g) => (
                  <div key={g.key}>
                    {b.title ? <h3 className="mb-5 text-xl font-bold">{g.title}</h3> : <h2 className="h2 mb-5">{g.title}</h2>}
                    <RouteList routes={routes.filter((r) => r.group === g.key)} locale={locale} />
                  </div>
                ))}
              </div>
            </>
          ),
          "flight-hubs": (b) => (
            <>
              {b.title ? <h2 className="mb-3 text-lg font-bold">{b.title}</h2> : null}
              {b.text ? <div className="mb-4 max-w-3xl"><GuideText text={b.text} fill={(x) => x} /></div> : null}
              <ul className="flex flex-wrap gap-2">
                {fromHubs().map((c) => (
                  <li key={c.slug}><Link href={href(locale, `/flights/from-${c.slug}`)} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm hover:border-brand">Flights from {c.name}</Link></li>
                ))}
              </ul>
            </>
          ),
          "insurance-quote": (b) => (
            <section className="section bg-sand">
              <div className="container-page grid items-center gap-8 md:grid-cols-2">
                <div>
                  <ShieldCheck className="size-10 text-brand" aria-hidden />
                  {b.title ? <h2 className="h2 mt-3">{b.title}</h2> : null}
                  {b.text ? <div className="mt-3"><GuideText text={b.text} fill={(x) => x} /></div> : null}
                </div>
                <div className="card p-6">
                  <p className="font-semibold">Ask for a travel insurance quote</p>
                  <p className="mt-1 text-sm text-slate-600">Tell us your destination, dates and ages of travellers.</p>
                  <a href={waLink(contact.whatsapp, "Assalam o Alaikum, I need travel insurance.\nDestination: \nDates: \nTravellers and ages: ")} target="_blank" rel="noopener" className="btn-wa mt-4"><WhatsAppIcon /> {t.common.askWhatsapp}</a>
                </div>
              </div>
            </section>
          ),
          "airline-logos": (b) => <AirlineLogos t={t} locale={locale} title={b.title} />,
        }}
      />
      <Faq title={t.common.faq} faqs={await getFaqs("flights")} />
    </>
  );
}
