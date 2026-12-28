import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { breadcrumbSchema } from "@/lib/seo";
import { href, type Locale } from "@/lib/i18n";
import { isRemoteImage } from "@/lib/image-ref";
import { canOptimizeUpload } from "@/lib/storage/upload-hosts";

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * Image with a branded placeholder when no real photo has been added yet.
 * `unoptimized`: for admin-entered https:// images (as in PageHero), which may be on any host.
 */
export function Photo({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 33vw", priority, unoptimized }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean; unoptimized?: boolean }) {
  if (!src) {
    return (
      <div className={`relative flex items-end bg-gradient-to-br from-navy-800 via-navy-700 to-brand p-4 ${className}`} role="img" aria-label={alt}>
        <span className="text-lg font-semibold text-white/90">{alt}</span>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" priority={priority} unoptimized={unoptimized} />
    </div>
  );
}

type Hero = { title: string; sub?: string; image?: string; alt?: string };

/** Which part of a service banner (public/images/banners, 1920 × 800) stays in view when a phone crops its sides. Other photos are centred. */
const bannerFocus: Record<string, string> = {
  "/images/banners/umrah.jpg": "90% 100%",
  "/images/banners/flights.jpg": "14% 50%",
  "/images/banners/hotels.jpg": "36% 50%",
  "/images/banners/visa.jpg": "76% 50%",
  "/images/banners/tours.jpg": "95% 50%",
  "/images/banners/travel-insurance.jpg": "8% 50%",
  "/images/banners/northern-pakistan.jpg": "72% 50%",
  "/images/banners/deals.jpg": "94% 50%",
  "/images/banners/consultancy.jpg": "50% 50%",
};

/** The hero's photo in full colour (a blue gradient without one). It is the page's one high-priority image (plan §7 rule 19): preloaded, and resized for the screen even when it is an Admin upload. */
const HeroPhoto = ({ image, alt = "", className }: { image?: string; alt?: string; className: string }) => (
  <div className={`absolute inset-x-0 top-0 -z-10 overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-brand ${className}`}>
    {image ? <Image src={image} alt={alt} unoptimized={isRemoteImage(image) && !canOptimizeUpload(image)} fill preload fetchPriority="high" sizes="100vw" className="object-cover" style={{ objectPosition: bannerFocus[image] }} /> : null}
    <div className="hero-shade absolute inset-0" />
  </div>
);

const HeroText = ({ title, sub }: Hero) => (
  <div className="text-center text-white [text-shadow:0_1px_12px_rgb(0_20_42/0.6)]">
    <h1 className="mx-auto max-w-4xl text-4xl leading-tight font-medium tracking-tight text-balance sm:text-6xl">{title}</h1>
    {sub ? <p className="mx-auto mt-4 max-w-2xl text-lg text-pretty text-white/95">{sub}</p> : null}
  </div>
);

/** The hero of a page without a search: a centred title on a photo. `children`: buttons under the text. Main pages pass their admin-edited banner: <PageHero {...await getBanner("about")} />. */
export function PageHero({ children, ...hero }: Hero & { children?: React.ReactNode }) {
  return (
    <section className="hero relative isolate">
      <HeroPhoto image={hero.image} alt={hero.alt} className="bottom-0" />
      <div className="container-page py-14 sm:py-24">
        <HeroText {...hero} />
        {children ? <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">{children}</div> : null}
      </div>
    </section>
  );
}

/** The hero of a page with a search: the search card lies over the photo's lower edge. A tall card (Umrah, insurance) runs on below the photo, so it does not hide the photo's subject. */
export function SearchHero({ children, ...hero }: Hero & { children: React.ReactNode }) {
  return (
    // overflow-x-clip and z-10: the dropdowns of the search hang below the hero.
    <section className="hero relative isolate z-10 overflow-x-clip">
      <HeroPhoto image={hero.image} alt={hero.alt} className="bottom-20 max-h-[38rem] sm:bottom-16 lg:max-h-[34rem]" />
      <div className="container-page pt-12 sm:pt-20">
        <HeroText {...hero} />
        <div className="mt-8 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}

export function Breadcrumbs({ locale, items }: { locale: Locale; items: { name: string; path: string }[] }) {
  return (
    // A full-width light-grey bar under the header, with a line above (separating it from the header) and below.
    <nav aria-label="Breadcrumb" className="border-y border-slate-200 bg-slate-50 text-sm text-slate-500">
      <JsonLd data={breadcrumbSchema(items.map((i) => ({ ...i, path: href(locale, i.path) })))} />
      <ol className="container-page flex flex-wrap items-center gap-1 py-3">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1">
            {i > 0 ? <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden /> : null}
            {i < items.length - 1 ? (
              <Link href={href(locale, it.path)} className="hover:text-brand-dark hover:underline">{it.name}</Link>
            ) : (
              <span aria-current="page" className="text-navy-900">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RelatedLinks({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  if (!links.length) return null;
  return (
    <section className="container-page pb-14">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm hover:border-brand hover:text-brand-dark">{l.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
