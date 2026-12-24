import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { href, type Locale } from "@/lib/i18n";
import {
  ageLoadingText,
  cheapestPrices,
  countryPath,
  durationLabel,
  insuranceRegions,
  isSchengenMember,
  money,
  planPrice,
  regionLabel,
  sharedAgeLoadings,
  type CountrySummary,
  type InsuranceDuration,
  type InsurancePlan,
  type InsuranceRegion,
} from "@/lib/insurance";
import { BlockSection, type AutoBlock } from "../PageGuide";
import { Price } from "../client/switchers";
import { isRemoteImage } from "@/lib/image-ref";
import { canOptimizeUpload } from "@/lib/storage/upload-hosts";
import { getVisa } from "@/lib/visas-data";

/*
 * The automatic sections of /travel-insurance (Admin → Page Content → Travel insurance), drawn from Admin → Insurance
 * Plans and Insurance Countries, as EasyTrip's insurance guide (travel-app/src/components/features/insurance/
 * insurance-guide.tsx). A section with no data is not rendered (docs/ADMIN_DRIVEN_SITE_PLAN.md rule 7).
 * SEO (docs/FRONTEND_REDESIGN_PLAN.md §7): every price and link is in the server HTML; each link says where it goes.
 */

/** PKR goes through the site's currency switcher; any other currency is shown as stored. */
export function Amount({ value, currency }: { value: number; currency: string }) {
  return currency === "PKR" ? <Price pkr={value} /> : <>{money(value, currency)}</>;
}

/** Trip lengths shown in the tables (the search offers all of them). */
const TABLE_DURATIONS: InsuranceDuration[] = ["7D", "15D", "31D", "92D", "180D", "1Y", "2Y"];
const CARD_DURATIONS: InsuranceDuration[] = ["7D", "31D", "1Y"];

const sub = (b: AutoBlock) => (b.title ? "h3" : "h2");

