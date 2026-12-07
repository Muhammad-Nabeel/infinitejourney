import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { fitDescription, pageMeta } from "@/lib/seo";
import { hajjPackage, umrahPageBySlug, umrahPages, umrahTierBySlug, umrahTiers } from "@/data/umrah";
import { hajjView, internationalTours, umrahPackage, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";
import { UmrahQuote } from "@/components/UmrahQuote";
import { Breadcrumbs, Faq, PageHero, RelatedLinks } from "@/components/ui";
import { UmrahTiers } from "@/components/sections";
import { getFaqs } from "@/lib/service-faqs";

export const dynamicParams = false;
export const generateStaticParams = () => [
  ...umrahTiers.map((t) => ({ slug: t.slug })),
  { slug: hajjPackage.slug },
  ...umrahPages.map((p) => ({ slug: p.slug })),
];

/** Package pages (tiers, Hajj) or topic landing pages (nights, month, city). */
function resolve(slug: string) {
  const tier = umrahTierBySlug(slug);
  if (tier) return { kind: "package" as const, p: umrahPackage(tier) };
  if (slug === hajjPackage.slug) return { kind: "package" as const, p: hajjView() };
  const page = umrahPageBySlug(slug);
  return page ? { kind: "landing" as const, page } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const r = resolve((await params).slug);
  const locale = await getLocale();
  if (!r) return {};
  if (r.kind === "package") {
    return pageMeta({ locale, path: r.p.path, title: r.p.h1, description: fitDescription(r.p.summary, `${r.p.durationLabel}.`, ["Hotels, day-by-day plan and what's included.", "Hotels and day-by-day plan."], "Ask for the price on WhatsApp."), image: r.p.images[0] });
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
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }, { name: p.title, path: `/umrah-packages/${p.slug}` }]} />
      <PageHero title={p.title} sub={p.description} image="/images/umrah.jpg" />
      <section className="container-page grid gap-10 py-12 lg:grid-cols-5">
        <div className="prose-ij lg:col-span-3">{p.intro.map((x, i) => <p key={i} className="text-lg">{x}</p>)}</div>
        <div className="lg:col-span-2"><UmrahQuote t={t} preset={p.preset} /></div>
      </section>
      <UmrahTiers t={t} locale={locale} />
      <Faq title={t.common.faq} faqs={[...(p.faqs ?? []), ...(await getFaqs("umrah"))]} />
      <div className="pt-12"><RelatedLinks title={t.common.related} links={[{ label: "All Umrah packages", href: href(locale, "/umrah-packages") }, ...siblings, { label: "Saudi visa", href: href(locale, "/visa/saudi-visit-visa") }, { label: "Lahore to Jeddah flights", href: href(locale, "/flights/lahore-to-jeddah") }]} /></div>
    </>
  );
}
