import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Clock, MapPin, Phone, Timer } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { activityMeta, activityPath, destinationPath, getActivities, getDestinations } from "@/lib/catalog-views";
import { getContact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { internationalTours, domesticTours } from "@/lib/packages";
import { pageMeta } from "@/lib/seo";
import { Price } from "@/components/client/switchers";
import { FaqSection, Section, SnapGrid, TripCard } from "@/components/ij";
import { BookingCard, DetailSection, FactGrid, TickList, type Fact } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { Breadcrumbs, PageHero } from "@/components/ui";

/** Activities with a description (Admin → Activities). One added after the deploy is built on its first visit. */
const withPage = async () => (await getActivities()).filter((a) => a.description);
export async function generateStaticParams() {
  return (await withPage()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/activities/[slug]">) {
  const { slug } = await params;
  const a = (await withPage()).find((x) => x.slug === slug);
  if (!a) return {};
  return pageMeta({ locale: await getLocale(), path: activityPath(a), ...activityMeta(a), image: a.image || undefined });
}

export default async function ActivityPage({ params }: PageProps<"/[lang]/activities/[slug]">) {
  const { slug } = await params;
  const all = await withPage();
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();
  const [t, locale, contact, abroad, pakistan, destinations] = await Promise.all([getDictionary(), getLocale(), getContact(), internationalTours(), domesticTours(), getDestinations()]);
  const tour = [...abroad, ...pakistan].find((p) => p.path.split("/").at(-1) === a.tour_slug);
  const destination = destinations.find((d) => d.id === a.destination_id);
  const others = all.filter((x) => x.id !== a.id).sort((x, y) => Number(y.destination_id === a.destination_id) - Number(x.destination_id === a.destination_id)).slice(0, 3);
  const facts: Fact[] = [
    { icon: Timer, label: "Duration", value: a.duration },
    { icon: MapPin, label: "Location", value: a.location },
    { icon: Clock, label: "Opening hours", value: a.opening_hours },
    { icon: CalendarDays, label: "Best time", value: a.best_time },
  ].filter((f) => f.value);

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, { name: a.title, path: activityPath(a) }]} />
      <PageHero title={a.title} sub={a.summary} image={a.image || undefined} alt={a.image_alt} />
      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          <div className="space-y-8">
            <GuideText text={a.description} fill={(x) => x} sub="h2" />
            {facts.length ? <FactGrid facts={facts} /> : null}
          </div>
          {a.highlights.length ? <DetailSection id="highlights" title="Highlights"><TickList items={a.highlights} cols={2} /></DetailSection> : null}
          {a.includes.length ? <DetailSection id="included" title="What's included"><TickList items={a.includes} /></DetailSection> : null}
          {a.excludes.length ? <DetailSection id="not-included" title="Not included"><TickList items={a.excludes} crossed /></DetailSection> : null}
          {a.notes.length ? <DetailSection id="before-you-go" title="Know before you go"><TickList items={a.notes} /></DetailSection> : null}
          {tour || destination ? (
            <ul className="flex flex-wrap gap-2">
              {tour ? <li><Link href={href(locale, tour.path)} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{tour.name} tour</Link></li> : null}
              {destination ? <li><Link href={href(locale, destinationPath(destination))} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{destination.name} travel guide</Link></li> : null}
            </ul>
          ) : null}
        </div>
        <BookingCard
          label={`Book ${a.title}`}
          priceLabel={a.price_pkr ? t.common.from : undefined}
          price={a.price_pkr ? <Price pkr={a.price_pkr} /> : t.common.askPrice}
          basis={a.price_pkr ? `${t.common.perPerson}${a.checked_on ? ` · checked ${formatDay(a.checked_on)}` : ""}` : undefined}
          rows={a.duration ? [{ label: "Duration", value: a.duration }] : []}
          notes={[]}
        >
          <Link rel="nofollow" href={href(locale, enquiryPath("tours", href(locale, activityPath(a)), { Activity: a.title }))} className="btn-primary w-full">{t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
          <a href={`tel:${contact.phoneE164}`} dir="ltr" className="btn-outline mt-3 w-full"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
        </BookingCard>
      </div>
      {a.faqs.length ? <FaqSection title={`${a.title}: questions`} faqs={a.faqs} /> : null}
      {others.length ? (
        <Section id="more" title="More things to do">
          <SnapGrid cols="even" stack>
            {others.map((x) => <TripCard key={x.id} href={href(locale, activityPath(x))} title={x.title} image={x.image} alt={x.image_alt} badge={x.label || undefined} text={x.summary} />)}
          </SnapGrid>
        </Section>
      ) : null}
    </>
  );
}
