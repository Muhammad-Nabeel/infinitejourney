import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, ShieldCheck, Users } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { formatDay } from "@/lib/dates";
import {
  cheapestPrices,
  countryPath,
  durationLabel,
  isSchengenMember,
  money,
  regionLabel,
  sharedAgeLoadings,
  ageLoadingText,
  type CountrySummary,
  type InsuranceCountry,
} from "@/lib/insurance";
import { countryDescription, defaultFaqs, defaultIntro, defaultRequirements, defaultTitle } from "@/lib/insurance-country-content";
import { getActiveCountries, getActivePlans, getCountryPage, getIndexableCountries, orNone } from "@/lib/insurance-data";
import { formCountries, formDurations } from "@/lib/insurance-form";
import { umrahVisaSlug } from "@/lib/visas";
import { getVisas } from "@/lib/visas-data";
import { Breadcrumbs } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { BookingCard, DetailSection, DetailTitle, TickList } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { InsuranceSearchForm } from "@/components/search/InsuranceSearchForm";
import { Amount } from "@/components/insurance/Amount";

/*
 * /travel-insurance/<country>, as EasyTrip's country pages (travel-app/src/app/travel-insurance/[slug]/page.tsx) on our
 * detail kit (docs/FRONTEND_REDESIGN_PLAN.md §4b): title → main column (search, prices, requirements, cover, details,
 * other countries) beside the booking card → FAQ. Text from Admin → Insurance Countries; what is left empty there comes
 * from insurance-country-content.ts. Prices from Admin → Insurance Plans.
 *
 * SEO: noindex and out of the sitemap until the country is marked indexable (thin-page risk); "Last updated" is the
 * country's revised_at, which moves only when its own text changes. Schema: breadcrumbs and FAQPage (from the visible
 * FAQ), no new types (§7 rule 24). Indexable pages are built at deploy, others on their first visit; admin saves
 * refresh them (insuranceTag).
 */

export async function generateStaticParams() {
  return (await orNone(getIndexableCountries())).map((c) => ({ slug: c.slug }));
}

type Props = PageProps<"/[lang]/travel-insurance/[slug]">;

const COVER = [
  "Emergency medical treatment and hospital stays abroad, up to the plan's limit",
  "COVID-19 treatment in hospital (and quarantine within hospital premises)",
  "Medical evacuation and repatriation to Pakistan",
];
const RELATED = 12;

async function load(slug: string) {
  const country = await getCountryPage(slug);
  if (!country) return null;
  const plans = await orNone(getActivePlans());
  const individual = cheapestPrices(plans, country.region, "individual");
  const family = new Map(cheapestPrices(plans, country.region, "family").map((p) => [p.duration, p]));
  return { country, plans, individual, family };
}

/** This country's visa guide on our site, if we have one. */
async function visaFor(c: Pick<InsuranceCountry, "code" | "name">) {
  const visas = await getVisas();
  if (isSchengenMember(c.code)) return visas.find((v) => v.slug === "schengen-visa");
  const alias: Record<string, string> = { AE: "United Arab Emirates", GB: "United Kingdom" };
  return visas.find((v) => v.country === (alias[c.code] ?? c.name) && v.slug !== umrahVisaSlug);
}

/**
 * Other countries on the same price region: first the pages with their own text (they are in Google), then the rest,
 * starting after this one so the links spread across the list.
 */
function related(all: CountrySummary[], c: InsuranceCountry) {
  const same = all.filter((x) => x.region === c.region);
  const i = same.findIndex((x) => x.code === c.code);
  const others = [...same.slice(i + 1), ...same.slice(0, Math.max(i, 0))];
  return [...others.filter((x) => x.indexable), ...others.filter((x) => !x.indexable)].slice(0, RELATED);
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = await load(slug);
  if (!page) return {};
  const { country: c, individual } = page;
  const from = individual[0] ? money(individual[0].price, individual[0].currency) : null;
  return pageMeta({
    locale: await getLocale(),
    path: countryPath(c),
    title: c.seo_title || defaultTitle(c.code, c.name, c.region),
    description: countryDescription(c, from),
    // Admin → Insurance Countries → "Show in Google".
    noindex: !c.indexable,
  });
}

