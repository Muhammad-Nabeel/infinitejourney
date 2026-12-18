import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { TourFilter } from "@/components/client/TourFilter";
import { TourCards, tourFilterGroups, tourLists } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("tours", { image: "/images/turkey.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): filter chips in the hero → the page's sections from
// Admin → Page Content (international and Pakistan tour cards, guide) → FAQ. The chips only hide cards: every
// tour stays in the HTML.
export default async function ToursPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs] = await Promise.all([getBanner("tours"), getPageGuide("tours"), getFaqs("tours")]);
  const shown = (source: string) => guide.blocks.some((b) => b.type === "auto" && b.source === source && !b.hidden);
  const listed = [...(shown("tours-international") ? tourLists.international() : []), ...(shown("tours-pakistan") ? tourLists.pakistan() : [])];

  return (
    <>
      {listed.length ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/tours"), items: listed.map((p) => ({ name: p.name, path: href(locale, p.path) })) })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }]} />
      <PageHero {...banner}>
        {listed.length ? <TourFilter groups={tourFilterGroups(t)} labels={{ legend: t.hub.filterTours, all: t.hub.all, showing: t.hub.showing, none: t.hub.noTours }} /> : null}
      </PageHero>
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "tours-international": (b) => <TourCards b={b} items={tourLists.international()} locale={locale} />,
          "tours-pakistan": (b) => <TourCards b={b} items={tourLists.pakistan()} locale={locale} />,
        }}
        after={[(tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />]}
      />
    </>
  );
}
