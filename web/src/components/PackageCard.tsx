import Link from "next/link";
import { ArrowRight, Moon } from "lucide-react";
import type { PackageView } from "@/lib/packages";
import { href, type Locale } from "@/lib/i18n";
import { Photo } from "./ui";
import { Price } from "./client/switchers";

/**
 * Card linking to a package page. Hover: lifts with a deeper shadow, the image
 * zooms slightly and a "View trip →" label slides up. Motion is disabled for
 * reduced-motion users by the global rule in globals.css.
 */
export function PackageCard({ p, locale, cta = "View trip", priority }: { p: PackageView; locale: Locale; cta?: string; priority?: boolean }) {
  return (
    <Link
      href={href(locale, p.path)}
      className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-12px_rgba(0,31,63,0.35)] focus-visible:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="relative overflow-hidden">
        <Photo src={p.images[0] ?? ""} alt={p.name} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-105" priority={priority} />
        {p.badge ? <span className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy-900 shadow-sm">{p.badge}</span> : null}
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-gradient-to-t from-navy-950/90 to-navy-950/0 px-4 pt-8 pb-3 font-semibold text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
          {cta} <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold group-hover:text-brand-dark">{p.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><Moon className="size-4" aria-hidden /> {p.durationLabel}</p>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{p.summary}</p>
        <div className="mt-auto pt-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">From</p>
          {p.fromPKR ? (
            <p className="text-xl font-bold text-accent"><Price pkr={p.fromPKR} /> <span className="text-xs font-normal text-slate-500">{p.priceBasis}</span></p>
          ) : (
            <p className="text-lg font-bold text-accent">PKR <span className="font-semibold text-slate-500">on request</span></p>
          )}
        </div>
      </div>
    </Link>
  );
}
