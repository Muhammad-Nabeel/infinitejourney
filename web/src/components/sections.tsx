import Link from "next/link";
import { ArrowRight, BadgeCheck, Calculator, Luggage, Stamp, Ticket } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { getBusiness } from "@/lib/business";
import { getContact } from "@/lib/contact";
import { umrahPackages } from "@/lib/packages";
import { SectionTitle } from "./ui";
import { PackageCard } from "./PackageCard";
import { getGoogleReviews, Stars } from "./Reviews";

/* ---------------- Trust strip: proof, not claims ---------------- */
export async function TrustStrip({ t }: { t: Dictionary }) {
  const [g, { stats, licences }] = await Promise.all([getGoogleReviews(), getBusiness()]);
  const items: { value: React.ReactNode; label: string }[] = [];
  if (stats.foundedYear) items.push({ value: String(stats.foundedYear), label: t.trust.founded });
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

function ViewAll({ href: to, label }: { href: string; label: string }) {
  return (
    <Link href={to} className="link-arrow inline-flex items-center gap-1 font-semibold text-brand-dark">
      {label} <ArrowRight className="btn-arrow size-4" aria-hidden />
    </Link>
  );
}

/* ---------------- Why us ---------------- */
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
