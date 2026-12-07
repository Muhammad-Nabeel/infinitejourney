import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { searchOptions } from "@/lib/search-props";
import { SearchBox } from "@/components/client/SearchBox";
import { Breadcrumbs, PageHero, Faq } from "@/components/ui";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("hotels", { image: "/images/dubai.jpg" });
}

export default async function HotelsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.hotels, path: "/hotels" }]} />
      <PageHero {...await getBanner("hotels")}>
        <SearchBox t={t.search} locale={locale} {...searchOptions} tabs={["hotels"]} initialTab="hotels" />
      </PageHero>
      <PageGuideBlocks guide={await getPageGuide("hotels")} locale={locale} auto={{}} />
      <Faq title={t.common.faq} faqs={await getFaqs("hotels")} />
    </>
  );
}
