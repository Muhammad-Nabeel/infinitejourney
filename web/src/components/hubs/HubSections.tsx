import Link from "next/link";
import { ArrowRight, Plane } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { enquiryPath } from "@/lib/enquiry";
import { getReplyPromise } from "@/lib/site-pages";
import { hajjView, internationalTours, umrahPackages, type PackageView } from "@/lib/packages";
import { flightRegions } from "@/lib/catalog";
import { consultancyPath, destinationPath, getConsultancy, getDestinations } from "@/lib/catalog-views";
import { getFlights } from "@/lib/flights-data";
import type { TourKind } from "@/lib/tours";
import { umrahPages } from "@/data/umrah";
import type { GuideBlock } from "@/lib/page-guide-blocks";
import { lowestPrice, visaRegions, type Visa } from "@/lib/visas";
import { getVisas } from "@/lib/visas-data";
import { flagOf } from "@/lib/flags";
import { activeDeals } from "@/data/deals";
import { Band, Icon3d, Section, SectionHeader, SnapGrid, TripCard, type Tone } from "../ij";
import { Amount } from "../insurance/Amount";
import { BlockSection, GuideText, type AutoBlock } from "../PageGuide";
import { RouteList } from "../RouteList";
import { QuoteForm } from "../client/QuoteForm";
import { Slider } from "../client/Slider";
import { Price } from "../client/switchers";

/*
 * Sections of the hub pages (docs/FRONTEND_REDESIGN_PLAN.md §4a), drawn for the automatic blocks of
 * Admin → Page Content. Each one is a band with the block's id (so #anchors such as /flights#insurance keep working),
 * built on the ij/ blocks, so the §7 SEO rules hold: <section> + <h2>, cards as <ul> with one link each,
 * next/image with alt text, and every card and link in the server HTML.
 */

type Ctx = { t: Dictionary; locale: Locale };
const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/**
 * A list split into groups (flight routes by region). With a block title, the groups are h3s
 * under it; without one, each group is a section of its own with an h2, as before the redesign.
 */
function Grouped<T>({ b, groups, render }: { b: AutoBlock; groups: { key: string; title: string; items: T[] }[]; render: (items: T[], heading: "h3" | "h4") => React.ReactNode }) {
  const parts = groups.filter((g) => g.items.length);
  if (!parts.length) return null;
  if (b.title) {
    return (
      <BlockSection block={b} tone={b.tone}>
        <div className="space-y-12">
          {parts.map((g) => (
            <div key={g.key}>
              <h3 className="mb-5 text-xl font-semibold">{g.title}</h3>
              {render(g.items, "h4")}
            </div>
          ))}
        </div>
      </BlockSection>
    );
  }
  return (
    <Band id={b.id} tone={b.tone}>
      {b.text ? <div className="mb-10 max-w-3xl"><GuideText text={b.text} fill={(x) => x} /></div> : null}
      <div className="space-y-16">
        {parts.map((g) => (
          <section key={g.key} id={`${b.id}-${g.key}`} aria-labelledby={`${b.id}-${g.key}-title`} className="scroll-mt-24">
            <SectionHeader headingId={`${b.id}-${g.key}-title`} title={g.title} />
            {render(g.items, "h3")}
          </section>
        ))}
      </div>
    </Band>
  );
}

/* ---------- /flights ---------- */

