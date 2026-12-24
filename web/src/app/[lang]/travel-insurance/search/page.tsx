import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { enquiryPath } from "@/lib/enquiry";
import { pageMeta } from "@/lib/seo";
import {
  ageLoadingText,
  countryPath,
  durationLabel,
  insuranceDurations,
  insuranceTypes,
  money,
  parseInsuranceSearch,
  plansFor,
  quotePlan,
  regionLabel,
  searchQuery,
  whoText,
  type InsurancePlan,
  type InsuranceSearch,
  type Quote,
} from "@/lib/insurance";
import { getActiveCountries, getActivePlans } from "@/lib/insurance-data";
import { formCountries, formDurations } from "@/lib/insurance-form";
import { InsuranceSearchForm, type InsuranceFormInitial } from "@/components/search/InsuranceSearchForm";
import { Amount } from "@/components/insurance/InsuranceSections";
import { Breadcrumbs } from "@/components/ui";

/*
 * Plan comparison for one trip, as EasyTrip's /travel-insurance/search: every active plan that covers the country's
 * region and is sold for the length and type, cheapest first, priced for these travellers. "Book now"
 * opens the request form with the trip and plan filled in, so the request is saved in Admin → Leads before anyone
 * follows up on WhatsApp (docs/TODO.md).
 * noindex and not in the sitemap: it is a results page, one per search.
 */

type Props = PageProps<"/[lang]/travel-insurance/search">;

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/travel-insurance/search",
    title: "Compare Travel Insurance Plans",
    description: "Compare travel insurance plans and prices for your trip from Pakistan: individual and family cover. Request a plan online and an adviser follows up.",
    noindex: true,
  });
}

