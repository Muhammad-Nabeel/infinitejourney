import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta, tripSchema } from "@/lib/seo";
import { umrahPages, umrahTiers } from "@/data/umrah";
import { SearchCard } from "@/components/search/styles";
import { UmrahSearchForm } from "@/components/search/UmrahSearchForm";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { HowToBookSteps } from "@/components/home/HomeSections";
import { HajjHeritage, UmrahFinder, UmrahTierCards } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("umrah", { image: "/images/umrah.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the Umrah search in the hero → the page's sections from
// Admin → Page Content (hotel levels, Hajj and heritage tours, finder, how to book, guide) → FAQ.
export default async function UmrahPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs] = await Promise.all([getBanner("umrah"), getPageGuide("umrah"), getFaqs("umrah")]);
  const props = { t, locale };
  const tiersShown = guide.blocks.some((b) => b.type === "auto" && b.source === "umrah-tiers" && !b.hidden);
  const finderShown = guide.blocks.some((b) => b.type === "auto" && b.source === "umrah-finder" && !b.hidden);
  const listed = [
    ...(tiersShown ? umrahTiers.map((tier) => ({ name: `${tier.name} Umrah package`, path: href(locale, `/umrah-packages/${tier.slug}`) })) : []),
    ...(finderShown ? umrahPages.map((p) => ({ name: p.title, path: href(locale, `/umrah-packages/${p.slug}`) })) : []),
  ];

  return (
    <>
      <JsonLd data={umrahTiers.map((tier) => tripSchema({ name: `${tier.name} Umrah package (${tier.stars}-star, ${tier.nights} nights)`, description: `${tier.distance}. Includes ${tier.includes.join(", ")}.`, image: "/images/umrah.jpg", path: `/umrah-packages/${tier.slug}`, pricePKR: tier.fromPKR }))} />
      {listed.length ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/umrah-packages"), items: listed })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }]} />
      {/* The Umrah search is the page's tool, under the hero text as on /flights (EasyTrip's Umrah configurator). #quote still lands on it. */}
      <PageHero {...banner}>
        <SearchCard id="quote">
          <UmrahSearchForm t={t.search} s={t.umrahSearch} locale={locale} />
        </SearchCard>
      </PageHero>

      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "umrah-tiers": (b) => <UmrahTierCards b={b} {...props} />,
          "umrah-hajj-heritage": (b) => <HajjHeritage b={b} {...props} />,
          "umrah-finder": (b) => <UmrahFinder b={b} {...props} />,
          // The Umrah search in the hero takes the quote; this block keeps its place in Admin but shows nothing here.
          "umrah-quote": () => null,
          "how-to-book": (b) => <HowToBookSteps {...props} id={b.id} title={b.title} eyebrow={null} tone={b.tone} />,
        }}
        after={[(tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />]}
      />
    </>
  );
}
