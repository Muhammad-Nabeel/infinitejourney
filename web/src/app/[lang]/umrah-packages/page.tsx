import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta, tripSchema } from "@/lib/seo";
import { umrahPages } from "@/data/umrah";
import { umrahPackages } from "@/lib/packages";
import { SearchCard } from "@/components/search/styles";
import { UmrahSearchForm } from "@/components/search/UmrahSearchForm";
import { Breadcrumbs, JsonLd, SearchHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { HowToBookSteps } from "@/components/home/HomeSections";
import { HajjHeritage, UmrahFinder, UmrahTierCards } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("umrah", { image: "/images/banners/umrah.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): "Customize your Umrah package" in the hero → the page's sections from
// Admin → Page Content (Hajj and heritage tours, finder, how to book, guide) → FAQ. We sell customized Umrah only: the
// packages block and its schema show nothing unless a package is switched on in Admin → Umrah Packages.
export default async function UmrahPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs, packages] = await Promise.all([getBanner("umrah"), getPageGuide("umrah"), getFaqs("umrah"), umrahPackages()]);
  const props = { t, locale };
  const tiersShown = guide.blocks.some((b) => b.type === "auto" && b.source === "umrah-tiers" && !b.hidden);
  const finderShown = guide.blocks.some((b) => b.type === "auto" && b.source === "umrah-finder" && !b.hidden);
  const listed = [
    ...(tiersShown ? packages.map((p) => ({ name: `${p.name} package`, path: href(locale, p.path) })) : []),
    ...(finderShown ? umrahPages.map((p) => ({ name: p.title, path: href(locale, `/umrah-packages/${p.slug}`) })) : []),
  ];

  return (
    <>
      {packages.length ? <JsonLd data={packages.map((p) => tripSchema({ name: `${p.name} package (${p.stars ? `${p.stars}-star, ` : ""}${p.nights} nights)`, description: `${p.distance ? `${p.distance}. ` : ""}Includes ${p.includes.join(", ")}.`, image: p.images[0], path: p.path, pricePKR: p.fromPKR }))} /> : null}
      {listed.length ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/umrah-packages"), items: listed })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }]} />
      {/* The page's tool, under the hero text as on /flights (EasyTrip's Umrah configurator). #quote lands on it. */}
      <SearchHero {...banner}>
        <SearchCard id="quote">
          <UmrahSearchForm t={t.search} s={t.umrahSearch} locale={locale} />
        </SearchCard>
      </SearchHero>

      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "umrah-tiers": (b) => <UmrahTierCards b={b} {...props} />,
          "umrah-hajj-heritage": (b) => <HajjHeritage b={b} {...props} />,
          "umrah-finder": (b) => <UmrahFinder b={b} {...props} />,
          // The card in the hero takes the request; this block keeps its place in Admin but shows nothing here.
          "umrah-quote": () => null,
          "how-to-book": (b) => <HowToBookSteps {...props} id={b.id} title={b.title} tone={b.tone} />,
        }}
        after={<FaqSection title={t.common.faq} faqs={faqs} />}
      />
    </>
  );
}
