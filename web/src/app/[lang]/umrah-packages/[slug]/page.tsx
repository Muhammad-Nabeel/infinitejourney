import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { umrahPageBySlug, umrahPages } from "@/data/umrah";
import { hajjView, internationalTours, umrahChoices, umrahPackageBySlug, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";
import { SearchCard } from "@/components/search/styles";
import { UmrahSearchForm } from "@/components/search/UmrahSearchForm";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { Band, FaqSection, Section } from "@/components/ij";
import { UmrahTierCards } from "@/components/hubs/HubSections";
import { getFaqs } from "@/lib/service-faqs";
import { umrahVisaSlug } from "@/lib/visas";
import { getVisa } from "@/lib/visas-data";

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

  const p = r.page;
  const siblings = umrahPages.filter((x) => x.slug !== p.slug).map((x) => ({ label: x.title, href: href(locale, `/umrah-packages/${x.slug}`) }));
  const umrahVisa = await getVisa(umrahVisaSlug);
  const related = [{ label: "All Umrah packages", href: href(locale, "/umrah-packages") }, ...siblings, ...(umrahVisa ? [{ label: umrahVisa.label, href: href(locale, `/visa/${umrahVisa.slug}`) }] : []), { label: "Lahore to Jeddah flights", href: href(locale, "/flights/lahore-to-jeddah") }];
  // Topic page (nights, month, city): the Umrah search, preset for this topic, under the hero text as on the hub
  // (as route pages preset the flight search) → the topic's own text → the packages → FAQ → links to the
  // other Umrah pages.
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }, { name: p.title, path: `/umrah-packages/${p.slug}` }]} />
      <PageHero title={p.title} sub={p.description} image="/images/umrah.jpg">
        <SearchCard id="quote">
          <UmrahSearchForm t={t.search} s={t.umrahSearch} c={t.common} locale={locale} preset={p.preset} packages={umrahChoices(await umrahPackages())} />
        </SearchCard>
      </PageHero>
      <Band tone="white">
        <div className="prose-ij max-w-3xl">{p.intro.map((x, i) => <p key={i} dir="auto" className="text-lg">{x}</p>)}</div>
      </Band>
      <UmrahTierCards b={{ id: "tiers", title: "", text: "", tone: "sand" }} t={t} locale={locale} path={`/umrah-packages/${p.slug}`} />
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
