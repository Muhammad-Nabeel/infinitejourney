import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Calculator, Luggage, Plane, Stamp, Ticket } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { getBusiness } from "@/lib/business";
import { waLink } from "@/lib/whatsapp";
import { getContact } from "@/lib/contact";
import { activeDeals } from "@/data/deals";
import { airlines } from "@/data/airlines";
import { posts } from "@/data/blog";
import { routes, routeSlug } from "@/data/routes";
import { routePath, routeView } from "@/lib/route-helpers";
import { internationalTours, umrahPackages } from "@/lib/packages";
import { CardLink, SectionTitle } from "./ui";
import { Price } from "./client/switchers";
import { WhatsAppIcon } from "./brand-icons";
import { PackageCard } from "./PackageCard";
import { getGoogleReviews, Stars } from "./Reviews";
import { getReplyPromise } from "@/lib/site-pages";

/* ---------------- Trust strip: proof, not claims ---------------- */
export async function TrustStrip({ t }: { t: Dictionary }) {
  const [g, { stats, licences }] = await Promise.all([getGoogleReviews(), getBusiness()]);
  const items: { value: React.ReactNode; label: string }[] = [];
  if (stats.yearsInBusiness) items.push({ value: `${stats.yearsInBusiness}+`, label: t.trust.years });
  if (stats.travellersServed) items.push({ value: `${stats.travellersServed.toLocaleString("en-PK")}+`, label: t.trust.travellers });
  if (g) items.push({ value: <span className="inline-flex items-center gap-2">{g.rating.toFixed(1)} <Stars value={g.rating} /></span>, label: `${t.trust.rating} · ${g.count}` });
  for (const l of licences) items.push({ value: l.number, label: `${l.name}` });
  if (!items.length) return null;
  return (
    <section aria-label="Why travellers trust us" className="border-b border-slate-200 bg-white">
      <ul className="container-page grid grid-cols-2 gap-6 py-6 text-center md:grid-cols-4">
        {items.map((it, i) => (
          <li key={i}>
            <div className="text-2xl font-bold text-navy-900 sm:text-3xl" dir="ltr">{it.value}</div>
            <div className="text-sm text-slate-600">{it.label}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Live deals (hidden-by-default rows from data/deals.ts) ---------------- */
export async function DealsStrip({ t, locale, showEmpty = false, title, sub }: { t: Dictionary; locale: Locale; showEmpty?: boolean; title?: string; sub?: string }) {
  const deals = activeDeals();
  if (!deals.length && !showEmpty) return null;
  const { whatsapp } = await getContact();
  return (
    <section className="section">
      <div className="container-page">
        <SectionTitle title={title || t.home.dealsTitle} sub={sub || undefined} action={deals.length ? <Link href={href(locale, "/deals")} className="font-semibold text-brand-dark hover:underline">{t.common.viewAll} →</Link> : undefined} />
        {deals.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {deals.slice(0, 8).map((d) => (
              <li key={d.id} className="card flex flex-col p-5">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-dark">{d.kind}</span>
                <h3 className="mt-1 font-semibold">{d.title}</h3>
                <p className="text-sm text-slate-600">{d.route} · {d.airline}</p>
                <p className="text-sm text-slate-600">{new Date(d.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                <p className="mt-3 text-lg font-bold">{t.common.from} <Price pkr={d.priceFromPKR} /></p>
                <p className="text-xs text-slate-500">{t.common.perPerson}{d.sharing ? `, ${d.sharing} sharing` : ""}</p>
                <p className={`mt-2 text-sm font-semibold ${d.seatsLeft <= 5 ? "text-red-600" : "text-wa-dark"}`}>{d.seatsLeft} seats left</p>
                <a href={waLink(whatsapp, `Assalam o Alaikum, I want to book: ${d.title}, ${d.route}, ${d.date}.`)} target="_blank" rel="noopener" className="btn-wa mt-4 text-sm"><WhatsAppIcon className="size-4" /> {t.common.getQuote}</a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <p className="text-slate-700">{t.home.dealsEmpty}</p>
            <a href={waLink(whatsapp, "Assalam o Alaikum, please send this week's group seats and deals.")} target="_blank" rel="noopener" className="btn-wa"><WhatsAppIcon /> {t.common.askWhatsapp}</a>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Umrah tiers: cards link to each tier's package page ---------------- */
/** title and sub replace the translated defaults; viewAll = false on the Umrah page itself. */
export function UmrahTiers({ t, locale, title, sub, viewAll = true }: { t: Dictionary; locale: Locale; title?: string; sub?: string; viewAll?: boolean }) {
  return (
    <section className="section bg-sand">
      <div className="container-page">
        <SectionTitle title={title || t.home.umrahTitle} sub={sub || t.home.umrahSub} action={viewAll ? <ViewAll href={href(locale, "/umrah-packages")} label={t.common.viewAll} /> : undefined} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {umrahPackages().map((p) => (
            <li key={p.key} data-reveal><PackageCard p={p} locale={locale} cta="View package" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Tours grid ---------------- */
export function ToursGrid({ t, locale, title = "Tour packages" }: { t: Dictionary; locale: Locale; title?: string }) {
  return (
    <section className="section">
      <div className="container-page">
        <SectionTitle title={title} sub="Islamic heritage tours and family holidays, each with a day-by-day plan, hotels and what's included." action={<ViewAll href={href(locale, "/tours")} label={t.common.viewAll} />} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {internationalTours().filter((p) => p.images.length).map((p) => (
            <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Popular routes ---------------- */
const popular = ["lahore-to-dubai", "lahore-to-jeddah", "karachi-to-jeddah", "islamabad-to-london", "karachi-to-lahore", "islamabad-to-skardu", "karachi-to-dubai", "lahore-to-istanbul"];

export function PopularRoutes({ t, locale }: { t: Dictionary; locale: Locale }) {
  const list = popular.map((s) => routes.find((r) => routeSlug(r) === s)).filter((r): r is NonNullable<typeof r> => Boolean(r));
  return (
    <section className="section bg-sand">
      <div className="container-page">
        <SectionTitle title="Popular routes" sub="Airlines, flight times and the cheapest months for each route. Ask for today's fare on WhatsApp." action={<ViewAll href={href(locale, "/flights")} label={t.common.viewAll} />} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((r) => {
            const v = routeView(r);
            return (
              <li key={routeSlug(r)} data-reveal>
                <Link href={href(locale, routePath(r))} className="card group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-12px_rgba(0,31,63,0.35)]">
                  <span className="flex items-center gap-2 text-lg font-semibold">
                    {v.from.name} <Plane className="size-4 text-brand rtl:-scale-x-100" aria-hidden /> {v.to.name}
                  </span>
                  <span className="mt-1 text-sm text-slate-600" dir="ltr">{v.from.airport} → {v.to.airport}{r.duration ? ` · ${r.duration}` : ""}</span>
                  <span className="mt-1 text-sm text-slate-600">{v.stopsText}{v.airlineRows.length ? ` · ${v.airlineRows.length} airline${v.airlineRows.length > 1 ? "s" : ""}` : ""}</span>
                  <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-accent">
                    {r.fareFromPKR ? <>{t.common.from} <Price pkr={r.fareFromPKR} /></> : "Today's fare"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function ViewAll({ href: to, label }: { href: string; label: string }) {
  return (
    <Link href={to} className="link-arrow inline-flex items-center gap-1 font-semibold text-brand-dark">
      {label} <ArrowRight className="btn-arrow size-4" aria-hidden />
    </Link>
  );
}
/* ---------------- Why us / How to book ---------------- */
export async function WhyUs({ t }: { t: Dictionary }) {
  const { address } = await getContact();
  return (
    <section className="section bg-navy-900 text-white">
      <div className="container-page">
        <h2 className="h2 mb-8">{t.home.whyTitle}</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.why.map((w) => (
            <li key={w.title} className="rounded-[var(--radius-card)] bg-white/5 p-6 ring-1 ring-white/10">
              <BadgeCheck className="size-7 text-brand" aria-hidden />
              <h3 className="mt-3 text-lg font-semibold">{w.title}</h3>
              <p className="mt-1 text-white/75">{w.text.replaceAll("{street}", address.street)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function HowToBook({ t, title }: { t: Dictionary; title?: string }) {
  const [{ hours }, replyPromise] = await Promise.all([getContact(), getReplyPromise()]);
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="h2 mb-8">{title || t.home.howTitle}</h2>
        <ol className="grid gap-6 md:grid-cols-4">
          {t.how.map((s, i) => (
            <li key={s.title} className="card p-6" data-reveal>
              <span className="flex size-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-slate-600">{replyPromise} {hours.display}</p>
      </div>
    </section>
  );
}

/* ---------------- Free tools ---------------- */
export const toolList = [
  { slug: "pnr-converter", title: "PNR Converter", text: "Paste a booking (PNR) and get a clean, readable itinerary to share on WhatsApp.", Icon: Ticket },
  { slug: "umrah-cost-calculator", title: "Umrah cost calculator", text: "Estimate your Umrah cost by nights, travellers and hotel level.", Icon: Calculator },
  { slug: "visa-checker", title: "Visa checker", text: "Pick a country to see documents, steps and how we help.", Icon: Stamp },
  { slug: "baggage-allowance", title: "Baggage allowance by airline", text: "What to check before you pack, and how to confirm yours with us.", Icon: Luggage },
];

export function ToolsGrid({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section className="section bg-sand">
      <div className="container-page">
        <SectionTitle title={t.home.toolsTitle} action={<Link href={href(locale, "/tools")} className="font-semibold text-brand-dark hover:underline">{t.common.viewAll} →</Link>} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {toolList.map(({ slug, title, text, Icon }) => (
            <li key={slug}>
              <Link href={href(locale, `/tools/${slug}`)} className="card group flex h-full flex-col p-6 transition hover:shadow-lg">
                <Icon className="size-8 text-brand" aria-hidden />
                <h3 className="mt-3 font-semibold group-hover:text-brand-dark">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
                <span className="mt-auto pt-4 text-sm font-semibold text-brand-dark">{t.common.learnMore} <ArrowRight className="inline size-4 rtl:rotate-180" aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Airline logos ---------------- */
export function AirlineLogos({ t, locale, title }: { t: Dictionary; locale: Locale; title?: string }) {
  const withLogos = airlines.filter((a) => a.logo);
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="h2 mb-8 text-center">{title || t.home.airlinesTitle}</h2>
        <ul className="grid grid-cols-3 items-center gap-6 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
          {withLogos.map((a) => (
            <li key={a.slug} className="flex justify-center">
              <Link href={href(locale, `/airlines/${a.slug}`)} title={a.name} className="opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0">
                <Image src={a.logo} alt={a.name} width={120} height={60} className="h-10 w-auto object-contain sm:h-12" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Blog ---------------- */
export function LatestPosts({ t, locale, limit = 4 }: { t: Dictionary; locale: Locale; limit?: number }) {
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
  if (!list.length) return null;
  return (
    <section className="section">
      <div className="container-page">
        <SectionTitle title={t.home.blogTitle} action={<Link href={href(locale, "/blog")} className="font-semibold text-brand-dark hover:underline">{t.common.viewAll} →</Link>} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.slug}>
              <CardLink href={href(locale, `/blog/${p.slug}`)} image={p.image} title={p.title} text={p.description} meta={<span className="text-xs text-slate-500">{new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