/** One card per plan: cover, where it is valid, a few prices and its features. */
export function InsurancePlanCards({ b, plans }: { b: AutoBlock; plans: InsurancePlan[] }) {
  if (!plans.length) return null;
  const H = sub(b);
  return (
    <BlockSection block={b} tone={b.tone}>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {plans.map((p) => {
          const rows = CARD_DURATIONS.flatMap((d) => {
            const individual = planPrice(p, d, "individual");
            const family = planPrice(p, d, "family");
            return individual || family ? [{ d, individual, family }] : [];
          });
          return (
            <li key={p.id} className="flex flex-col rounded-[var(--radius-card)] bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-3">
                <div>
                  {p.insurer_logo ? (
                    <Image src={p.insurer_logo} alt={p.insurer_logo_alt} width={120} height={40} unoptimized={isRemoteImage(p.insurer_logo) && !canOptimizeUpload(p.insurer_logo)} className="mb-2 h-10 w-auto object-contain" />
                  ) : null}
                  <p className="text-sm text-slate-600">{p.insurer}</p>
                  <H className="text-xl font-semibold">{p.name} plan</H>
                </div>
                {p.discount_percent ? <span className="chip border-wa/30 bg-wa/10 text-wa-dark">{p.discount_percent}% off</span> : <ShieldCheck className="size-7 shrink-0 text-brand" aria-hidden />}
              </div>
              <p className="mt-3 text-2xl font-bold text-navy-900">{p.coverage}</p>
              <p className="text-sm text-slate-600">medical cover · {p.regions.map(regionLabel).join(", ")}</p>
              {rows.length ? (
                <table className="mt-5 w-full text-sm">
                  <caption className="sr-only">{p.name} plan prices</caption>
                  <thead>
                    <tr className="text-start text-slate-600">
                      <th scope="col" className="pb-1 text-start font-medium">Trip length</th>
                      <th scope="col" className="pb-1 text-end font-medium">Individual</th>
                      <th scope="col" className="pb-1 text-end font-medium">Family</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {rows.map((r) => (
                      <tr key={r.d}>
                        <th scope="row" className="py-1.5 text-start font-medium">{durationLabel(r.d)}</th>
                        <td className="py-1.5 text-end">{r.individual ? <Amount value={r.individual} currency={p.currency} /> : "—"}</td>
                        <td className="py-1.5 text-end">{r.family ? <Amount value={r.family} currency={p.currency} /> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {p.features.length ? (
                <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-700">
                  {p.features.map((f) => (
                    <li key={f.label} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden />
                      <span>
                        {f.label}
                        {f.value ? `: ${f.value}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </BlockSection>
  );
}

/** The cheapest individual plan for each region and trip length, and the age rule under it. */
export function InsurancePriceTable({ b, plans }: { b: AutoBlock; plans: InsurancePlan[] }) {
  const rows = insuranceRegions.flatMap(({ code, label }) => {
    const prices = new Map(cheapestPrices(plans, code, "individual").map((p) => [p.duration, p]));
    return prices.size ? [{ code, label, prices }] : [];
  });
  if (!rows.length) return null;
  const cols = TABLE_DURATIONS.filter((d) => rows.some((r) => r.prices.has(d)));
  const ages = sharedAgeLoadings(plans);
  return (
    <BlockSection block={b} tone={b.tone}>
      <div className="overflow-x-auto rounded-[var(--radius-card)] bg-white ring-1 ring-slate-200">
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">Starting travel insurance prices per person by region and trip length</caption>
          <thead className="bg-sand text-navy-900">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-semibold">Region</th>
              {cols.map((d) => (
                <th key={d} scope="col" className="px-4 py-3 text-end font-semibold">{durationLabel(d).replace(/ \(.*\)/, "")}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((r) => (
              <tr key={r.code}>
                <th scope="row" className="px-4 py-3 text-start font-semibold">{r.label}</th>
                {cols.map((d) => {
                  const p = r.prices.get(d);
                  return <td key={d} className="px-4 py-3 text-end whitespace-nowrap">{p ? <Amount value={p.price} currency={p.currency} /> : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-slate-600">Per person, for travellers up to 65. {ages ? ageLoadingText(ages) : "Older travellers pay more; the search shows the exact price."}</p>
    </BlockSection>
  );
}

/** "Germany travel insurance" links, as pills. */
function CountryPills({ list, locale }: { list: CountrySummary[]; locale: Locale }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((c) => (
        <li key={c.code}>
          <Link href={href(locale, countryPath(c))} className="chip hover:border-brand hover:text-brand-dark">
            {c.name} travel insurance
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The Schengen member countries' pages, and the Schengen visa guide. Membership, not price region, decides. */
export async function InsuranceSchengen({ b, countries, locale }: { b: AutoBlock; countries: CountrySummary[]; locale: Locale }) {
  const list = countries.filter((c) => isSchengenMember(c.code));
  if (!list.length) return null;
  const visa = await getVisa("schengen-visa");
  return (
    <BlockSection block={b} tone={b.tone}>
      <CountryPills list={list} locale={locale} />
      {visa ? (
        <Link href={href(locale, `/visa/${visa.slug}`)} className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-dark underline-offset-4 hover:underline">
          Schengen visa documents and steps <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : null}
    </BlockSection>
  );
}

/** Countries marked popular, each with its region's cheapest 7-day price. */
export function InsuranceDestinations({ b, countries, plans, locale }: { b: AutoBlock; countries: CountrySummary[]; plans: InsurancePlan[]; locale: Locale }) {
  const list = countries.filter((c) => c.is_popular);
  if (!list.length) return null;
  const from = new Map<InsuranceRegion, { price: number; currency: string; duration: InsuranceDuration }>();
  for (const { code } of insuranceRegions) {
    const first = cheapestPrices(plans, code, "individual")[0];
    if (first) from.set(code, first);
  }
  const H = sub(b);
  return (
    <BlockSection block={b} tone={b.tone}>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c) => {
          const f = from.get(c.region);
          return (
            <li key={c.code}>
              <Link href={href(locale, countryPath(c))} className="group flex h-full items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-200 transition hover:ring-brand">
                <span>
                  <H className="font-semibold group-hover:text-brand-dark">{c.name} travel insurance</H>
                  {f ? (
                    <span className="block text-sm text-slate-600">
                      From <Amount value={f.price} currency={f.currency} /> · {durationLabel(f.duration)}
                    </span>
                  ) : null}
                </span>
                <ArrowRight className="btn-arrow size-4 shrink-0 text-brand-dark rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </BlockSection>
  );
}

/** Every active country, grouped by price region. */
export function InsuranceCountryList({ b, countries, locale }: { b: AutoBlock; countries: CountrySummary[]; locale: Locale }) {
  const groups = insuranceRegions.map((r) => ({ ...r, list: countries.filter((c) => c.region === r.code) })).filter((g) => g.list.length);
  if (!groups.length) return null;
  const H = sub(b);
  return (
    <BlockSection block={b} tone={b.tone}>
      <div className="space-y-10">
        {groups.map((g) => (
          <div key={g.code}>
            <H className="mb-4 text-xl font-semibold">{g.label}</H>
            <ul className="columns-2 gap-x-6 text-sm sm:columns-3 lg:columns-4">
              {g.list.map((c) => (
                <li key={c.code} className="break-inside-avoid py-1">
                  <Link href={href(locale, countryPath(c))} className="text-slate-700 underline-offset-4 hover:text-brand-dark hover:underline">
                    {c.name} travel insurance
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </BlockSection>
  );
}
