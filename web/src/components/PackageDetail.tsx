import Link from "next/link";
import { BedDouble, CalendarDays, MapPin, Moon, Phone, Footprints, Star, Sun, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { tripSchema } from "@/lib/seo";
import type { PackageView } from "@/lib/packages";
import { getContact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { getReplyPromise } from "@/lib/site-pages";
import { getVisa } from "@/lib/visas-data";
import { PackageEnquiry } from "./client/PackageEnquiry";
import { PackageBookingBar } from "./client/PackageBookingBar";
import { Price } from "./client/switchers";
import { Breadcrumbs, JsonLd } from "./ui";
import { FaqSection, Section, SnapGrid, TripCard } from "./ij";
import { BookingCard, DetailGallery, DetailSection, DetailTitle, FactGrid, TickList, Timeline, type Fact } from "./ij/DetailKit";

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
const fmtDate = (d: string, long = true) =>
  new Date(d).toLocaleDateString("en-GB", long ? { weekday: "short", day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" });

/**
 * Umrah, Hajj and tour package pages on the detail kit (docs/FRONTEND_REDESIGN_PLAN.md §4b):
 * breadcrumbs → title → gallery → main column (facts, highlights, included, day-by-day, hotels, dates) beside the
 * sticky booking card → FAQ → related packages → booking bar on phones. The TouristTrip, breadcrumb and FAQ
 * schema are the same as before the redesign.
 */
export async function PackageDetail({ p, t, locale, related }: { p: PackageView; t: Dictionary; locale: Locale; related: PackageView[] }) {
  const [contact, replyPromise, visa] = await Promise.all([getContact(), getReplyPromise(), p.visaSlug ? getVisa(p.visaSlug) : undefined]);
  const d = t.detail;
  const kind = p.path.startsWith("/hajj") ? "hajj" : p.path.startsWith("/umrah") ? "umrah" : "tours";
  const today = new Date(new Date().toDateString());
  const upcoming = p.departures.filter((x) => new Date(x) >= today);
  const cities = [...new Set(p.hotels.map((h) => h.city))];
  // Hajj has fixed days, so it never offers "your own dates".
  const departures = upcoming.length ? fill(upcoming.length === 1 ? d.groupDate : d.groupDates, { n: upcoming.length }) : kind === "hajj" ? d.hajjDates : d.ownDates;

  const facts: Fact[] = [
    { icon: Moon, label: d.duration, value: p.durationLabel },
    ...(cities.length ? [{ icon: MapPin, label: d.cities, value: cities.join(" · ") }] : []),
    ...(p.stars ? [{ icon: Star, label: d.hotelLevel, value: fill(d.stars, { n: p.stars }) }] : []),
    ...(p.distance ? [{ icon: Footprints, label: d.distance, value: p.distance }] : []),
    ...(p.bestTime ? [{ icon: Sun, label: d.bestTime, value: p.bestTime }] : []),
    { icon: Users, label: d.priceBasis, value: p.priceBasis },
    { icon: CalendarDays, label: d.departures, value: departures },
  ];
  const basis = `${p.priceBasis}${p.checked ? ` · ${fill(d.checked, { date: fmtDate(p.checked, false) })}` : ""}`;

  return (
    <>
      <JsonLd data={tripSchema({ name: `${p.name} package`, description: p.summary, image: p.images[0], path: p.path, pricePKR: p.fromPKR, itinerary: p.itinerary })} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, ...p.parents, { name: p.name, path: p.path }]} />

      <DetailTitle
        title={p.h1}
        summary={p.summary}
        badge={p.badge}
        chips={[{ icon: Moon, text: p.durationLabel }, ...(cities.length ? [{ icon: BedDouble, text: cities.join(" · ") }] : [])]}
      />
      <DetailGallery name={p.name} images={p.images} alts={p.imageAlts} labels={d} />

      <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-14">
          {p.updated ? <p className="mb-6 text-sm text-slate-500">Last updated: <time dateTime={p.updated}>{formatDay(p.updated)}</time></p> : null}
          <DetailSection id="facts" title={d.atGlance}>
            <FactGrid facts={facts} />
          </DetailSection>

          {p.highlights.length ? (
            <DetailSection id="highlights" title={d.highlights}>
              <TickList items={p.highlights} cols={2} />
            </DetailSection>
          ) : null}

          {p.includes.length || p.excludes.length ? (
            <DetailSection id="included" title={d.included}>
              <div className="grid gap-8 sm:grid-cols-2">
                {p.includes.length ? (
                  <div>
                    <h3 className="mb-3 text-lg font-semibold">{d.includes}</h3>
                    <TickList items={p.includes} />
                  </div>
                ) : null}
                {p.excludes.length ? (
                  <div>
                    <h3 className="mb-3 text-lg font-semibold">{d.excludes}</h3>
                    <TickList items={p.excludes} crossed />
                  </div>
                ) : null}
              </div>
            </DetailSection>
          ) : null}

          {p.itinerary.length ? (
            <DetailSection id="itinerary" title={kind === "hajj" ? d.steps : d.itinerary} sub={kind === "hajj" ? d.stepsNote : d.itineraryNote}>
              <Timeline days={p.itinerary} dayLabel={kind === "hajj" ? d.step : d.day} />
            </DetailSection>
          ) : null}

          {p.hotels.length ? (
            <DetailSection id="hotels" title={d.hotels} sub={d.hotelsNote}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.hotels.map((h) => (
                  <li key={h.city} className="card flex gap-3 p-4">
                    <span className="icon-ring size-10"><BedDouble className="size-5" aria-hidden /></span>
                    <div className="min-w-0">
                      <p dir="auto" className="font-semibold">{h.city} · {h.nights === 1 ? d.nightOne : fill(d.nightMany, { n: h.nights })}</p>
                      <p dir="auto" className="mt-1 text-sm text-slate-600">{h.level}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          <DetailSection id="dates" title={d.dates}>
            {upcoming.length ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {upcoming.map((x) => (
                  <li key={x} className="card flex items-center gap-2 p-4"><CalendarDays className="size-5 text-brand-dark" aria-hidden /> {fmtDate(x)}</li>
                ))}
              </ul>
            ) : (
              <p className="max-w-2xl text-slate-700">{kind === "hajj" ? d.noDatesHajj : d.noDates}</p>
            )}
            {visa ? (
              <p className="mt-4">
                <Link href={href(locale, `/visa/${visa.slug}`)} className="link-all">{d.visaLink} →</Link>
              </p>
            ) : null}
          </DetailSection>
        </div>

        <BookingCard
          label={d.book}
          priceLabel={p.fromPKR ? t.common.from : undefined}
          price={p.fromPKR ? <Price pkr={p.fromPKR} /> : t.common.askPrice}
          basis={basis}
          rows={[{ label: d.duration, value: p.durationLabel }, { label: d.departures, value: departures }]}
          notes={[d.trustAdviser, d.trustQuote, d.trustPay]}
        >
          <PackageEnquiry kind={kind} packageName={p.name} departures={p.departures} priceBasis={p.priceBasis} label={t.common.getQuote} locale={locale} />
          <a href={`tel:${contact.phoneE164}`} className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-dark" dir="ltr"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
          <p className="mt-2 text-center text-xs text-slate-600">{replyPromise}</p>
        </BookingCard>
      </div>

      <FaqSection title={t.common.faq} faqs={p.faqs} />

      {related.length ? (
        <Section id="related" title={d.related}>
          <SnapGrid cols={3}>
            {related.slice(0, 3).map((r) => (
              <TripCard
                key={r.key}
                href={href(locale, r.path)}
                title={r.name}
                image={r.images[0] ?? ""}
                alt={r.name}
                badge={r.badge}
                text={r.summary}
                meta={r.fromPKR ? <>{t.common.from} <strong><Price pkr={r.fromPKR} /></strong></> : r.durationLabel}
              />
            ))}
          </SnapGrid>
        </Section>
      ) : null}

      <PackageBookingBar
        price={
          p.fromPKR ? (
            <>
              <span className="block text-xs text-slate-600">{t.common.from}</span>
              <strong className="text-base text-accent"><Price pkr={p.fromPKR} /></strong>
            </>
          ) : (
            <strong className="text-navy-900">{t.common.askPrice}</strong>
          )
        }
        phone={contact.phoneE164}
        phoneLabel={contact.phoneDisplay}
        callLabel={t.top.call}
        quoteLabel={t.common.getQuote}
      />
    </>
  );
}