export default async function InsuranceCountryPage({ params }: Props) {
  const { slug } = await params;
  const [page, t, locale] = await Promise.all([load(slug), getDictionary(), getLocale()]);
  if (!page) notFound();
  const { country: c, plans, individual, family } = page;
  const countries = await orNone(getActiveCountries());

  const path = countryPath(c);
  const title = `${c.name} travel insurance`;
  const intro = c.intro || defaultIntro(c.code, c.name, c.region);
  const requirements = c.requirements || defaultRequirements(c.code, c.name, c.region);
  const faqs = c.faqs.length ? c.faqs : defaultFaqs(c.code, c.name, c.region);
  const visa = await visaFor(c);
  const others = related(countries, c);
  const regionPlans = plans.filter((p) => p.regions.includes(c.region));
  const insurers = [...new Set(regionPlans.map((p) => p.insurer))];
  const amount = (cover: string) => Number(cover.replace(/[^\d]/g, "")) || 0;
  const covers = [...new Set(regionPlans.map((p) => p.coverage))].sort((a, b) => amount(a) - amount(b));
  const ages = sharedAgeLoadings(regionPlans);
  const from = individual[0];
  const lengths = individual.length ? `${durationLabel(individual[0].duration).replace(/ \(.*\)/, "")} to ${durationLabel(individual.at(-1)!.duration).replace(/ \(.*\)/, "")}` : "";

  return (
    <>
      <Breadcrumbs
        locale={locale}
        items={[
          { name: t.common.home, path: "/" },
          { name: t.nav.insurance, path: "/travel-insurance" },
          { name: c.name, path },
        ]}
      />
      <DetailTitle
        title={title}
        summary={intro}
        badge={`${regionLabel(c.region)} plans`}
        chips={[
          ...(lengths ? [{ icon: Clock, text: lengths }] : []),
          { icon: Users, text: "Individual or family" },
          ...(covers.length ? [{ icon: ShieldCheck, text: covers.length > 1 ? `${covers[0]} to ${covers.at(-1)} cover` : `${covers[0]} cover` }] : []),
        ]}
      />

      <div className="container-page grid gap-10 pb-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-14">
          <DetailSection id="compare" title={`Compare ${c.name} travel insurance`} sub={`Choose your starting date to see every plan that covers ${c.name}. You can then narrow the list by trip length, individual or family, insurer and medical cover, and book online.`}>
            <div className="rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-lift)] ring-1 ring-slate-200">
              <InsuranceSearchForm t={t.search} s={t.insuranceSearch} locale={locale} countries={formCountries(countries)} durations={formDurations(plans)} initial={{ country: c.code }} />
            </div>
          </DetailSection>

          {individual.length ? (
            <DetailSection id="prices" title={`${c.name} travel insurance prices`} sub="The cheapest plan for each trip length. Search your trip to see every plan.">
              <div className="overflow-x-auto rounded-[var(--radius-card)] ring-1 ring-slate-200">
                <table className="w-full text-sm">
                  <caption className="sr-only">{c.name} travel insurance starting prices</caption>
                  <thead className="bg-accent-soft/70">
                    <tr>
                      <th scope="col" className="px-3 py-3 text-start font-semibold sm:px-4">Trip length</th>
                      <th scope="col" className="px-3 py-3 text-end font-semibold sm:px-4">Per person</th>
                      <th scope="col" className="px-3 py-3 text-end font-semibold sm:px-4">Family plan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {individual.map((row) => {
                      const fam = family.get(row.duration);
                      return (
                        <tr key={row.duration}>
                          <th scope="row" className="px-3 py-3 text-start font-medium sm:px-4">{durationLabel(row.duration)}</th>
                          <td className="px-3 py-3 text-end whitespace-nowrap sm:px-4"><Amount value={row.price} currency={row.currency} /></td>
                          <td className="px-3 py-3 text-end whitespace-nowrap sm:px-4">{fam ? <Amount value={fam.price} currency={fam.currency} /> : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-slate-600">
                Prices per person are for travellers up to 65. {ages ? ageLoadingText(ages) : ""} A family plan covers a husband, wife and up to 3 children under 18.
              </p>
            </DetailSection>
          ) : null}

          <DetailSection id="requirements" title={`Travel insurance requirements for ${c.name}`}>
            <GuideText text={requirements} fill={(x) => x} />
            {visa ? (
              <p className="mt-5">
                <Link href={href(locale, `/visa/${visa.slug}`)} className="font-semibold text-brand-dark underline-offset-4 hover:underline">
                  {visa.label}: documents and steps
                </Link>
              </p>
            ) : null}
          </DetailSection>

          <DetailSection id="cover" title="What the plans cover">
            <TickList items={[...COVER, isSchengenMember(c.code) ? "A policy letter in your name for your visa file" : "A policy letter in your name"]} cols={2} />
          </DetailSection>

          {c.details ? (
            <DetailSection id="details" title={`More about ${c.name} travel insurance`}>
              <GuideText text={c.details} fill={(x) => x} />
            </DetailSection>
          ) : null}

          {others.length ? (
            <DetailSection id="other-countries" title={`More countries on the same plans as ${c.name}`}>
              <ul className="flex flex-wrap gap-2">
                {others.map((o) => (
                  <li key={o.code}>
                    <Link href={href(locale, countryPath(o))} className="chip hover:border-brand hover:text-brand-dark">
                      {o.name} travel insurance
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-5">
                <Link href={href(locale, "/travel-insurance")} className="font-semibold text-brand-dark underline-offset-4 hover:underline">
                  All travel insurance plans and countries
                </Link>
              </p>
            </DetailSection>
          ) : null}

          <p className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays className="size-4" aria-hidden /> Last updated <time dateTime={c.revised_at.slice(0, 10)}>{formatDay(c.revised_at.slice(0, 10))}</time>
          </p>
        </div>

        <BookingCard
          label={`Get ${c.name} travel insurance`}
          priceLabel={from ? "From" : undefined}
          price={from ? <Amount value={from.price} currency={from.currency} /> : "Price on request"}
          basis={from ? `per person, ${durationLabel(from.duration)}` : undefined}
          rows={[
            { label: "Region", value: regionLabel(c.region) },
            ...(lengths ? [{ label: "Trip length", value: lengths }] : []),
            { label: "Plans", value: "Individual or family" },
            ...(insurers.length ? [{ label: "Insurer", value: insurers.join(", ") }] : []),
          ]}
          notes={["Book online, pay by bank transfer or at our office", "Policy sent on WhatsApp and email", "Your adviser helps before and after you buy"]}
        >
          <a href="#compare" className="btn-primary w-full justify-center">Compare and book</a>
          <Link rel="nofollow" href={href(locale, enquiryPath("insurance", href(locale, countryPath(c)), { Destination: c.name }))} className="btn-outline mt-3 w-full justify-center">Send a request</Link>
        </BookingCard>
      </div>

      <FaqSection title={`${c.name} travel insurance: questions`} faqs={faqs} />
    </>
  );
}
