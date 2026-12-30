import { InfinityRule, TripCard } from "@/components/ij";
import { flagOf } from "@/lib/flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { enquiryPath } from "@/lib/enquiry";
import { cities } from "@/data/places";
import { calculatorRates } from "@/data/umrah";
import { toolList } from "@/data/tools";
import { PnrConverter } from "@/components/client/PnrConverter";
import { UmrahCalculator } from "@/components/client/UmrahCalculator";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { BaggageTable } from "@/components/BaggageTable";
import { getContact } from "@/lib/contact";
import { shortAirline } from "@/lib/flights";
import { getFlights } from "@/lib/flights-data";
import { getVisas } from "@/lib/visas-data";

export const dynamicParams = false;
export const generateStaticParams = () => toolList.map((t) => ({ tool: t.slug }));

const meta: Record<string, { title: string; h1: string; description: string }> = {
  "pnr-converter": { title: "PNR Converter: Turn a Booking into a Clean Itinerary", h1: "PNR Converter", description: "Free PNR converter: paste Amadeus or Sabre flight segments and get a clean, readable itinerary with dates and flight times, ready to share on WhatsApp." },
  "umrah-cost-calculator": { title: "Umrah Cost Calculator from Pakistan", h1: "Umrah Cost Calculator", description: "Estimate your Umrah cost from Pakistan by number of travellers, nights and hotel level in Makkah and Madinah, then get an exact quote on WhatsApp." },
  "visa-checker": { title: "Visa Checker for Pakistani Passport Holders", h1: "Visa Checker", description: "Visa checker for Pakistani passport holders: pick a country to see the documents, the steps and how to apply from Pakistan, with help on WhatsApp." },
  "baggage-allowance": { title: "Baggage Allowance by Airline: PIA, Airblue, Emirates", h1: "Baggage Allowance by Airline from Pakistan", description: "Baggage allowance in kg for PIA, Airblue, Fly Jinnah, AirSial, Emirates, flydubai, Qatar Airways and Saudia, by fare type, for flights from Pakistan." },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/[tool]">) {
  const { tool } = await params;
  const m = meta[tool];
  if (!m) return {};
  return pageMeta({ locale: await getLocale(), path: `/tools/${tool}`, title: m.title, description: m.description });
}

export default async function ToolPage({ params }: PageProps<"/[lang]/tools/[tool]">) {
  const [contact, { airlines, flyingAirlines }] = await Promise.all([getContact(), getFlights()]);
  const { tool } = await params;
  const m = meta[tool];
  if (!m) notFound();
  const t = await getDictionary();
  const locale = await getLocale();

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tools, path: "/tools" }, { name: m.h1, path: `/tools/${tool}` }]} />
      <PageHero title={m.h1} sub={m.description} image="/images/plane-sunrise.jpg" />
      <section className="section container-page">
        {tool === "pnr-converter" && <><h2 className="h2">Convert your booking</h2><InfinityRule className="mt-4 mb-6" /></>}
        {tool === "pnr-converter" && (
          <PnrConverter
            airlines={Object.fromEntries(airlines.map((a) => [a.iata, a.name.split(" (")[0]]))}
            airports={Object.fromEntries(cities.map((c) => [c.airport, c.name]))}
          />
        )}

        {tool === "umrah-cost-calculator" && <><h2 className="h2">Estimate your Umrah cost</h2><InfinityRule className="mt-4 mb-6" /></>}
        {tool === "umrah-cost-calculator" && <UmrahCalculator rates={calculatorRates} locale={locale} />}

        {tool === "visa-checker" && <><h2 className="h2">Choose a country</h2><InfinityRule className="mt-4 mb-6" /></>}
        {tool === "visa-checker" && (
          <ul className="grid-even">
            {(await getVisas()).map((v) => (
              <li key={v.slug}><TripCard flag={flagOf(v.country)} href={href(locale, `/visa/${v.slug}`)} image={v.image} title={v.label} alt={v.imageAlt} text={`${v.documents.length} documents · ${v.steps.length} steps`} /></li>
            ))}
          </ul>
        )}

        {tool === "baggage-allowance" && (
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="prose-ij lg:col-span-1 [&>h2]:mt-0">
              <h2>What to check</h2>
              <ul>
                <li>Your allowance depends on the airline, route and fare type, not only the airline.</li>
                <li>The cheapest fares on low-cost airlines can be hand-baggage only.</li>
                <li>Some routes use the piece system (for example 2 × 23 kg); others use total weight (for example 30 kg).</li>
                <li>Hand baggage is usually 7 kg; check size limits too.</li>
                <li>Zamzam water on return flights from Saudi Arabia follows the airline&apos;s own rules.</li>
                <li>Buying extra baggage with your ticket is cheaper than paying at the airport.</li>
              </ul>
              <p>Your quote from us always states the baggage included. Ask us to add extra bags before you fly.</p>
            </div>
            <div className="lg:col-span-2">
              <h2 className="h2">Economy baggage in kg, airline by airline</h2>
              <InfinityRule className="mt-4 mb-5" />
              <p className="mb-6 text-slate-700">Checked in December 2026. Airlines change these limits by route and offer, so your ticket always decides. Call us on {contact.phoneDisplay} to confirm yours before you book.</p>
              <ul className="grid gap-4 sm:grid-cols-2">
                {flyingAirlines.filter((a) => a.text?.baggage.length).map((a) => (
                  <li key={a.slug} className="card p-5">
                    <h3 className="font-semibold"><Link href={href(locale, `/airlines/${a.slug}`)} className="text-brand-dark underline-offset-4 hover:underline">{shortAirline(a.name)} baggage</Link></h3>
                    <div className="mt-2"><BaggageTable rows={a.text!.baggage} label={`${shortAirline(a.name)} economy baggage by fare`} /></div>
                  </li>
                ))}
              </ul>
              <h2 className="mt-10 text-xl font-bold">Other airlines</h2>
              <InfinityRule className="mt-3 mb-4" />
              <ul className="grid gap-3 sm:grid-cols-2">
                {flyingAirlines.filter((a) => !a.text?.baggage.length).map((a) => (
                  <li key={a.slug} className="card flex items-center justify-between gap-3 p-4">
                    <Link href={href(locale, `/airlines/${a.slug}`)} className="font-medium hover:text-brand-dark hover:underline">{a.name}</Link>
                    <Link rel="nofollow" href={href(locale, enquiryPath("question", href(locale, `/tools/${tool}`), { Question: "Baggage allowance", Airline: a.name }))} aria-label={`Confirm ${a.name} baggage`} className="shrink-0 text-sm text-brand-dark underline">Confirm baggage</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
