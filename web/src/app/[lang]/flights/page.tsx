import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { routePath } from "@/lib/flights";
import { getFlights } from "@/lib/flights-data";
import { FlightSearchForm } from "@/components/search/FlightSearchForm";
import { SearchCard } from "@/components/search/styles";
import { Breadcrumbs, JsonLd, SearchHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { AirlineWall, LatestGuides } from "@/components/home/HomeSections";
import { CityChips, DestinationsRow, InsuranceBand, RouteGroups } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("flights");
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the flight search in the hero → the page's sections from
// Admin → Page Content (routes as boarding passes, departure cities, insurance, airlines, guide) → destinations →
// travel guides → FAQ.
export default async function FlightsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs, flights] = await Promise.all([getBanner("flights"), getPageGuide("flights"), getFaqs("flights"), getFlights()]);
  const props = { t, locale };
  const listed = guide.blocks.some((b) => b.type === "auto" && b.source === "flight-routes" && !b.hidden);

  return (
    <>
      {listed ? (
        <JsonLd
          data={collectionSchema({
            name: banner.title,
            description: banner.sub,
            path: href(locale, "/flights"),
            items: flights.routes.map((r) => {
              const v = flights.view(r);
              return { name: `${v.from.name} to ${v.to.name} flights`, path: href(locale, routePath(r)) };
            }),
          })}
        />
      ) : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.flights, path: "/flights" }]} />
      <SearchHero {...banner}>
        <SearchCard>
          <FlightSearchForm t={t.search} locale={locale} />
        </SearchCard>
      </SearchHero>

      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "flight-routes": (b) => <RouteGroups b={b} locale={locale} />,
          "flight-hubs": (b) => <CityChips b={b} locale={locale} />,
          "insurance-quote": (b) => <InsuranceBand b={b} {...props} />,
          "airline-logos": (b) => <AirlineWall {...props} all id={b.id} title={b.title} sub="" tone={b.tone} />,
        }}
        after={
          <>
            <DestinationsRow {...props} />
            <LatestGuides {...props} />
            <FaqSection title={t.common.faq} faqs={faqs} />
          </>
        }
      />
    </>
  );
}
