import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { HotelSearchForm } from "@/components/search/HotelSearchForm";
import { SearchCard } from "@/components/search/styles";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { LatestGuides } from "@/components/home/HomeSections";
import { DestinationsRow } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("hotels", { image: "/images/dubai.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the hotel search in the hero → the page's sections from
// Admin → Page Content → destinations → travel guides → FAQ.
export default async function HotelsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs] = await Promise.all([getBanner("hotels"), getPageGuide("hotels"), getFaqs("hotels")]);
  const props = { t, locale };
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.hotels, path: "/hotels" }]} />
      <PageHero {...banner}>
        <SearchCard>
          <HotelSearchForm t={t.search} s={t.hotelSearch} locale={locale} />
        </SearchCard>
      </PageHero>
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{}}
        after={[
          (tone) => <DestinationsRow {...props} tone={tone} />,
          (tone) => <LatestGuides {...props} eyebrow={null} tone={tone} />,
          (tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />,
        ]}
      />
    </>
  );
}
