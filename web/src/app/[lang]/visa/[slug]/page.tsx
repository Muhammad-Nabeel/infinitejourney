import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Globe, Phone } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { umrahVisaSlug } from "@/lib/visas";
import { getVisa, getVisas } from "@/lib/visas-data";
import { visaGuides } from "@/data/visa-guides";
import { internationalTours } from "@/lib/packages";
import { slugId } from "@/lib/page-guide-blocks";
import { getContact } from "@/lib/contact";
import { getFlights } from "@/lib/flights-data";
import { getReplyPromise } from "@/lib/site-pages";
import { formatDay } from "@/lib/dates";
import { VisaApplyForm, VisaPriceBasis, VisaPriceLabel, VisaPriceNow, VisaTypeProvider, VisaTypeSelect } from "@/components/client/VisaApply";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { FaqSection, Section } from "@/components/ij";
import { PackageBookingBar } from "@/components/client/PackageBookingBar";
import { BookingCard, DetailSection, FactGrid, TickList, type Fact } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { Amount } from "@/components/insurance/Amount";

/** Visas come from Admin → Visa Settings. One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return (await getVisas()).map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/visa/[slug]">) {
  const v = await getVisa((await params).slug);
  if (!v) return {};
  return pageMeta({
    locale: await getLocale(),
    path: `/visa/${v.slug}`,
    title: v.title,
    description: v.description,
    image: v.image || undefined,
  });
}

/**
 * What staff edit (documents, steps, fees, FAQs) with the visa's own guide (data/visa-guides.ts), laid out as EasyTrip's
 * visa page: details, visa types and fees, documents, steps, then the application form, beside a price card with
 * "Apply now". Phones get the price and the button in a bar at the bottom.
 */
