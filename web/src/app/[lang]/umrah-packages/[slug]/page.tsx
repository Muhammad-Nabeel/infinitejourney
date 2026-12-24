import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { fitDescription, pageMeta } from "@/lib/seo";
import { umrahPageBySlug, umrahPages, umrahTierBySlug, umrahTiers } from "@/data/umrah";
import { hajjView, internationalTours, umrahPackage, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";
import { SearchCard } from "@/components/search/styles";
import { UmrahSearchForm } from "@/components/search/UmrahSearchForm";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { Band, FaqSection, Section } from "@/components/ij";
import { UmrahTierCards } from "@/components/hubs/HubSections";
import { getFaqs } from "@/lib/service-faqs";
import { getVisa } from "@/lib/visas-data";

export const dynamicParams = false;
export const generateStaticParams = () => [
  ...umrahTiers.map((t) => ({ slug: t.slug })),
  ...umrahPages.map((p) => ({ slug: p.slug })),
];

/** Package pages (tiers) or topic landing pages (nights, month, city). Hajj has its own page at /hajj-packages. */
function resolve(slug: string) {
  const tier = umrahTierBySlug(slug);
  if (tier) return { kind: "package" as const, p: umrahPackage(tier) };
  const page = umrahPageBySlug(slug);
  return page ? { kind: "landing" as const, page } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const r = resolve((await params).slug);
  const locale = await getLocale();
  if (!r) return {};
  if (r.kind === "package") {
    return pageMeta({ locale, path: r.p.path, title: r.p.h1, description: fitDescription(r.p.summary, `${r.p.durationLabel}.`, ["Hotels, day-by-day plan and what's included.", "Hotels and day-by-day plan."], "Ask for the price online."), image: r.p.images[0] });
  }
  return pageMeta({ locale, path: `/umrah-packages/${r.page.slug}`, title: r.page.metaTitle, description: r.page.description, image: "/images/umrah.jpg" });
}

export default async function UmrahSlugPage({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const r = resolve((await params).slug);
  if (!r) notFound();
  const t = await getDictionary();
  const locale = await getLocale();

  if (r.kind === "package") {
    const related = [...umrahPackages(), hajjView()].filter((x) => x.key !== r.p.key);
    // Umrah tiers: their own FAQs, then the Umrah FAQs from admin (Hajj keeps its own list).
    const p = r.p.key.startsWith("umrah-") ? { ...r.p, faqs: [...r.p.faqs, ...(await getFaqs("umrah"))] } : r.p;
    return <PackageDetail p={p} t={t} locale={locale} related={[...related, ...internationalTours().filter((x) => x.badge === "Islamic heritage")]} />;
  }

  const p = r.page;
  const siblings = umrahPages.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.title, href: href(locale, `/umrah-packages/${x.slug}`) }));
  const saudiVisa = await getVisa("saudi-visit-visa");
  const related = [{ label: "All Umrah packages", href: href(locale, "/umrah-packages") }, ...siblings, ...(saudiVisa ? [{ label: "Saudi visa", href: href(locale, `/visa/${saudiVisa.slug}`) }] : []), { label: "Lahore to Jeddah flights", href: href(locale, "/flights/lahore-to-jeddah") }];
  // Topic page (nights, month, city): the Umrah search, preset for this topic, under the hero text as on the hub
  // (as route pages preset the flight search) → the topic's own text → the three hotel levels → FAQ → links to the
  // other Umrah pages.
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }, { name: p.title, path: `/umrah-packages/${p.slug}` }]} />
      <PageHero title={p.title} sub={p.description} image="/images/umrah.jpg">
        <SearchCard id="quote">
          <UmrahSearchForm t={t.search} s={t.umrahSearch} locale={locale} preset={p.preset} />
        </SearchCard>
      </PageHero>
      <Band tone="white">
        <div className="prose-ij max-w-3xl">{p.intro.map((x, i) => <p key={i} dir="auto" className="text-lg">{x}</p>)}</div>
      </Band>
      <UmrahTierCards b={{ id: "tiers", title: "", text: "", tone: "sand" }} t={t} locale={locale} />
      <FaqSection title={t.common.faq} faqs={[...(p.faqs ?? []), ...(await getFaqs("umrah"))]} tone="white" />
      <Section id="related" title={t.common.related} tone="sand">
        <ul className="flex flex-wrap gap-2">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={l.href} dir="auto" className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
