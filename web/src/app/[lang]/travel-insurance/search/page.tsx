import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, Info, MapPin, ShieldCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { formatDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { enquiryPath } from "@/lib/enquiry";
import { pageMeta } from "@/lib/seo";
import { ageLoadingText, countryPath, durationLabel, insuranceDurations, insuranceTypes, isSchengenMember, parseInsuranceSearch, plansFor, regionLabel, searchQuery, visaNote, type InsurancePlan } from "@/lib/insurance";
import { getActiveCountries, getActivePlans } from "@/lib/insurance-data";
import { formCountries, formDurations } from "@/lib/insurance-form";
import { InsuranceSearchForm, type InsuranceFormInitial } from "@/components/search/InsuranceSearchForm";
import { InsuranceResults } from "@/components/insurance/InsuranceResults";
import { Breadcrumbs } from "@/components/ui";

/*
 * Plan comparison for one trip, as EasyTrip's /travel-insurance/search: every active plan that covers the country's
 * region and is sold for the length and type, cheapest first, with the filters beside them. "Book" opens the booking
 * form (/travel-insurance/book). noindex and not in the sitemap: it is a results page, one per search.
 */

type Props = PageProps<"/[lang]/travel-insurance/search">;

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/travel-insurance/search",
    title: "Compare Travel Insurance Plans",
    description: "Compare travel insurance plans and prices for your trip from Pakistan: individual and family cover. Book a plan online and an adviser follows up.",
    noindex: true,
  });
}

export default async function InsuranceSearchPage({ searchParams }: Props) {
  const [t, locale, params] = await Promise.all([getDictionary(), getLocale(), searchParams]);
  let countries: Awaited<ReturnType<typeof getActiveCountries>> = [];
  let plans: InsurancePlan[] = [];
  let failed = false;
  try {
    [countries, plans] = await Promise.all([getActiveCountries(), getActivePlans()]);
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    failed = true;
  }
  const search = parseInsuranceSearch(params, countries);
  const crumbs = [
    { name: t.common.home, path: "/" },
    { name: t.nav.insurance, path: "/travel-insurance" },
    { name: "Compare plans", path: "/travel-insurance/search" },
  ];
  const form = (initial?: InsuranceFormInitial, choose = false) => (
    <InsuranceSearchForm t={t.search} s={t.insuranceSearch} locale={locale} countries={formCountries(countries)} durations={formDurations(plans)} initial={initial} choose={choose} />
  );

  if (!search) {
    // A link without a (valid) starting date keeps its country, so only the date is left to choose
    const country = countries.find((c) => c.code === (typeof params.country === "string" ? params.country.toUpperCase() : ""));
    return (
      <>
        <Breadcrumbs locale={locale} items={crumbs} />
        <div className="container-page py-10">
          <h1 className="h2">Compare travel insurance</h1>
          {failed ? <p className="mt-4 text-slate-700">Plans can&apos;t be loaded right now. Please try again in a minute, or call us.</p> : <p className="mt-3 text-slate-700">Choose your destination and starting date to see every plan and its price.</p>}
          <div className="card mt-6 shadow-[var(--shadow-lift)]">{form(country ? { country: country.code } : undefined)}</div>
        </div>
      </>
    );
  }

  const { country, duration, type, start } = search;
  const covering = (d: typeof duration, x: typeof type) => plansFor(plans, country.region, d, x);
  const matches = covering(duration, type);
  // Only offer lengths and types that have a plan for this country, plus the current ones
  const lengths = insuranceDurations.filter((d) => d.code === duration || covering(d.code, type).length);
  const types = insuranceTypes.filter((x) => x.code === type || covering(duration, x.code).length);
  const typeLabel = type === "family" ? "Family" : "Individual";
  const note = visaNote(country.code);
  const query = searchQuery(search);

  return (
    <>
      <Breadcrumbs locale={locale} items={crumbs} />
      <header className="container-page py-8">
        <p className="chip mb-3 border-brand/25 bg-accent-soft text-brand-dark">
          <ShieldCheck className="size-4" aria-hidden /> {regionLabel(country.region)} plans
        </p>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Travel insurance for {country.name}</h1>
            <p className="mt-2 text-slate-700">{durationLabel(duration)} from {formatDay(start)} · {typeLabel}</p>
          </div>
          <Link href={href(locale, countryPath(country))} className="link-all text-sm">
            About travel insurance for {country.name} <ArrowRight className="btn-arrow size-4" aria-hidden />
          </Link>
        </div>
        <details className="card group/search mt-6">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-3 rounded-[var(--radius-card)] px-5 py-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-brand" aria-hidden /> {country.name}</span>
            <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-brand" aria-hidden /> {formatDay(start)}</span>
            <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-4 py-1.5 font-semibold text-brand-dark">
              Change search <ChevronDown className="size-4 transition-transform group-open/search:rotate-180" aria-hidden />
            </span>
          </summary>
          <div className="border-t border-slate-200">{form({ country: country.code, duration, type, start }, !matches.length)}</div>
        </details>
      </header>

      <div className="border-t border-slate-200 bg-slate-50">
        <div className="container-page pt-8 pb-16">
          {note ? (
            <p className="mb-6 flex max-w-4xl gap-3 rounded-[var(--radius-card)] bg-accent-soft p-4 text-sm text-navy-900 ring-1 ring-brand/25">
              <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> {note}
            </p>
          ) : null}
          {matches.length ? (
            <>
              <InsuranceResults matches={matches} duration={duration} type={type} query={query} durations={lengths.map(({ code, label }) => ({ code, label }))} types={types.map(({ code, label }) => ({ code, label }))} schengen={isSchengenMember(country.code)} locale={locale} />
              <p className="mt-6 max-w-4xl text-sm text-slate-600">
                {type === "family"
                  ? "Family prices are for a husband, wife and up to 3 children under 18. If a parent is over 65, your adviser confirms the price before you pay."
                  : `Prices are per person, for travellers up to 65. ${ageLoadingText(matches[0].plan.age_loadings)}`}{" "}
                Check the policy terms before you buy; your adviser sends them with the policy.
              </p>
            </>
          ) : (
            <div className="card p-6">
              <h2 className="text-xl font-semibold">No plan for this trip yet</h2>
              <p className="mt-2 text-slate-700">
                {failed
                  ? "Plans can't be loaded right now. Please try again in a minute, or send us your trip and an adviser will contact you."
                  : `We don't have a ${typeLabel.toLowerCase()} plan listed for ${country.name} for ${durationLabel(duration)}. Change the duration above, or send us your trip and an adviser will find a plan for you.`}
              </p>
              <Link rel="nofollow" href={href(locale, enquiryPath("insurance", href(locale, `/travel-insurance/search?${query}`), { Destination: country.name, "Trip length": durationLabel(duration), "Start date": formatDay(start), "Plan type": typeLabel }))} className="btn-primary mt-5">
                Send your trip <ArrowRight className="btn-arrow size-4" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