export default async function VisaPage({ params }: PageProps<"/[lang]/visa/[slug]">) {
  const v = await getVisa((await params).slug);
  if (!v) notFound();
  const [t, locale, visas, tours, contact, replyPromise, flights] = await Promise.all([getDictionary(), getLocale(), getVisas(), internationalTours(), getContact(), getReplyPromise(), getFlights()]);
  const guide = visaGuides[v.slug];
  const umrah = v.slug === umrahVisaSlug;
  const tour = v.tourSlug ? tours.find((x) => x.path === `/tours/${v.tourSlug}`) : undefined;

  const facts: Fact[] = [{ icon: Globe, label: t.visaPage.country, value: v.country }, ...(guide?.facts ?? []), ...(v.processing ? [{ icon: Clock, label: t.visaPage.processing, value: v.processing }] : [])];
  const { notSure, perPerson, confirmed, total } = t.visaPage;
  const labels = { from: t.common.from, askPrice: t.common.askPrice, below: t.visaFees.below, type: t.visaFees.type, notSure, perPerson, confirmed, total };
  const sameCountry = visas.filter((x) => x.slug !== v.slug && x.country === v.country);
  // Next steps for this trip: the guide's pages, or for a visa without a guide its tour.
  const trip = guide?.links.filter((l) => flights.isLive(l.href)) ?? (tour ? [{ label: `${tour.name} tour`, href: tour.path }] : []);
  const shown = new Set(trip.map((l) => l.href));
  // The other visas of this country first: the Umrah visa and the Saudi visit visa link to each other.
  const others = visas.filter((x) => x.slug !== v.slug).sort((a, b) => Number(b.country === v.country) - Number(a.country === v.country));
  const related = [
    { label: "All visit visas from Pakistan", href: "/visa" },
    ...others.map((x) => ({ label: x.label, href: `/visa/${x.slug}` })),
    ...(umrah ? [{ label: "Umrah packages", href: "/umrah-packages" }] : []),
    ...(tour ? [{ label: `${tour.name} tour`, href: tour.path }] : []),
    { label: "Visa documents checklist", href: "/blog/visit-visa-documents-checklist-pakistan" },
  ].filter((l) => !shown.has(l.href));

  return (
    <VisaTypeProvider options={v.options} labels={labels}>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.visa, path: "/visa" }, { name: v.label, path: `/visa/${v.slug}` }]} />
      <PageHero title={guide?.h1 ?? `${v.label} for Pakistani Passport Holders`} sub={v.summary} image={v.image || undefined}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="#apply" className="btn-primary">Apply for this visa <ArrowRight className="btn-arrow size-4" aria-hidden /></a>
          <a href={`tel:${contact.phoneE164}`} dir="ltr" className="inline-flex items-center gap-2 font-semibold text-white hover:underline"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          <DetailSection id="details" title={t.visaPage.details}>
            {sameCountry.length ? (
              <p className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                {t.visaPage.other.replace("{country}", v.country)}
                {sameCountry.map((x) => <Link key={x.slug} href={href(locale, `/visa/${x.slug}`)} dir="auto" className="chip transition hover:border-brand hover:text-brand-dark">{x.label}</Link>)}
              </p>
            ) : null}
            <FactGrid facts={facts} />
            {v.updated ? (
              <p className="mt-4 text-sm text-slate-500">
                Last updated <time dateTime={v.updated}>{formatDay(v.updated)}</time>
                {v.checked ? <>. {v.options.length && v.processing ? "Fee and processing time" : v.processing ? "Processing time" : "Fee"} checked <time dateTime={v.checked}>{formatDay(v.checked)}</time></> : null}
              </p>
            ) : null}
          </DetailSection>

          {v.options.length > 1 ? (
            <DetailSection id="fees" title={t.visaFees.title}>
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full border-collapse">
                  <thead className="bg-accent-soft/70 text-sm">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-start font-semibold sm:px-5">{t.visaFees.type}</th>
                      <th scope="col" className="px-4 py-3 text-end font-semibold sm:px-5">{t.visaFees.price}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {v.options.map((o) => (
                      <tr key={o.name}>
                        <th scope="row" dir="auto" className="px-4 py-3.5 text-start font-medium sm:px-5">{o.name}</th>
                        <td className="px-4 py-3.5 text-end font-bold whitespace-nowrap sm:px-5">{o.price === null ? t.common.askPrice : <Amount value={o.price} currency={o.currency} />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm text-slate-500">{t.visaFees.basis}</p>
            </DetailSection>
          ) : null}

          <DetailSection id="documents" title={`${v.label}: documents checklist`}>
            <TickList items={v.documents} />
            <p className="mt-4 text-sm text-slate-600">These are the papers usually asked for. Your case may need others, so we send your own checklist before you apply.</p>
          </DetailSection>

          {guide?.sections.map((x) => (
            <DetailSection key={x.title} id={slugId(x.title)} title={x.title}>
              <GuideText text={x.text} fill={(s) => s} />
            </DetailSection>
          ))}

          <DetailSection id="steps" title="How to apply with us">
            <ol className="space-y-4">
              {v.steps.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-night text-sm font-bold text-white">{i + 1}</span>
                  <span dir="auto" className="pt-1.5">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 rounded-xl bg-accent-soft/70 p-4 text-sm text-slate-700">Please share passport and CNIC scans on WhatsApp or bring them to our office. The form on this page does not ask for documents.</p>
          </DetailSection>

          {trip.length ? (
            <DetailSection id="trip" title="Plan the rest of the trip">
              <ul className="grid gap-3 sm:grid-cols-2">
                {trip.map((l) => (
                  <li key={l.href} className="card group relative flex items-center justify-between gap-3 p-4 transition hover:border-brand">
                    <Link href={href(locale, l.href)} className="stretched-link font-semibold group-hover:text-brand-dark">{l.label}</Link>
                    <ArrowRight className="size-5 shrink-0 text-brand-dark transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          <div id="apply" className="scroll-mt-28">
            <VisaApplyForm
              title={`Apply for ${/^(?!U[AKS])[AEIOU]/.test(v.label) ? "an" : "a"} ${v.label}`}
              submitLabel={t.enquiry.submit}
              labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error, ref: t.enquiry.ref }}
              note={replyPromise}
              fields={[
                { name: "travel", label: "Planned travel month", type: "month" },
                { name: "travellers", label: t.search.travellers, type: "number", defaultValue: "1" },
                ...(umrah ? [] : [{ name: "purpose", label: "Purpose", type: "select" as const, options: ["Tourism", "Visiting family", "Business", "Other"], full: true }]),
                { name: "name", label: t.common.name, required: true, full: true },
                { name: "phone", label: t.common.phone, type: "tel", required: true, full: true },
              ]}
            />
          </div>
        </div>

        {/* First on phones, beside the text from lg up. The wrapper fills the row, so the card can stick. */}
        <div className="max-lg:order-first">
          <BookingCard
            label={v.label}
            priceLabel={v.options.length > 1 ? <VisaPriceLabel /> : undefined}
            price={<VisaPriceNow />}
            basis={<VisaPriceBasis />}
            rows={v.processing ? [{ label: t.visaPage.processing, value: v.processing }] : []}
            notes={[t.detail.trustQuote, t.detail.trustPay]}
          >
            <VisaTypeSelect />
            <a href="#apply" className="btn-primary w-full">{t.visaPage.apply} <ArrowRight className="btn-arrow size-4" aria-hidden /></a>
            <a href={`tel:${contact.phoneE164}`} className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-dark" dir="ltr"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
          </BookingCard>
        </div>
      </div>

      <FaqSection title={`${v.label}: questions`} faqs={v.faqs} />
      <Section id="related" title={t.common.related}>
        <ul className="flex flex-wrap gap-2">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={href(locale, l.href)} dir="auto" className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
            </li>
          ))}
        </ul>
      </Section>

      <PackageBookingBar
        price={<><span className="block truncate text-xs text-slate-600"><VisaPriceLabel /></span><strong className="text-navy-900"><VisaPriceNow /></strong></>}
        phone={contact.phoneE164}
        phoneLabel={contact.phoneDisplay}
        callLabel={t.top.call}
        quoteLabel={t.visaPage.apply}
        quoteHref="#apply"
      />
    </VisaTypeProvider>
  );
}
