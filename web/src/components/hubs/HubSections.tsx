import Link from "next/link";
import { ArrowRight, Mountain, Plane, ShieldCheck, Stamp } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { enquiryPath } from "@/lib/enquiry";
import { getReplyPromise } from "@/lib/site-pages";
import { hajjView, internationalTours, umrahPackages, type PackageView } from "@/lib/packages";
import { fromHubs, routePath, routeView } from "@/lib/route-helpers";
import type { TourKind } from "@/lib/tours";
import { routes, routeSlug, type Route } from "@/data/routes";
import { umrahPages } from "@/data/umrah";
import type { GuideBlock } from "@/lib/page-guide-blocks";
import { visaRegions, type Visa } from "@/lib/visas";
import { getVisas } from "@/lib/visas-data";
import { activeDeals } from "@/data/deals";
import { Band, PassCard, PhotoCard, Section, SectionHeader, SnapGrid, type Tone } from "../ij";
import { BlockSection, GuideText, type AutoBlock } from "../PageGuide";
import { QuoteForm } from "../client/QuoteForm";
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
 * A list split into groups (flight routes by region, visas by region). With a block title, the groups are h3s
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

export const flightGroups = [
  { key: "gulf", title: "Gulf and Saudi Arabia" },
  { key: "uk-europe", title: "UK and Europe" },
  { key: "asia", title: "Asia holidays" },
  { key: "domestic", title: "Domestic flights in Pakistan" },
] as const;

/** Every route, grouped by region, as boarding passes. The anchor text is the route in words. */
export function RouteGroups({ b, t, locale }: Ctx & { b: AutoBlock }) {
  const passes = (list: Route[], heading: "h3" | "h4") => (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((r) => {
        const v = routeView(r);
        return (
          <li key={routeSlug(r)}>
            <PassCard
              heading={heading}
              href={href(locale, routePath(r))}
              from={{ name: v.from.name, code: v.from.airport }}
              to={{ name: v.to.name, code: v.to.airport }}
              label={fill(t.home.routeLabel, { from: v.from.name, to: v.to.name })}
              detail={[v.stopsText, r.duration].filter(Boolean).join(" · ")}
              price={r.fareFromPKR ? <Price pkr={r.fareFromPKR} /> : undefined}
              priceLabel={r.fareFromPKR ? t.common.from : undefined}
            />
          </li>
        );
      })}
    </ul>
  );
  return <Grouped b={b} groups={flightGroups.map((g) => ({ ...g, items: routes.filter((r) => r.group === g.key) }))} render={passes} />;
}

/** Links to the "flights from {city}" hubs, as chips. */
export function CityChips({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const hubs = fromHubs();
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
 * form, on a night band. Its id stays "insurance", so old /flights#insurance links still land here.
 */
export function InsuranceBand({ b, t, locale }: Ctx & { b: AutoBlock }) {
  return (
    <BlockSection block={b} tone={b.tone} noText>
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="flex gap-4">
          <span className="icon-ring"><ShieldCheck className="size-6" aria-hidden /></span>
          <div>
            {b.text ? <GuideText text={b.text} fill={(x) => x} /> : null}
            <Link href={href(locale, "/travel-insurance")} className="mt-4 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
              {t.hub.insuranceMore} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] bg-white p-6 text-navy-900 shadow-[var(--shadow-lift)] sm:p-8">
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
      {t.common.from} <strong className="text-lg"><Price pkr={p.fromPKR} /></strong> <span className="text-white/75">{p.priceBasis}</span>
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
          <PhotoCard key={p.key} ratio="landscape" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={priceMeta(p, t)} action={{ href: href(locale, enquiryPath("umrah", href(locale, path), { Package: p.name, Duration: p.durationLabel })), label: t.common.getQuote }} />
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
      <SnapGrid cols={3} stack>
        {list.map((p) => (
          <PhotoCard key={p.key} heading={b.title ? "h3" : "h2"} ratio="landscape" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={p.fromPKR ? priceMeta(p, t) : p.durationLabel} />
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
                    <span dir="auto">{p.title}</span>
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
        <SnapGrid cols={3} stack>
          {items.map((p) => (
            <div key={p.key} data-tour={tourTags(p)} className="h-full">
              <PhotoCard heading={b.title ? "h3" : "h2"} ratio="landscape" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} badge={p.badge} text={p.summary} meta={p.durationLabel} placeholderIcon={p.badge === "Northern Pakistan" ? Mountain : Plane} />
            </div>
          ))}
        </SnapGrid>
      </div>
    </BlockSection>
  );
}

/* ---------- /visa and /consultancy ---------- */

const firstSentence = (s: string) => s.split(". ")[0].replace(/\.$/, "") + ".";

function VisaCards({ list, locale, heading }: { list: Visa[]; locale: Locale; heading: "h2" | "h3" | "h4" }) {
  return (
    <SnapGrid cols={4} stack>
      {list.map((v) => (
        <PhotoCard key={v.slug} heading={heading} ratio="landscape" href={href(locale, `/visa/${v.slug}`)} title={v.label} image={v.image} alt={v.imageAlt} text={firstSentence(v.summary)} placeholderIcon={Stamp} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
      ))}
    </SnapGrid>
  );
}

/** Every visa country, grouped by region. */
export async function VisaRegions({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const visas = await getVisas();
  return <Grouped b={b} groups={visaRegions.map((r) => ({ ...r, items: visas.filter((v) => v.region === r.key) }))} render={(list, heading) => <VisaCards list={list} locale={locale} heading={heading} />} />;
}

const consultancyFocus = ["uk-visit-visa", "canada-visit-visa", "schengen-visa", "australia-visit-visa", "japan-visit-visa", "turkey-visit-visa"];

export async function ConsultancyCountries({ b, locale }: { b: AutoBlock; locale: Locale }) {
  const list = (await getVisas()).filter((v) => consultancyFocus.includes(v.slug));
  if (!list.length) return null;
  return (
    <BlockSection block={b} tone={b.tone}>
      <SnapGrid cols={3} stack>
        {list.map((v) => (
          <PhotoCard key={v.slug} heading={b.title ? "h3" : "h2"} ratio="landscape" href={href(locale, `/visa/${v.slug}`)} title={v.label} image={v.image} alt={v.imageAlt} placeholderIcon={Stamp} />
        ))}
      </SnapGrid>
    </BlockSection>
  );
}

/** The block's text (with ticks) beside the consultation form. */
export async function ConsultancyForm({ b, t }: Ctx & { b: AutoBlock }) {
  const note = await getReplyPromise();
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
              { name: "country", label: t.search.country, type: "select", options: ["UK", "Canada", "Schengen (Europe)", "Australia", "Japan", "Turkey", "Other"] },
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

/** Six tours abroad, as a swipeable row: holidays to go with a flight or a hotel. */
export async function DestinationsRow({ t, locale, tone }: Ctx & { tone: Tone }) {
  const list = (await internationalTours()).filter((p) => p.images.length).slice(0, 6);
  if (!list.length) return null;
  return (
    <Section id="destinations" tone={tone} title={t.home.destTitle} all={{ href: href(locale, "/tours"), label: t.home.allTours }}>
      <SnapGrid cols={3}>
        {list.map((p) => (
          <PhotoCard key={p.key} href={href(locale, p.path)} title={p.name} image={p.images[0]} alt={p.name} badge={p.badge} meta={p.durationLabel} />
        ))}
      </SnapGrid>
    </Section>
  );
}
