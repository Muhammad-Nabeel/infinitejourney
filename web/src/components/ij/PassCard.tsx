import Link from "next/link";
import { Plane } from "lucide-react";

/**
 * Flight route as a boarding pass: IATA codes, route link, details, and a stub with the fare.
 *
 * SEO rules built in (docs/FRONTEND_REDESIGN_PLAN.md §7):
 * - the anchor text is the route in words ("Lahore to Jeddah flights"), not the codes (rule 12);
 * - one link per card (rule 13); codes are <abbr> with the city name, so the city is in the text too.
 */

export type PassPlace = { name: string; code: string };

export function PassCard({
  href,
  from,
  to,
  label,
  detail,
  price,
  priceLabel,
  heading: H = "h3",
}: {
  href: string;
  from: PassPlace;
  to: PassPlace;
  /** Visible link text naming the route, e.g. "Lahore to Jeddah flights". */
  label: string;
  /** e.g. "Non-stop · about 5 hours". */
  detail?: string;
  /** e.g. <Price pkr={…} />. Without it the stub shows a plane. */
  price?: React.ReactNode;
  /** e.g. "From". */
  priceLabel?: string;
  heading?: "h2" | "h3" | "h4";
}) {
  return (
    <article className="card-pass group h-full">
      <div className="min-w-0 p-4 sm:p-5">
        <p className="flex items-center gap-2 text-2xl font-bold tracking-wide text-navy-900" dir="ltr">
          <abbr title={from.name} className="no-underline">{from.code}</abbr>
          <span aria-hidden className="flex flex-1 items-center gap-1 text-brand">
            <span className="h-px flex-1 border-t-2 border-dotted border-brand/40" />
            <Plane className="size-4" />
            <span className="h-px flex-1 border-t-2 border-dotted border-brand/40" />
          </span>
          <abbr title={to.name} className="no-underline">{to.code}</abbr>
        </p>
        <H dir="auto" className="mt-2 font-semibold">
          <Link href={href} className="stretched-link group-hover:text-brand-dark">{label}</Link>
        </H>
        {detail ? <p dir="auto" className="mt-0.5 text-sm text-slate-600">{detail}</p> : null}
      </div>
      <div className={`card-pass-stub ${price ? "min-w-24 px-4" : ""}`}>
        {price ? (
          <>
            {priceLabel ? <p className="text-xs text-slate-600 uppercase">{priceLabel}</p> : null}
            <p className="text-sm font-bold text-brand-dark">{price}</p>
          </>
        ) : (
          <Plane className="size-6 text-brand-dark rtl:-scale-x-100" aria-hidden />
        )}
      </div>
    </article>
  );
}
