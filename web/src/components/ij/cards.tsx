import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isRemoteImage } from "@/lib/image-ref";
import { MountainArt } from "./motifs";

/*
 * The three cards of the site: a photo with its text below (TripCard), a 3D icon with text (IconCard) and a plain link
 * (LinkCard). Same corners, title and text size in every section. One link per card
 * (docs/FRONTEND_REDESIGN_PLAN.md §7 rule 13); flags and icons are decorative (alt="").
 */

const box = "group relative flex h-full rounded-2xl border border-slate-200 bg-white";
const hover = "transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[var(--shadow-lift)]";
const titleClass = "text-lg leading-snug font-semibold";
const textClass = "muted mt-1 text-[0.95rem] leading-relaxed";
const linkClass = "stretched-link group-hover:text-brand-dark";

/** Our own icons in public/images/icons, in the two blues of the logo; also in Admin → Media → Icons. */
export type IconName =
  | "baggage" | "calculator" | "calendar" | "camera" | "clock" | "consultancy" | "documents" | "email" | "faq" | "flights" | "globe" | "guides" | "hajj" | "hotels" | "insurance"
  | "location" | "mountains" | "offers" | "payment" | "phone" | "prices" | "secure" | "star" | "support" | "tickets" | "tours" | "transport" | "travellers" | "umrah" | "visa";
export const Icon3d = ({ name, className = "size-14" }: { name: IconName; className?: string }) => (
  <Image src={`/images/icons/${name}.svg`} alt="" width={128} height={128} unoptimized className={`shrink-0 object-contain ${className}`} />
);

const Flag = ({ src, className }: { src: string; className: string }) => <Image src={src} alt="" width={40} height={30} className={`object-cover ${className}`} />;

/** Icon beside a title and text. With `href` it is a card and a link; without, plain text (a reason, a promise). */
export function IconCard({ icon, title, text, href }: { icon: IconName; title: string; text: string; href?: string }) {
  return (
    <div className={href ? `${box} ${hover} items-center gap-4 bg-gradient-to-br from-accent-soft/80 to-white to-60% p-5` : "flex items-start gap-4"}>
      <Icon3d name={icon} className={`size-14 ${href ? "transition-transform duration-300 group-hover:scale-110" : ""}`} />
      <div className="min-w-0">
        <h3 dir="auto" className={titleClass}>{href ? <Link href={href} className={linkClass}>{title}</Link> : title}</h3>
        <p dir="auto" className={textClass}>{text}</p>
      </div>
    </div>
  );
}

/** Title, text and an arrow, with an optional flag: a link to another page, without a photo. */
export function LinkCard({ href, title, text, label, flag, heading: H = "h3" }: { href: string; title: string; text?: React.ReactNode; /** Small line above the title. */ label?: React.ReactNode; flag?: string; heading?: "h2" | "h3" | "h4" }) {
  return (
    <div className={`${box} ${hover} items-center gap-4 p-5`}>
      {flag ? <Flag src={flag} className="h-8 w-11 shrink-0 rounded-md ring-1 ring-black/10" /> : null}
      <div className="min-w-0 flex-1">
        {label ? <p className="mb-0.5 text-sm font-medium text-brand-dark">{label}</p> : null}
        <H dir="auto" className={titleClass}><Link href={href} className={linkClass}>{title}</Link></H>
        {text ? <p dir="auto" className={textClass}>{text}</p> : null}
      </div>
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-brand-dark transition group-hover:bg-accent group-hover:text-white">
        <ArrowRight className="size-4 rtl:rotate-180" />
      </span>
    </div>
  );
}

/** Bright photo on top, text below: tours, visas, things to do, guides. Without a photo it shows a drawn landscape. */
export function TripCard({ href, title, image, alt, text, badge, flag, meta, action, heading: H = "h3", sizes = "(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 400px" }: {
  href: string;
  title: string;
  /** Photo path or URL; empty until staff add one. */
  image: string;
  alt: string;
  text?: string;
  badge?: string;
  /** Flag path (lib/flags.ts), on the photo's lower edge. */
  flag?: string;
  /** Price, duration or date, at the foot of the card. Must not contain links. */
  meta?: React.ReactNode;
  /** Button at the foot, e.g. "Get a quote" with an enquiryPath(). Not for a page of the site: that is `href`. */
  action?: { href: string; label: string };
  /** h3 in a section, h4 in a titled group of a section, h2 on a page that lists only cards. */
  heading?: "h2" | "h3" | "h4";
  sizes?: string;
}) {
  return (
    <article className={`${box} ${hover} flex-col`}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-t-[0.95rem] bg-accent-soft">
        {image ? (
          <Image src={image} alt={alt} fill sizes={sizes} unoptimized={isRemoteImage(image)} className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <MountainArt className="absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105" />
        )}
        {badge ? <p dir="auto" className="absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-900 shadow-md">{badge}</p> : null}
      </div>
      {flag ? <Flag src={flag} className="relative ms-5 -mt-5 h-9 w-12 rounded-lg shadow-md ring-2 ring-white" /> : null}
      <div className={`flex flex-1 flex-col p-5 ${flag ? "pt-3" : ""}`}>
        <H dir="auto" className={titleClass}><Link href={href} className={linkClass}>{title}</Link></H>
        {text ? <p dir="auto" className={`${textClass} line-clamp-2`}>{text}</p> : null}
        {meta ? <div dir="auto" className="mt-auto pt-3 text-sm font-semibold text-brand-dark">{meta}</div> : null}
        {action ? <Link rel="nofollow" href={action.href} aria-label={`${action.label}: ${title}`} className="btn-primary relative z-10 mt-3 self-start px-4 py-2.5 text-sm">{action.label}</Link> : null}
      </div>
    </article>
  );
}
