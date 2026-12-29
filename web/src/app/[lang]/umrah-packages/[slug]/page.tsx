import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { umrahPageBySlug, umrahPages } from "@/data/umrah";
import { hajjView, internationalTours, umrahPackageBySlug, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";
import { SearchCard } from "@/components/search/styles";
import { UmrahSearchForm } from "@/components/search/UmrahSearchForm";
import { Breadcrumbs, SearchHero } from "@/components/ui";
import { FaqSection, Section } from "@/components/ij";
import { DetailSection } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { UmrahTierCards } from "@/components/hubs/HubSections";
import { getFaqs } from "@/lib/service-faqs";
import { getContact } from "@/lib/contact";
import { getFlights } from "@/lib/flights-data";
import { getReplyPromise } from "@/lib/site-pages";
import { slugId } from "@/lib/page-guide-blocks";
import { fillTokens } from "@/lib/tokens";

/** Rebuilt once a day, so departure dates that have passed drop off the page. */
export const revalidate = 86400;

/** Packages come from Admin → Umrah Packages. One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return [...(await umrahPackages()).map((p) => ({ slug: p.path.split("/").at(-1)! })), ...umrahPages.map((p) => ({ slug: p.slug }))];
}

/** Topic landing pages (nights, month, city) or package pages. Hajj has its own page at /hajj-packages. */
async function resolve(slug: string) {
  const page = umrahPageBySlug(slug);
  if (page) return { kind: "landing" as const, page };
  const found = await umrahPackageBySlug(slug);
  return found ? { kind: "package" as const, ...found } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const r = await resolve((await params).slug);
  const locale = await getLocale();
  if (!r) return {};
  if (r.kind === "package") {
    return pageMeta({ locale, path: r.p.path, ...r.meta, image: r.p.images[0] });
  }
  return pageMeta({ locale, path: `/umrah-packages/${r.page.slug}`, title: r.page.metaTitle, description: r.page.description, image: "/images/umrah.jpg" });
}

export default async function UmrahSlugPage({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const r = await resolve((await params).slug);
  if (!r) notFound();
  const t = await getDictionary();
  const locale = await getLocale();

  if (r.kind === "package") {
    const [packages, hajj, tours, umrahFaqs] = await Promise.all([umrahPackages(), hajjView(), internationalTours(), getFaqs("umrah")]);
    // The nearest lengths of stay first: only three are shown, and every package should be linked from another.
    const nearest = packages.filter((x) => x.key !== r.p.key).sort((a, b) => Math.abs(a.nights - r.p.nights) - Math.abs(b.nights - r.p.nights));
    const related = [...nearest, ...(hajj ? [hajj] : [])];
    // The package's own FAQs, then the Umrah FAQs from admin.
    const p = { ...r.p, faqs: [...r.p.faqs, ...umrahFaqs] };
    return <PackageDetail p={p} t={t} locale={locale} related={[...related, ...tours.filter((x) => x.badge === "Islamic heritage")]} />;
  }

  // Topic page (nights, month, city): the "customize your package" form preset for this topic, then the topic's own plan,
  // facts and questions (data/umrah.ts), then the other Umrah pages.
  const p = r.page;
  const [contact, replyPromise, flights] = await Promise.all([getContact(), getReplyPromise(), getFlights()]);
  const fill = (x: string) => fillTokens(x, contact, replyPromise);
  const faqs = p.faqs.map((f) => ({ q: f.q, a: fill(f.a) }));
  const related = [
    { label: "Customized Umrah packages", href: "/umrah-packages" },
    ...umrahPages.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.link, href: `/umrah-packages/${x.slug}` })),
    { label: "Umrah visa fee by length of stay", href: "/visa/umrah-visa" },
    ...p.links.filter((l) => l.href !== "/visa/umrah-visa" && flights.isLive(l.href)),
  ];

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }, { name: p.link, path: `/umrah-packages/${p.slug}` }]} />
      <SearchHero title={p.title} sub={p.sub} image="/images/banners/umrah.jpg">
        <SearchCard id="quote">
          <UmrahSearchForm t={t.search} s={t.umrahSearch} locale={locale} preset={p.preset} />
        </SearchCard>
      </SearchHero>

      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          <div className="prose-ij">{p.intro.map((x) => <p key={x} className="text-lg">{fill(x)}</p>)}</div>
          {p.sections.map((x) => (
            <DetailSection key={x.title} id={slugId(x.title)} title={x.title}>
              <GuideText text={x.text} fill={fill} />
            </DetailSection>
          ))}
        </div>
        <aside>
          <div className="card p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold">{t.detail.atGlance}</h2>
            <dl className="mt-4 divide-y divide-slate-200">
              {p.facts.map(([label, value]) => (
                <div key={label} className="py-3 first:pt-0">
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-0.5 font-semibold">{fill(value)}</dd>
                </div>
              ))}
            </dl>
            <a href="#quote" className="btn-primary mt-4 w-full">{t.home.umrahCta}</a>
            <a href={`tel:${contact.phoneE164}`} className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-dark" dir="ltr"><Phone className="size-4" aria-hidden /> {contact.phoneDisplay}</a>
            <p className="mt-2 text-center text-xs text-slate-600">{replyPromise}</p>
          </div>
        </aside>
      </div>

      <UmrahTierCards b={{ id: "tiers", title: "", text: "", tone: "white" }} t={t} locale={locale} path={`/umrah-packages/${p.slug}`} />
      <FaqSection title={`${p.link}: questions`} faqs={faqs} />
      <Section id="related" title={t.common.related}>
        <ul className="flex flex-wrap gap-2">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={href(locale, l.href)} dir="auto" className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
