import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { umrahFaqs, umrahPageBySlug, umrahPages } from "@/data/umrah";
import { UmrahQuote } from "@/components/UmrahQuote";
import { Breadcrumbs, Faq, PageHero, RelatedLinks } from "@/components/ui";
import { UmrahTiers } from "@/components/sections";

export const dynamicParams = false;
export const generateStaticParams = () => umrahPages.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const p = umrahPageBySlug((await params).slug);
  if (!p) return {};
  return pageMeta({ locale: await getLocale(), path: `/umrah-packages/${p.slug}`, title: p.metaTitle, description: p.description, image: "/images/umrah.jpg" });
}

export default async function UmrahLanding({ params }: PageProps<"/[lang]/umrah-packages/[slug]">) {
  const p = umrahPageBySlug((await params).slug);
  if (!p) notFound();
  const t = await getDictionary();
  const locale = await getLocale();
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
      <Faq title={t.common.faq} faqs={[...(p.faqs ?? []), ...umrahFaqs]} />
      <div className="pt-12"><RelatedLinks title={t.common.related} links={[{ label: "All Umrah packages", href: href(locale, "/umrah-packages") }, ...siblings, { label: "Saudi visa", href: href(locale, "/visa/saudi-visit-visa") }, { label: "Lahore to Jeddah flights", href: href(locale, "/flights/lahore-to-jeddah") }]} /></div>
    </>
  );
}
