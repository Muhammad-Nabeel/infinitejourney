import Link from "next/link";
import { ArrowLeft, Info, Phone, ShieldCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { getBusiness } from "@/lib/business";
import { getContact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { durationLabel, isSchengenMember, listPrice, meetsSchengenMinimum, parseInsuranceSearch, planPrice, searchQuery, visaNote } from "@/lib/insurance";
import { getActiveCountries, getActivePlans, orNone } from "@/lib/insurance-data";
import { pageMeta } from "@/lib/seo";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/brand-icons";
import { InsuranceBookingForm } from "@/components/client/InsuranceBookingForm";
import { Amount } from "@/components/insurance/Amount";
import { PlanFeatures } from "@/components/insurance/InsuranceResults";
import { Breadcrumbs } from "@/components/ui";

/*
 * Booking one plan, as EasyTrip's /travel-insurance/book: the travellers' passport details, the nominee and the
 * contact details, saved in Admin → Bookings as a pending booking (src/app/api/insurance-booking). No payment is taken
 * here. noindex and not in the sitemap: one URL per plan and trip.
 */

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/travel-insurance/book",
    title: "Book Travel Insurance",
    description: "Enter the travellers' passport details to book your travel insurance plan. An adviser arranges payment and sends the policy by email and WhatsApp.",
    noindex: true,
  });
}

export default async function BookInsurancePage({ searchParams }: PageProps<"/[lang]/travel-insurance/book">) {
  const [t, locale, params, plans, countries, contact, { bankAccount }] = await Promise.all([getDictionary(), getLocale(), searchParams, orNone(getActivePlans()), orNone(getActiveCountries()), getContact(), getBusiness()]);
  const search = parseInsuranceSearch(params, countries);
  const plan = search && plans.find((p) => p.id === params.plan && p.regions.includes(search.country.region));
  const price = search && plan ? planPrice(plan, search.duration, search.type) : null;
  const results = href(locale, search ? `/travel-insurance/search?${searchQuery(search)}` : "/travel-insurance");
  const crumbs = [
    { name: t.common.home, path: "/" },
    { name: t.nav.insurance, path: "/travel-insurance" },
    { name: "Book a plan", path: "/travel-insurance/book" },
  ];

  if (!search || !plan || price === null) {
    return (
      <>
        <Breadcrumbs locale={locale} items={crumbs} />
        <div className="container-page py-16">
          <h1 className="h2">Book travel insurance</h1>
          <p className="mt-3 max-w-2xl text-slate-700">This plan is not available for your trip. Prices change, and the starting date must be today or later.</p>
          <Link href={results} className="btn-primary mt-6">{search ? "See the plans for this trip" : "Compare travel insurance plans"}</Link>
        </div>
      </>
    );
  }

  const { country, duration, type, start } = search;
  const list = listPrice(plan, duration, type) ?? price;
  const family = type === "family";
  const note = visaNote(country.code);
  const rows: [string, React.ReactNode][] = [
    ["Insurer", plan.insurer],
    ["Plan", `${plan.name}, ${family ? "family" : "individual"}`],
    ["Medical cover", plan.coverage],
    ["Destination", country.name],
    ["Validity", `${durationLabel(duration)} from ${formatDay(start)}`],
    ["Price", <span key="price">{list > price ? <s className="me-1.5 font-normal text-slate-500"><Amount value={list} currency={plan.currency} /></s> : null}<Amount value={price} currency={plan.currency} /> {family ? "per family" : "per person"}{plan.discount_percent ? ` (${plan.discount_percent}% off)` : ""}</span>],
  ];
  const { address, email, phoneE164, phoneDisplay, whatsapp } = contact;

  return (
    <>
      <Breadcrumbs locale={locale} items={crumbs} />
      <div className="bg-slate-50 py-10 sm:py-14">
        <div className="container-page">
          <header className="mb-8">
            <Link href={results} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-dark hover:underline">
              <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden /> Back to the plans
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{plan.insurer} · {plan.name}</h1>
            <p className="mt-2 text-slate-700">Travel insurance for {country.name} · {durationLabel(duration)} from {formatDay(start)} · {family ? "Family" : "Individual"}</p>
          </header>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="card p-5 sm:p-8">
              <InsuranceBookingForm
                t={t.enquiry}
                locale={locale}
                plan={{ id: plan.id, insurer: plan.insurer, name: plan.name, currency: plan.currency, prices: plan.prices, discount_percent: plan.discount_percent, age_loadings: plan.age_loadings }}
                search={{ country: { code: country.code, name: country.name }, duration, type, start }}
                bank={bankAccount}
              />
            </div>
            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="card p-6">
                <h2 className="text-lg font-bold">Your plan</h2>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  {rows.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-slate-600">{label}</dt>
                      <dd className="text-end font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                {isSchengenMember(country.code) && meetsSchengenMinimum(plan) ? (
                  <p className="chip mt-4 border-brand/25 bg-accent-soft text-xs text-brand-dark"><ShieldCheck className="size-3.5" aria-hidden /> Above the EUR 30,000 Schengen minimum</p>
                ) : null}
                {note ? (
                  <p className="mt-4 flex gap-2.5 rounded-lg bg-accent-soft p-3 text-sm text-navy-900 ring-1 ring-brand/25">
                    <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> {note}
                  </p>
                ) : null}
                <PlanFeatures features={plan.features} className="mt-5 grid border-t border-slate-200 pt-4" />
                <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
                  {bankAccount
                    ? "After booking you see our bank details. Pay by bank transfer and send the payment screenshot on WhatsApp; our team then sends your policy."
                    : "Your booking is saved as pending. An adviser checks the details, contacts you to arrange payment and then sends your policy by email and WhatsApp."}
                </p>
              </div>
              <div className="card p-6">
                <h2 className="font-bold">Need help with this form?</h2>
                <p className="mt-1 text-sm text-slate-600">Call us, or visit {address.street}. Email: <a href={`mailto:${email}`} className="text-brand-dark underline">{email}</a></p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <a href={`tel:${phoneE164}`} className="btn-primary"><Phone className="size-4" aria-hidden /> {t.top.call} <span dir="ltr">{phoneDisplay}</span></a>
                  <a href={waLink(whatsapp, `Assalam o Alaikum, I need help booking travel insurance: ${plan.insurer} ${plan.name}, ${country.name}, ${durationLabel(duration)} from ${formatDay(start)}.`)} target="_blank" rel="noopener" className="btn-wa"><WhatsAppIcon className="size-4" /> {t.top.whatsapp}</a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
