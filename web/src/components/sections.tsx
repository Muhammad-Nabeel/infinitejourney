import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Calculator, CircleCheck, Luggage, Stamp, Ticket, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";
import { activeDeals } from "@/data/deals";
import { umrahTiers } from "@/data/umrah";
import { airlines } from "@/data/airlines";
import { posts } from "@/data/blog";
import { CardLink, Photo, SectionTitle } from "./ui";
import { Price } from "./client/switchers";
import { Newsletter } from "./client/Newsletter";
import { WhatsAppIcon } from "./brand-icons";
import { getGoogleReviews, Stars } from "./Reviews";

/* ---------------- Trust strip: proof, not claims ---------------- */
export async function TrustStrip({ t }: { t: Dictionary }) {
  const g = await getGoogleReviews();
  const items: { value: React.ReactNode; label: string }[] = [];
  if (site.stats.yearsInBusiness) items.push({ value: `${site.stats.yearsInBusiness}+`, label: t.trust.years });
  if (site.stats.travellersServed) items.push({ value: `${site.stats.travellersServed.toLocaleString("en-PK")}+`, label: t.trust.travellers });
  if (g) items.push({ value: <span className="inline-flex items-center gap-2">{g.rating.toFixed(1)} <Stars value={g.rating} /></span>, label: `${t.trust.rating} · ${g.count}` });
  for (const l of site.licences) items.push({ value: l.number, label: `${l.name}` });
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
export function DealsStrip({ t, locale, showEmpty = false }: { t: Dictionary; locale: Locale; showEmpty?: boolean }) {
  const deals = activeDeals();
  if (!deals.length && !showEmpty) return null;
  return (
    <section className="section">
      <div className="container-page">
        <SectionTitle title={t.home.dealsTitle} action={deals.length ? <Link href={href(locale, "/deals")} className="font-semibold text-brand-dark hover:underline">{t.common.viewAll} →</Link> : undefined} />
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
                <a href={waLink(`Assalam o Alaikum, I want to book: ${d.title}, ${d.route}, ${d.date}.`)} target="_blank" rel="noopener" className="btn-wa mt-4 text-sm"><WhatsAppIcon className="size-4" /> {t.common.getQuote}</a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <p className="text-slate-700">{t.home.dealsEmpty}</p>
            <a href={waLink("Assalam o Alaikum, please send this week's group seats and deals.")} target="_blank" rel="noopener" className="btn-wa"><WhatsAppIcon /> {t.common.askWhatsapp}</a>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Umrah tiers ---------------- */
export function UmrahTiers({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section className="section bg-sand">
      <div className="container-page">
        <SectionTitle title={t.home.umrahTitle} sub={t.home.umrahSub} action={<Link href={href(locale, "/umrah-packages")} className="font-semibold text-brand-dark hover:underline">{t.common.viewAll} →</Link>} />
        <ul className="grid gap-6 md:grid-cols-3">
          {umrahTiers.map((tier) => (
            <li key={tier.id} className={`card flex flex-col p-6 ${tier.id === "standard" ? "ring-2 ring-brand" : ""}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">{tier.name}</h3>
                <span className="text-amber-500" aria-label={`${tier.stars}-star hotels`}>{"★".repeat(tier.stars)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{tier.nights} {t.common.nights} · {tier.stars}-star hotels</p>
              <p className="mt-3 text-sm">{tier.distance}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {tier.includes.map((i) => (
                  <li key={i} className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden /> {i}</li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                {tier.fromPKR ? (
                  <p className="text-2xl font-bold">{t.common.from} <Price pkr={tier.fromPKR} /> <span className="block text-xs font-normal text-slate-500">{t.common.perPerson}, {tier.sharing} sharing{tier.checked ? ` · checked ${tier.checked}` : ""}</span></p>
                ) : (
                  <p className="font-semibold text-slate-700">{t.common.askPrice}</p>
                )}
                <Link href={`${href(locale, "/umrah-packages")}#quote`} className="btn-primary mt-4 w-full">{t.common.getQuote}</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Popular destinations ---------------- */
const intlDest = [
  { name: "Dubai", path: "/flights/lahore-to-dubai", image: "/images/dubai.jpg" },
  { name: "Jeddah", path: "/flights/lahore-to-jeddah", image: "/images/umrah.jpg" },
  { name: "London", path: "/flights/islamabad-to-london", image: "/images/london.jpg" },
  { name: "Istanbul", path: "/flights/lahore-to-istanbul", image: "/images/turkey.jpg" },
  { name: "Kuala Lumpur", path: "/flights/lahore-to-kuala-lumpur", image: "/images/malaysia.jpg" },
  { name: "Bangkok", path: "/flights/lahore-to-bangkok", image: "/images/thailand.jpg" },
];
const domDest = [
  { name: "Karachi → Lahore", path: "/flights/karachi-to-lahore" },
  { name: "Karachi → Islamabad", path: "/flights/karachi-to-islamabad" },
  { name: "Islamabad → Skardu", path: "/flights/islamabad-to-skardu" },
  { name: "Islamabad → Gilgit", path: "/flights/islamabad-to-gilgit" },
  { name: "Hunza tour", path: "/tours/pakistan/hunza" },
  { name: "Skardu tour", path: "/tours/pakistan/skardu" },
];

export function Destinations({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <section className="section">
      <div className="container-page">
        <SectionTitle title={t.home.destTitle} />
        <h3 className="mb-3 font-semibold text-slate-600">{t.home.international}</h3>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {intlDest.map((d) => (
            <li key={d.path}>
              <Link href={href(locale, d.path)} className="group relative block overflow-hidden rounded-[var(--radius-card)]">
                <Photo src={d.image} alt={d.name} className="aspect-[3/4] w-full transition group-hover:scale-105" sizes="(max-width: 768px) 50vw, 16vw" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 font-semibold text-white">{d.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <h3 className="mt-8 mb-3 font-semibold text-slate-600">{t.home.domestic}</h3>
        <ul className="flex flex-wrap gap-2">
          {domDest.map((d) => (
            <li key={d.path}><Link href={href(locale, d.path)} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm font-medium hover:border-brand hover:text-brand-dark">{d.name}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Why us / How to book ---------------- */
export function WhyUs({ t }: { t: Dictionary }) {
  return (
    <section className="section bg-navy-900 text-white">
      <div className="container-page">
        <h2 className="h2 mb-8">{t.home.whyTitle}</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.why.map((w) => (
            <li key={w.title} className="rounded-[var(--radius-card)] bg-white/5 p-6 ring-1 ring-white/10">
              <BadgeCheck className="size-7 text-brand" aria-hidden />
              <h3 className="mt-3 text-lg font-semibold">{w.title}</h3>
              <p className="mt-1 text-white/75">{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowToBook({ t }: { t: Dictionary }) {
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="h2 mb-8">{t.home.howTitle}</h2>
        <ol className="grid gap-6 md:grid-cols-4">
          {t.how.map((s, i) => (
            <li key={s.title} className="card p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-slate-600">{site.replyPromise} {site.hours.display}</p>
      </div>
    </section>
  );
}

/* ---------------- Free tools ---------------- */
export const toolList = [
  { slug: "pnr-converter", title: "PNR Converter", text: "Paste a booking (PNR) and get a clean, readable itinerary to share on WhatsApp.", Icon: Ticket },
  { slug: "umrah-cost-calculator", title: "Umrah cost calculator", text: "Estimate your Umrah cost by nights, travellers and hotel level.", Icon: Calculator },
  { slug: "visa-checker", title: "Visa checker", text: "Pick a country to see documents, steps and how we help.", Icon: Stamp },
  { slug: "baggage-allowance", title: "Baggage allowance by airline", text: "What to check before you pack, with links to each airline's rules.", Icon: Luggage },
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
export function AirlineLogos({ t, locale }: { t: Dictionary; locale: Locale }) {
  const withLogos = airlines.filter((a) => a.logo);
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="h2 mb-8 text-center">{t.home.airlinesTitle}</h2>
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

/* ---------------- Newsletter / fare alerts ---------------- */
export function NewsletterSection({ t }: { t: Dictionary }) {
  return (
    <section className="section bg-brand text-white">
      <div className="container-page flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <Users className="mt-1 size-8 shrink-0" aria-hidden />
          <div>
            <h2 className="h2">{t.home.newsTitle}</h2>
            <p className="mt-1 text-white/85">{t.home.newsSub}</p>
          </div>
        </div>
        <Newsletter placeholder={t.common.emailOrPhone} button={t.common.subscribe} thanks={t.common.thanks} error={t.common.error} />
      </div>
    </section>
  );
}
