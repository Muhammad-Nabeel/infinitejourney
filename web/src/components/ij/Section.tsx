import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InfinityRule } from "./motifs";

/**
 * A page section of the redesign: a night, sand or white band with a heading block.
 *
 * SEO rules built in (docs/FRONTEND_REDESIGN_PLAN.md §7):
 * - always <section aria-labelledby> with a visible <h2> (rule 2); `id` must be unique on the page
 *   (check:seo-html fails on duplicate ids);
 * - the eyebrow and subtitle are <p>, never headings (rule 3);
 * - the "all" link must say where it goes (rule 12).
 */

export type Tone = "night" | "sand" | "white";

/** A link to the full list. `label` says where it goes: "All Umrah packages", never "View all". */
export type AllLink = { href: string; label: string };

const BAND: Record<Tone, string> = { night: "band-night", sand: "band-sand", white: "band-white" };

export function SectionHeader({ headingId, title, eyebrow, sub, all }: { headingId: string; title: string; eyebrow?: string; sub?: string; all?: AllLink }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-10">
      <div className="max-w-3xl">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h2 id={headingId} className="h2">{title}</h2>
        {sub ? <p className="section-sub">{sub}</p> : null}
        <InfinityRule className="mt-4" />
      </div>
      {all ? (
        <Link href={all.href} className="link-all">
          {all.label} <ArrowRight className="btn-arrow size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

/** Staff-written English text on an Urdu page: marked so screen readers read it as English. */
export type LangAttrs = { lang?: string; dir?: "ltr" | "rtl" };

/**
 * A band with no heading of its own, for content that brings its own headings (e.g. cards that are each an h2).
 * A <div>, not a <section>: a section without a heading is what rule 2 forbids.
 */
export function Band({ id, tone = "white", className = "", children, ...lang }: { id?: string; tone?: Tone; className?: string; children: React.ReactNode } & LangAttrs) {
  return (
    <div id={id} {...lang} className={`section scroll-mt-24 ${BAND[tone]} ${className}`}>
      <div className="container-page">{children}</div>
    </div>
  );
}

export function Section({
  id,
  title,
  eyebrow,
  sub,
  all,
  tone = "white",
  curve = false,
  className = "",
  children,
  ...lang
}: {
  /** Unique on the page; the heading gets `${id}-title`. Also the #anchor for in-page links. */
  id: string;
  /** Visible <h2> text. */
  title: string;
  /** Small label above the title, e.g. "01 · Umrah". */
  eyebrow?: string;
  sub?: string;
  all?: AllLink;
  tone?: Tone;
  /** Curved top edge rising into the band above (no layout shift). */
  curve?: boolean;
  className?: string;
  children: React.ReactNode;
} & LangAttrs) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} {...lang} className={`section scroll-mt-24 ${BAND[tone]} ${curve ? "band-curve" : ""} ${className}`}>
      <div className="container-page">
        <SectionHeader headingId={headingId} title={title} eyebrow={eyebrow} sub={sub} all={all} />
        {children}
      </div>
    </section>
  );
}