function initialOf(s: InsuranceSearch): InsuranceFormInitial {
  const base = { country: s.country.code, duration: s.duration, type: s.type, month: s.month };
  return s.type === "family"
    ? { ...base, ad: s.members.adults, ch: s.members.children }
    : { ...base, a: s.travellers.upTo65, b1: s.travellers["66-75"], b2: s.travellers["76-80"], b3: s.travellers["81-85"] };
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
  const form = (initial?: InsuranceFormInitial) => (
    <InsuranceSearchForm t={t.search} s={t.insuranceSearch} locale={locale} countries={formCountries(countries)} durations={formDurations(plans)} initial={initial} />
  );

  if (!search) {
    return (
      <>
        <Breadcrumbs locale={locale} items={crumbs} />
        <div className="container-page py-10">
          <h1 className="h2">Compare travel insurance</h1>
          {failed ? <p className="mt-4 text-slate-700">Plans can&apos;t be loaded right now. Please try again in a minute, or call us.</p> : <p className="mt-3 text-slate-700">Choose your destination, trip length and travellers to see every plan and its price.</p>}
          <div className="mt-6 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-lift)] ring-1 ring-slate-200">{form()}</div>
        </div>
      </>
    );
  }

  const who = search.type === "family" ? ({ type: "family", members: search.members } as const) : ({ type: "individual", travellers: search.travellers } as const);
  const matches = plansFor(plans, search.country.region, search.duration, search.type)
    .flatMap(({ plan }) => {
      const quote = quotePlan(plan, search.duration, who);
      return quote ? [{ plan, quote }] : [];
    })
    .sort((a, b) => a.quote.total - b.quote.total);
  // Only offer lengths and types that have a plan for this country (as EasyTrip does), plus the current ones.
  const lengths = insuranceDurations.filter((d) => d.code === search.duration || plansFor(plans, search.country.region, d.code, search.type).length);
  const types = insuranceTypes.filter((x) => x.code === search.type || plansFor(plans, search.country.region, search.duration, x.code).length);
  const searchPath = (q: string) => href(locale, `/travel-insurance/search?${q}`);
  const tripDetails: Record<string, string> = {
    Destination: search.country.name,
    "Trip length": durationLabel(search.duration),
    "Plan type": search.type === "family" ? "Family" : "Individual",
    Travellers: whoText(search),
    ...(search.month ? { Month: search.month } : {}),
  };
  const country = search.country;
  const tripFacts = [
    { Icon: MapPin, text: country.name },
    { Icon: Clock, text: durationLabel(search.duration) },
    { Icon: Users, text: whoText(search) },
    ...(search.month ? [{ Icon: CalendarDays, text: search.month }] : []),
  ];

  return (
    <>
      <Breadcrumbs locale={locale} items={crumbs} />
      <header className="container-page py-8">
        <p className="chip mb-3 border-brand/25 bg-accent-soft text-brand-dark">
          <ShieldCheck className="size-4" aria-hidden /> {regionLabel(country.region)} plans
        </p>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Travel insurance for {country.name}</h1>
          <Link href={href(locale, countryPath(country))} className="link-all text-sm">
            About travel insurance for {country.name} <ArrowRight className="btn-arrow size-4" aria-hidden />
          </Link>
        </div>
        <details className="card group/search mt-6">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-3 rounded-[var(--radius-card)] px-5 py-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
            {tripFacts.map(({ Icon, text }) => (
              <span key={text} className="inline-flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-brand" aria-hidden /> {text}
              </span>
            ))}
            <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-4 py-1.5 font-semibold text-brand-dark">
              Change search <ChevronDown className="size-4 transition-transform group-open/search:rotate-180" aria-hidden />
            </span>
          </summary>
          <div className="border-t border-slate-200">{form(initialOf(search))}</div>
        </details>
      </header>

      <div className="border-t border-slate-200 bg-slate-50">
        <div className="container-page grid gap-8 pt-8 pb-16 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <nav aria-label="Change trip length or plan type" className="card space-y-5 p-4 lg:sticky lg:top-28 lg:self-start">
            {types.length > 1 ? (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-navy-900">Plan type</h2>
                <ul className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
                  {types.map((x) => (
                    <li key={x.code}>
                      <Link rel="nofollow" href={searchPath(searchQuery(search, { type: x.code }))} aria-current={x.code === search.type ? "true" : undefined} className={`block rounded-full px-3 py-1.5 text-center text-sm font-semibold transition-colors ${x.code === search.type ? "bg-logo-navy text-white" : "text-slate-700 hover:text-brand-dark"}`}>
                        {x.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {lengths.length > 1 ? (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-navy-900">Trip length</h2>
                <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
                  {lengths.map((d) => (
                    <li key={d.code}>
                      <Link rel="nofollow" href={searchPath(searchQuery(search, { duration: d.code }))} aria-current={d.code === search.duration ? "true" : undefined} className={`flex items-center justify-between gap-2 rounded-full border px-3 py-1 text-sm transition-colors lg:rounded-xl lg:border-transparent lg:py-1.5 ${d.code === search.duration ? "border-brand bg-accent-soft font-semibold text-brand-dark" : "border-slate-300 text-slate-700 hover:border-brand lg:hover:border-transparent lg:hover:bg-slate-100"}`}>
                        {d.label}
                        {d.code === search.duration ? <Check className="hidden size-4 lg:block" aria-hidden /> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </nav>

          <section aria-labelledby="plans-title" className="min-w-0">
            <h2 id="plans-title" className="text-xl font-semibold" aria-live="polite">
              {matches.length ? `${matches.length} plan${matches.length === 1 ? "" : "s"} for your trip` : "No plan for this trip yet"}
            </h2>
            {matches.length ? <p className="mt-1 text-sm text-slate-600">No payment now. An adviser confirms the plan with you first.</p> : null}
            {matches.length ? (
              <ul className="mt-5 space-y-4">
                {matches.map(({ plan, quote }) => (
                  <PlanResult key={plan.id} plan={plan} quote={quote} search={search} trip={tripDetails} locale={locale} />
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-slate-200">
                <p className="text-slate-700">
                  {failed
                    ? "Plans can't be loaded right now. Please try again in a minute, or send us your trip and an adviser will contact you."
                    : `We don't have a ${search.type} plan listed for ${country.name} for ${durationLabel(search.duration)}${search.type === "individual" && search.travellers["81-85"] + search.travellers["76-80"] + search.travellers["66-75"] ? " and these ages" : ""}. Try another trip length, or send us your trip and an adviser will find a plan for you.`}
                </p>
                <Link rel="nofollow" href={href(locale, enquiryPath("insurance", searchPath(searchQuery(search)), tripDetails))} className="btn-primary mt-5">
                  Send your trip <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
                </Link>
              </div>
            )}
            {matches.length ? (
              <p className="mt-6 text-sm text-slate-600">
                {search.type === "family"
                  ? "Family prices are for a husband, wife and up to 3 children under 18. If a parent is over 65, your adviser confirms the price before you pay."
                  : `${ageLoadingText(matches[0].plan.age_loadings)} Prices include any discount shown.`}{" "}
                Check the policy terms before you buy; your adviser sends them with the policy.
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </>
  );
}

function PlanResult({ plan, quote, search, trip, locale }: { plan: InsurancePlan; quote: Quote; search: InsuranceSearch; trip: Record<string, string>; locale: "en" | "ur" }) {
  const name = `${plan.insurer} ${plan.name}`;
  const details = { ...trip, Plan: `${name} (${plan.coverage} cover)`, "Price shown": money(quote.total, plan.currency) };
  const request = enquiryPath("insurance", href(locale, `/travel-insurance/search?${searchQuery(search)}`), details);
  // For one traveller or a family the only line is the total itself, so the breakdown is left out.
  const showLines = quote.lines.length > 1 || quote.lines[0].count > 1;
  return (
    <li className="card transition duration-200 hover:border-brand/40 hover:shadow-md">
      <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand-dark">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-slate-600">{plan.insurer}</p>
            <h3 className="text-xl font-semibold">{plan.name} plan</h3>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-600">
              <span className="font-semibold text-navy-900">{plan.coverage} medical cover</span>
              {plan.note ? <span>{plan.note}</span> : null}
              {plan.discount_percent ? <span className="chip border-wa/30 bg-wa/10 py-0.5 text-wa-dark">{plan.discount_percent}% off</span> : null}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-6 md:text-end">
          <div>
            <p className="text-sm text-slate-600">Total for {durationLabel(search.duration)}</p>
            {quote.listTotal > quote.total ? <p className="text-sm text-slate-500 line-through">{money(quote.listTotal, plan.currency)}</p> : null}
            <p className="text-2xl font-bold whitespace-nowrap text-navy-900">
              <Amount value={quote.total} currency={plan.currency} />
            </p>
          </div>
          <Link rel="nofollow" href={href(locale, request)} aria-label={`Book now: ${plan.name} plan`} className="btn-primary shrink-0 px-4 py-2 text-sm whitespace-nowrap">
            Book now
          </Link>
        </div>
      </div>
      {showLines ? (
        <div className="border-t border-slate-100 px-5 py-3 sm:px-6">
          <table className="w-full text-sm">
            <caption className="sr-only">Price breakdown for the {plan.name} plan</caption>
            <tbody>
              {quote.lines.map((l) => (
                <tr key={l.label}>
                  <th scope="row" className="py-1 text-start font-normal text-slate-700">
                    {l.count} × {l.label}
                  </th>
                  <td className="py-1 text-end">
                    <span className="text-slate-600">{money(l.each, plan.currency)} each = </span>
                    <span className="font-semibold">{money(l.total, plan.currency)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {plan.features.length ? (
        <details className="group/covers border-t border-slate-100">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-b-[var(--radius-card)] px-5 py-3 text-sm font-semibold text-brand-dark focus-visible:outline-2 focus-visible:outline-brand sm:px-6 [&::-webkit-details-marker]:hidden">
            What the plan covers <ChevronDown className="size-4 transition-transform group-open/covers:rotate-180" aria-hidden />
          </summary>
          <ul className="grid gap-x-6 gap-y-2 px-5 pt-1 pb-5 text-sm text-slate-700 sm:grid-cols-2 sm:px-6">
            {plan.features.map((f) => (
              <li key={f.label} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden />
                <span>
                  {f.label}
                  {f.value ? `: ${f.value}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </li>
  );
}