/** Every route, grouped by region. */
export async function RouteGroups({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const { routes } = await getFlights();
  return <Grouped b={b} groups={flightRegions.map((g) => ({ key: g.value, title: g.label, items: routes.filter((r) => r.group === g.value) }))} render={(list, heading) => <RouteList routes={list} locale={locale} heading={heading} />} />;
}

/** Links to the "flights from {city}" hubs, as chips. */
export async function CityChips({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const hubs = (await getFlights()).fromHubs;
  if (!hubs.length) return null;
  return (
    <BlockSection block={b} tone={b.tone}>
      <ul className="flex flex-wrap gap-2">
        {hubs.map((c) => (
          <li key={c.slug}>
            <Link href={href(locale, `/flights/from-${c.slug}`)} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">
              <Plane className="size-4 text-brand-dark rtl:-scale-x-100" aria-hidden /> Flights from {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}

/**
 * Travel insurance on /flights: the block's text and a link to /travel-insurance beside a card that opens its quote
 * form, in a tinted panel. Its id stays "insurance", so old /flights#insurance links still land here.
 */
export function InsuranceBand({ b, t, locale }: Ctx & { b: AutoBlock }) {
  return (
    <BlockSection block={b} tone={b.tone} noText>
      <div className="grid items-center gap-8 rounded-3xl bg-accent-soft/70 p-6 sm:p-10 md:grid-cols-2 md:gap-12">
        <div className="flex gap-4">
          <Icon3d name="insurance" />
          <div>
            {b.text ? <GuideText text={b.text} fill={(x) => x} /> : null}
            <Link href={href(locale, "/travel-insurance")} className="mt-4 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
              {t.hub.insuranceMore} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-[var(--shadow-lift)] sm:p-8">
          <p className="text-lg font-semibold">{t.hub.insuranceAsk}</p>
          <p className="mt-1 text-slate-600">{t.hub.insuranceAskText}</p>
          <Link href={href(locale, "/travel-insurance")} className="btn-primary mt-5">
            {t.hub.insuranceAskCta} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      </div>
    </BlockSection>
  );
}

/* ---------- /umrah-packages ---------- */

const priceMeta = (p: PackageView, t: Dictionary) =>
  p.fromPKR ? (
    <>
      {t.common.from} <strong className="text-lg"><Price pkr={p.fromPKR} /></strong> <span className="muted font-normal">{p.priceBasis}</span>
    </>
  ) : (
    t.common.askPrice
  );

/** The Umrah packages, as on the homepage. Three are shown as a rising ladder. Also on the Umrah topic pages: `path` is the page it is on. */
export async function UmrahTierCards({ b, t, locale, path = "/umrah-packages" }: Ctx & { b: Pick<AutoBlock, "id" | "title" | "text" | "tone">; path?: string }) {
  const tiers = await umrahPackages();
  if (!tiers.length) return null;
  return (
    <Section id={b.id} tone={b.tone} title={b.title || t.home.umrahTitle} sub={b.text || t.home.umrahSub}>
      <SnapGrid cols={3} stack className={tiers.length === 3 ? "lg:items-start lg:[&>li:nth-child(1)]:mt-16 lg:[&>li:nth-child(2)]:mt-8" : ""}>
        {tiers.map((p) => (
          <TripCard key={p.key} href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={priceMeta(p, t)} action={{ href: href(locale, enquiryPath("umrah", href(locale, path), { Package: p.name, Duration: p.durationLabel })), label: t.common.getQuote }} />
        ))}
      </SnapGrid>
    </Section>
  );
}

/** The Hajj package and the Islamic heritage tours. */
export async function HajjHeritage({ b, t, locale }: Ctx & { b: AutoBlock }) {
  const [hajj, tours] = await Promise.all([hajjView(), internationalTours()]);
  const list = [...(hajj ? [hajj] : []), ...tours.filter((p) => p.badge === "Islamic heritage")];
  return (
    <BlockSection block={b} tone={b.tone}>
      <SnapGrid cols="even" stack>
        {list.map((p) => (
          <TripCard key={p.key} heading={b.title ? "h3" : "h2"} href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={p.fromPKR ? priceMeta(p, t) : p.durationLabel} />
        ))}
      </SnapGrid>
    </BlockSection>
  );
}

/** Links to the Umrah pages by length, month and departure city. */
export function UmrahFinder({ b, t, locale }: Ctx & { b: AutoBlock }) {
  const groups = [
    { title: t.hub.byLength, items: umrahPages.filter((p) => p.kind === "nights") },
    { title: t.hub.byMonth, items: umrahPages.filter((p) => p.kind === "month") },
    { title: t.hub.byCity, items: umrahPages.filter((p) => p.kind === "city") },
  ].filter((g) => g.items.length);
  const H = b.title ? "h3" : "h2";
  return (
    <BlockSection block={b} tone={b.tone}>
      <div className="grid gap-8 md:grid-cols-3">
        {groups.map((g) => (
          <div key={g.title}>
            <H className="mb-3 font-semibold text-slate-600">{g.title}</H>
            <ul className="space-y-2">
              {g.items.map((p) => (
                <li key={p.slug}>
                  <Link href={href(locale, `/umrah-packages/${p.slug}`)} className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium transition hover:border-brand hover:text-brand-dark">
                    <span dir="auto">{p.link}</span>
                    <ArrowRight className="size-4 shrink-0 text-brand-dark transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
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

/* ---------- /tours ---------- */

/** A tour's trip type, as the tour search's choices name it. */
export const tourKind = (p: PackageView): TourKind => (p.badge === "Islamic heritage" ? "islamic" : p.badge === "Northern Pakistan" ? "pakistan" : "abroad");

/** Tags the tour search narrows the cards by (TourSearchForm): trip type and length. */
const tourTags = (p: PackageView) => [`type:${tourKind(p)}`, `length:${p.nights <= 5 ? "short" : p.nights <= 7 ? "mid" : "long"}`].join(" ");

/** A grid of tour cards that the hero's tour search can narrow down. */
export function TourCards({ b, items, locale }: { b: GuideBlock & { tone: Tone }; items: PackageView[]; locale: Locale }) {
  if (!items.length) return null;
  return (
    <BlockSection block={b} tone={b.tone}>
      <div data-tour-list>
        <SnapGrid cols="even" stack>
          {items.map((p) => (
            <div key={p.key} data-tour={tourTags(p)} className="h-full">
              <TripCard heading={b.title ? "h3" : "h2"} href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={p.durationLabel} />
            </div>
          ))}
        </SnapGrid>
      </div>
    </BlockSection>
  );
}

/** The destination guides (Admin → Destinations), on /tours. Hidden while there are none. */
export async function DestinationGuides({ locale }: { locale: Locale }) {
  const list = await getDestinations();
  if (!list.length) return null;
  return (
    <Section id="destination-guides" title="Destination guides" sub="What to see, when to go and what you need, place by place.">
      <SnapGrid cols="even" stack>
        {list.map((d) => <TripCard key={d.id} href={href(locale, destinationPath(d))} title={`${d.name} travel guide`} image={d.image} alt={d.image_alt} flag={flagOf(d.country)} text={d.summary} />)}
      </SnapGrid>
    </Section>
  );
}

/* ---------- /visa and /consultancy ---------- */

const firstSentence = (s: string) => s.split(". ")[0].replace(/\.$/, "") + ".";

/** "From PKR 12,000", or nothing while the fee is on request. */
function VisaPrice({ options, from }: { options: Visa["options"]; from: string }) {
  const low = lowestPrice(options);
  return low ? <>{options.length > 1 ? `${from} ` : ""}<Amount value={low.price} currency={low.currency} /></> : null;
}

/** Every visa country in one grid, region by region; the region is a label on the card. */
export async function VisaRegions({ b, t, locale }: Ctx & { b: AutoBlock }) {
  const visas = await getVisas();
  const list = visaRegions.flatMap((r) => visas.filter((v) => v.region === r.key).map((v) => ({ ...v, regionTitle: r.title })));
  if (!list.length) return null;
  return (
    <BlockSection block={b} tone={b.tone}>
      <SnapGrid cols="even" stack>
        {list.map((v) => (
          <TripCard key={v.slug} href={href(locale, `/visa/${v.slug}`)} title={v.label} image={v.image} alt={v.imageAlt} badge={v.regionTitle} flag={flagOf(v.country)} text={firstSentence(v.summary)} meta={<VisaPrice options={v.options} from={t.common.from} />} />
        ))}
      </SnapGrid>
    </BlockSection>
  );
}

/** The countries of Admin → Visa Consultancy. A card opens the country's consultancy page, or its visa page while it has none. */
export async function ConsultancyCountries({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const [countries, visas] = await Promise.all([getConsultancy(), getVisas()]);
  const list = countries.flatMap((c) => {
    const visa = visas.find((v) => v.slug === c.visa_slug);
    if (!c.overview && !visa) return [];
    return [{ slug: c.slug, path: c.overview ? consultancyPath(c) : `/visa/${visa!.slug}`, title: c.overview ? c.name : visa!.label, image: visa?.image ?? "", alt: visa?.imageAlt ?? "", flag: visa && flagOf(visa.country), text: c.summary || (visa ? firstSentence(visa.summary) : "") }];
  });
  if (!list.length) return null;
  return (
    <BlockSection block={b} tone={b.tone}>
      <SnapGrid cols="even" stack>
        {list.map((v) => (
          <TripCard key={v.slug} heading={b.title ? "h3" : "h2"} href={href(locale, v.path)} title={v.title} image={v.image} alt={v.alt} flag={v.flag} text={v.text} />
        ))}
      </SnapGrid>
    </BlockSection>
  );
}

/** The block's text (with ticks) beside the consultation form. */
export async function ConsultancyForm({ b, t }: Ctx & { b: AutoBlock }) {
  const [note, countries] = await Promise.all([getReplyPromise(), getConsultancy()]);
  return (
    <BlockSection block={b} tone={b.tone} noText>
      <div className="grid gap-10 lg:grid-cols-5 lg:gap-12">
        <div className="lg:col-span-3">
          <GuideText text={b.text} fill={(x) => x} checks />
        </div>
        <div className="lg:col-span-2">
          <QuoteForm
            kind="consultancy"
            title="Book a consultation"
            submitLabel={t.enquiry.submit}
            labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error, ref: t.enquiry.ref }}
            note={note}
            fields={[
              { name: "country", label: t.search.country, type: "select", options: [...countries.map((c) => c.country), "Other"] },
              { name: "month", label: "Planned travel month", type: "month" },
              { name: "name", label: t.common.name, required: true },
              { name: "phone", label: t.common.phone, type: "tel", required: true },
            ]}
          />
        </div>
      </div>
    </BlockSection>
  );
}

/* ---------- /deals ---------- */

/** Live deals; with none, a request button and links to the packages, so the page is never a dead end. */
export function DealsSection({ b, t, locale }: Ctx & { b: AutoBlock }) {
  const deals = activeDeals();
  return (
    <Section id={b.id} tone={b.tone} title={b.title || t.home.dealsTitle} sub={b.text || undefined}>
      {deals.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((d) => (
            <li key={d.id} className="card flex flex-col p-5">
              <p className="eyebrow">{d.kind}</p>
              <h3 dir="auto" className="mt-1 font-semibold">{d.title}</h3>
              <p dir="auto" className="muted text-sm">{d.route} · {d.airline}</p>
              <p className="muted text-sm">{new Date(d.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              <p className="mt-3 text-lg font-bold">{t.common.from} <Price pkr={d.priceFromPKR} /></p>
              <p className="text-xs text-slate-600">{t.common.perPerson}{d.sharing ? `, ${d.sharing} sharing` : ""}</p>
              <p className={`mt-2 text-sm font-semibold ${d.seatsLeft <= 5 ? "text-red-700" : "text-wa-dark"}`}>{fill(t.home.seatsLeft, { count: d.seatsLeft })}</p>
              <Link rel="nofollow" href={href(locale, enquiryPath("deals", href(locale, "/deals"), { Deal: d.title, Route: d.route, Airline: d.airline, Date: d.date }))} aria-label={`${t.common.getQuote}: ${d.title}`} className="btn-primary mt-4 text-sm">
                {t.common.getQuote}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
          <div>
            <p className="text-lg text-slate-700">{t.home.dealsEmpty}</p>
            <p className="muted mt-3 text-sm">{t.hub.dealsEmptyMore}</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              <li><Link href={href(locale, "/umrah-packages")} className="link-all">{t.home.umrahAll} <ArrowRight className="btn-arrow size-4" aria-hidden /></Link></li>
              <li><Link href={href(locale, "/tours")} className="link-all">{t.home.allTours} <ArrowRight className="btn-arrow size-4" aria-hidden /></Link></li>
            </ul>
          </div>
          <Link rel="nofollow" href={href(locale, enquiryPath("deals", href(locale, "/deals"), { Request: "This week's group seats and deals" }))} className="btn-primary">
            {t.common.getQuote} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      )}
    </Section>
  );
}

/* ---------- Cross-sell rows under the guide (flights, hotels) ---------- */

/** Tours abroad, as the homepage's card slider: holidays to go with a flight or a hotel. */
export async function DestinationsRow({ t, locale }: Ctx) {
  const list = (await internationalTours()).filter((p) => p.images.length);
  if (!list.length) return null;
  return (
    <Section id="destinations" title={t.home.destTitle} sub={t.home.destSub} all={{ href: href(locale, "/tours"), label: t.home.allTours }}>
      <Slider label={t.home.destTitle} labels={t.common.slider}>
        {list.map((p) => (
          <TripCard key={p.key} href={href(locale, p.path)} title={p.name} image={p.images[0]} alt={p.name} badge={p.badge} text={p.summary} meta={p.durationLabel} />
        ))}
      </Slider>
    </Section>
  );
}
