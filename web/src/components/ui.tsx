import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { href, type Locale } from "@/lib/i18n";
import { isRemoteImage } from "@/lib/image-ref";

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

/** Page banner. Main pages pass their admin-edited banner: <PageHero {...await getBanner("visa")} />. */
export function PageHero({ title, sub, image, alt = "", children }: { title: string; sub?: string; image?: string; alt?: string; children?: React.ReactNode }) {
  return (
    // overflow-x-clip (not overflow-hidden) and z-10 so the airport dropdown can hang below the hero
    <section className="relative isolate z-10 overflow-x-clip bg-navy-900 text-white">
      {image ? <Image src={image} alt={alt} unoptimized={isRemoteImage(image)} fill priority sizes="100vw" className="-z-10 object-cover opacity-35" /> : null}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/90 to-navy-900/40" />
      <div className="container-page py-14 sm:py-20">
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {sub ? <p className="mt-4 max-w-2xl text-lg text-white/85">{sub}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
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

export function Faq({ title, faqs }: { title: string; faqs: { q: string; a: string }[] }) {
  if (!faqs.length) return null;
  return (
    <section className="section bg-sand">
      <JsonLd data={faqSchema(faqs)} />
      <div className="container-page max-w-3xl">
        <h2 className="h2 mb-6">{title}</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="card group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="text-brand transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-700">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CardLink({ href: to, image, title, text, meta, alt }: { href: string; image: string; title: string; text?: string; meta?: React.ReactNode; alt?: string }) {
  return (
    <Link href={to} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <Photo src={image} alt={alt ?? title} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold group-hover:text-brand-dark">{title}</h3>
        {text ? <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p> : null}
        {meta ? <div className="mt-auto pt-3">{meta}</div> : null}
      </div>
    </Link>
  );
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="h2">{title}</h2>
        {sub ? <p className="mt-2 max-w-2xl text-slate-600">{sub}</p> : null}
      </div>
      {action}
    </div>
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
