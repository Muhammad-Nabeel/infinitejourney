import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { isRemoteImage } from "@/lib/image-ref";

/**
 * Card with its text on the photo (tours, Umrah, destinations, blog).
 *
 * SEO rules built in (docs/FRONTEND_REDESIGN_PLAN.md §7):
 * - one link per card: the title link covers the whole card (rule 13), so its text is the anchor text. `action` is
 *   the one exception, a nofollow button above it that goes somewhere else (the enquiry form);
 * - the title is a heading (h3 inside a section, h4 inside a titled group of a section, h2 on a page that lists
 *   only cards) (rule 2);
 * - the photo is next/image with alt text, never a CSS background (rules 17–18);
 * - the ratio is fixed with aspect-ratio, so nothing shifts while the image loads (rule 20);
 * - only the page's LCP image sets `lcp` (rule 19): eager + fetchPriority high, as the Next 16 docs advise
 *   instead of the deprecated `priority`;
 * - data text is dir="auto": English package data on an Urdu page keeps its own direction ("7 nights / 8 days").
 */

type Ratio = "portrait" | "landscape" | "wide" | "bento";

const RATIO: Record<Ratio, string> = {
  portrait: "aspect-[4/5]",
  landscape: "aspect-[4/3]",
  wide: "aspect-[16/9]",
  // In a bento SnapGrid the grid sets the height on large screens.
  bento: "aspect-[4/5] lg:aspect-auto lg:h-full",
};

export function PhotoCard({
  href,
  title,
  image,
  alt,
  text,
  badge,
  meta,
  action,
  heading: H = "h3",
  placeholderIcon: Placeholder,
  ratio = "portrait",
  sizes = "(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 33vw",
  lcp = false,
}: {
  href: string;
  /** Visible title, and the card link's anchor text. */
  title: string;
  /** Photo path or URL. Empty: a navy placeholder is shown until a photo is added. */
  image: string;
  /** Describes the photo. Use "" only when the photo adds nothing to the title. */
  alt: string;
  text?: string;
  /** Small label on the photo, e.g. a topic or "Best value". */
  badge?: string;
  /** Price, duration or date below the title. Must not contain links. */
  meta?: React.ReactNode;
  /** Button under the price, e.g. "Get a quote" with an enquiryPath(). Not for a page of the site: that is `href`. */
  action?: { href: string; label: string };
  heading?: "h2" | "h3" | "h4";
  /** Decorative icon on the navy placeholder shown while a card has no photo. */
  placeholderIcon?: LucideIcon;
  ratio?: Ratio;
  sizes?: string;
  /** The page's LCP image (first card above the fold only). */
  lcp?: boolean;
}) {
  return (
    <article className={`card-photo group h-full ${RATIO[ratio]}`}>
      {image ? (
        <Image src={image} alt={alt} fill sizes={sizes} loading={lcp ? "eager" : undefined} fetchPriority={lcp ? "high" : undefined} unoptimized={isRemoteImage(image)} className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-navy-800 via-navy-700 to-brand">
          {Placeholder ? <Placeholder className="absolute end-4 top-4 size-16 text-white/15" strokeWidth={1.25} aria-hidden /> : null}
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/55 to-night/0" />
      {badge ? <p dir="auto" className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy-900 shadow-sm">{badge}</p> : null}
      <div className="p-5">
        <H dir="auto" className="text-lg leading-snug font-semibold">
          <Link href={href} className="stretched-link">{title}</Link>
        </H>
        {text ? <p dir="auto" className="mt-1 line-clamp-2 text-sm leading-relaxed text-white/80">{text}</p> : null}
        {meta ? <div dir="auto" className="mt-3 text-sm text-white/90">{meta}</div> : null}
        {action ? <Link rel="nofollow" href={action.href} aria-label={`${action.label}: ${title}`} className="btn-primary relative z-10 mt-3 px-4 py-2.5 text-sm">{action.label}</Link> : null}
      </div>
    </article>
  );
}
