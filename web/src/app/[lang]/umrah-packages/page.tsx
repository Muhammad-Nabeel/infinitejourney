import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { seoMeta, productSchema } from "@/lib/seo";
import { umrahPages, umrahTiers } from "@/data/umrah";
import { UmrahQuote } from "@/components/UmrahQuote";
import { Breadcrumbs, Faq, JsonLd, PageHero } from "@/components/ui";
import { HowToBook, UmrahTiers } from "@/components/sections";
import { PackageCard } from "@/components/PackageCard";
import { hajjView, internationalTours } from "@/lib/packages";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { GuideHeading, PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("umrah", { image: "/images/umrah.jpg" });
}

export default async function UmrahPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const groups = [
    { title: "By length", items: umrahPages.filter((p) => p.kind === "nights") },
    { title: "By month", items: umrahPages.filter((p) => p.kind === "month") },
    { title: "By departure city", items: umrahPages.filter((p) => p.kind === "city") },
  ];

  return (
    <>
      <JsonLd data={umrahTiers.map((tier) => productSchema({ name: `${tier.name} Umrah package (${tier.stars}-star, ${tier.nights} nights)`, description: `${tier.distance}. Includes ${tier.includes.join(", ")}.`, image: "/images/umrah.jpg", path: `/umrah-packages/${tier.slug}`, pricePKR: tier.fromPKR }))} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }]} />
      <PageHero {...await getBanner("umrah")}>
        <a href="#quote" className="btn-primary">{t.common.getQuote}</a>
      </PageHero>

      <PageGuideBlocks
        guide={await getPageGuide("umrah")}
        locale={locale}
        auto={{
          "umrah-tiers": (b) => <UmrahTiers t={t} locale={locale} title={b.title} sub={b.text} viewAll={false} />,
          "umrah-hajj-heritage": (b) => (
            <>
              <GuideHeading block={b} />
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[hajjView(), ...internationalTours().filter((p) => p.badge === "Islamic heritage")].map((p) => (
                  <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>
                ))}
              </ul>
            </>
          ),
          "umrah-finder": (b) => (
            <>
              <GuideHeading block={b} />
              <div className="grid gap-8 md:grid-cols-3">
                {groups.map((g) => (
                  <div key={g.title}>
                    <h3 className="mb-3 font-semibold text-slate-600">{g.title}</h3>
                    <ul className="space-y-2">
                      {g.items.map((p) => (
                        <li key={p.slug}><Link href={href(locale, `/umrah-packages/${p.slug}`)} className="card block p-4 font-medium hover:border-brand hover:text-brand-dark">{p.title}</Link></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          ),
          "umrah-quote": () => (
            <section className="bg-sand py-14">
              <div className="container-page max-w-3xl"><UmrahQuote t={t} /></div>
            </section>
          ),
          "how-to-book": (b) => <HowToBook t={t} title={b.title} />,
        }}
      />

      <Faq title={t.common.faq} faqs={await getFaqs("umrah")} />
    </>
  );
}
