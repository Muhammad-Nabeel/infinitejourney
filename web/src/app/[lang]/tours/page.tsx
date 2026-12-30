import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { Breadcrumbs, JsonLd, SearchHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { SearchCard } from "@/components/search/styles";
import { TourSearchForm } from "@/components/search/TourSearchForm";
import { DestinationGuides, TourCards, tourKind } from "@/components/hubs/HubSections";
import { domesticTours, internationalTours } from "@/lib/packages";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("tours", { image: "/images/banners/tours.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the tour search in the hero → the page's sections from
// Admin → Page Content (international and Pakistan tour cards, guide) → FAQ. The search's trip type and length only
// hide cards: every tour stays in the HTML.
export default async function ToursPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs, abroad, pakistan] = await Promise.all([getBanner("tours"), getPageGuide("tours"), getFaqs("tours"), internationalTours(), domesticTours()]);
  const shown = (source: string) => guide.blocks.some((b) => b.type === "auto" && b.source === source && !b.hidden);
  const listed = [...(shown("tours-international") ? abroad : []), ...(shown("tours-pakistan") ? pakistan : [])];
  // Every tour can be asked about, even when Admin hides its cards
  const choices = [...abroad, ...pakistan].map((p) => ({ name: p.name, kind: tourKind(p), nights: p.nights }));

  return (
    <>
      {listed.length ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/tours"), items: listed.map((p) => ({ name: p.name, path: href(locale, p.path) })) })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }]} />
      <SearchHero {...banner}>
        <SearchCard>
          <TourSearchForm t={t.search} s={t.tourSearch} locale={locale} tours={choices} filterCards={listed.length > 0} />
        </SearchCard>
      </SearchHero>
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "tours-international": (b) => <TourCards b={b} items={abroad} locale={locale} />,
          "tours-pakistan": (b) => <TourCards b={b} items={pakistan} locale={locale} />,
        }}
        after={<><DestinationGuides locale={locale} /><FaqSection title={t.common.faq} faqs={faqs} /></>}
      />
    </>
  );
}
