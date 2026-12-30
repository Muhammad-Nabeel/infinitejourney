import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { getTransport } from "@/lib/catalog-views";
import { formatDay } from "@/lib/dates";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { SearchCard } from "@/components/search/styles";
import { Price } from "@/components/client/switchers";
import { TransportSearch } from "@/components/client/TransportSearch";
import { Breadcrumbs, PageHero, SearchHero } from "@/components/ui";
import { Section } from "@/components/ij";

/** Out of Google while there is no route with a price (Admin → Transport Routes). */
export async function generateMetadata() {
  return seoMeta("transport", { noindex: !(await getTransport()).length });
}

const hero = { title: "Airport Transfers and City Transport", sub: "A private vehicle at a fixed price for the whole journey. Choose your route and the vehicle that fits your group and bags.", image: "/images/banners/umrah.jpg" };

export default async function TransportPage() {
  const [t, locale, routes] = await Promise.all([getDictionary(), getLocale(), getTransport()]);
  const crumbs = <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.transport, path: "/transport" }]} />;
  const quote = href(locale, enquiryPath("transport", href(locale, "/transport"), { Request: "Transport quote" }));

  if (!routes.length) {
    return (
      <>
        {crumbs}
        <PageHero {...hero} sub="Send us your route, date and number of passengers, and we reply with the vehicle and its price.">
          <Link rel="nofollow" href={quote} className="btn-primary">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
        </PageHero>
      </>
    );
  }
  return (
    <>
      {crumbs}
      <SearchHero {...hero}>
        <SearchCard><TransportSearch routes={routes} locale={locale} /></SearchCard>
      </SearchHero>
      <Section id="prices" title="Transport prices by route" sub="Per vehicle, not per person.">
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {routes.map((r) => (
            <li key={r.id} className="card p-5">
              <h3 className="text-lg leading-snug font-semibold">{r.from.name} to {r.to.name}</h3>
              <p className="muted text-sm">{r.bothWays ? "The same price in both directions" : "One way"}{r.checked ? ` · checked ${formatDay(r.checked)}` : ""}</p>
              <table aria-label={`Prices from ${r.from.name} to ${r.to.name}`} className="mt-3 w-full text-sm">
                <tbody>
                  {r.fares.map(({ vehicle: v, price }) => (
                    <tr key={v.id} className="border-t border-slate-200">
                      <th scope="row" className="py-2 pe-3 text-start font-medium">{v.name}<span className="block font-normal text-slate-600">{v.seats} passengers, {v.bags} bags</span></th>
                      <td className="py-2 text-end font-semibold"><Price pkr={price} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {r.notes ? <p className="mt-3 text-sm text-slate-600">{r.notes}</p> : null}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-slate-700">Is your journey not listed? <Link rel="nofollow" href={quote} className="font-semibold text-brand-dark underline underline-offset-4">Ask for a transport quote</Link></p>
      </Section>
    </>
  );
}
