import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BedDouble, CalendarDays, Coins, Languages, Phone, Plane } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { activityPath, destinationMeta, destinationPath, destinationTitle, getActivities, getDestinations } from "@/lib/catalog-views";
import { getContact } from "@/lib/contact";
import { enquiryPath } from "@/lib/enquiry";
import { flagOf } from "@/lib/flags";
import { href } from "@/lib/i18n";
import { domesticTours, internationalTours } from "@/lib/packages";
import { pageMeta } from "@/lib/seo";
import { getVisas } from "@/lib/visas-data";
import { FaqSection, LinkCard, Section, SnapGrid, TripCard } from "@/components/ij";
import { DetailSection, FactGrid, TickList, type Fact } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { Breadcrumbs, PageHero } from "@/components/ui";

/** Destination guides (Admin → Destinations). One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return (await getDestinations()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/destinations/[slug]">) {
  const { slug } = await params;
  const d = (await getDestinations()).find((x) => x.slug === slug);
  if (!d) return {};
  return pageMeta({ locale: await getLocale(), path: destinationPath(d), ...destinationMeta(d), image: d.image || undefined });
}

export default async function DestinationPage({ params }: PageProps<"/[lang]/destinations/[slug]">) {
  const { slug } = await params;
  const all = await getDestinations();
  const d = all.find((x) => x.slug === slug);
  if (!d) notFound();
  const [t, locale, contact, activities, visas, abroad, pakistan] = await Promise.all([getDictionary(), getLocale(), getContact(), getActivities(), getVisas(), internationalTours(), domesticTours()]);
  const tours = [...abroad, ...pakistan];
  const tour = tours.find((p) => p.path.split("/").at(-1) === d.tour_slug);
  const visa = visas.find((v) => v.slug === d.visa_slug);
  // An activity without a page of its own opens its tour; without either it has nowhere to go.
  const things = activities.filter((a) => a.destination_id === d.id).flatMap((a) => {
    const to = a.description ? activityPath(a) : tours.find((p) => p.path.split("/").at(-1) === a.tour_slug)?.path;
    return to ? [{ ...a, to }] : [];
  });
  const facts: Fact[] = [
    { icon: CalendarDays, label: "Best time to visit", value: d.best_time },
    { icon: BedDouble, label: "Ideal stay", value: d.ideal_stay },
    { icon: Plane, label: "Airport", value: d.airport },
    { icon: Coins, label: "Currency", value: d.currency },
    { icon: Languages, label: "Language", value: d.language },
  ].filter((f) => f.value);

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, { name: d.name, path: destinationPath(d) }]} />
      <PageHero title={destinationTitle(d)} sub={d.summary} image={d.image || undefined} alt={d.image_alt}>
        <Link rel="nofollow" href={href(locale, enquiryPath("tours", href(locale, destinationPath(d)), { Destination: d.name }))} className="btn-primary">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
        <a href={`tel:${contact.phoneE164}`} dir="ltr" className="inline-flex items-center gap-2 font-semibold text-white hover:underline"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
      </PageHero>
      <div className="container-page space-y-12 py-12 sm:py-16">
        <div className="max-w-4xl"><GuideText text={d.overview} fill={(x) => x} sub="h2" /></div>
        {facts.length ? <FactGrid facts={facts} /> : null}
        {d.highlights.length ? <DetailSection id="highlights" title={`Highlights of ${d.name}`}><TickList items={d.highlights} cols={2} /></DetailSection> : null}
        {d.tips.length ? <DetailSection id="tips" title="Travel tips"><TickList items={d.tips} /></DetailSection> : null}
      </div>
      {things.length ? (
        <Section id="things-to-do" title={`Things to do in ${d.name}`}>
          <SnapGrid cols="even" stack>
            {things.map((a) => <TripCard key={a.id} href={href(locale, a.to)} title={a.title} image={a.image} alt={a.image_alt} badge={a.label || undefined} text={a.summary} />)}
          </SnapGrid>
        </Section>
      ) : null}
      {tour || visa ? (
        <Section id="plan" title={`Plan your trip to ${d.name}`}>
          <ul className="grid-even">
            {tour ? <li><LinkCard href={href(locale, tour.path)} title={`${tour.name} tour package`} text={tour.durationLabel} /></li> : null}
            {visa ? <li><LinkCard href={href(locale, `/visa/${visa.slug}`)} title={visa.label} flag={flagOf(visa.country)} text="Documents, fees and how to apply" /></li> : null}
          </ul>
        </Section>
      ) : null}
      {d.faqs.length ? <FaqSection title={`${d.name}: questions`} faqs={d.faqs} /> : null}
      {all.length > 1 ? (
        <Section id="related" title={t.common.related}>
          <ul className="flex flex-wrap gap-2">
            {all.filter((x) => x.id !== d.id).map((x) => <li key={x.id}><Link href={href(locale, destinationPath(x))} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{x.name} travel guide</Link></li>)}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
