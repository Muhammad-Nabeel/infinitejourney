import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { FlightSearchForm } from "@/components/search/FlightSearchForm";
import { SearchCard } from "@/components/search/styles";
import { SearchHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { AirlineWall, Destinations, HomeTools, HowToBookSteps, LatestGuides, PopularRoutes, PromoBanner, ReviewsBand, Services, ThingsToDo, UmrahLadder, WhyBook } from "@/components/home/HomeSections";

export async function generateMetadata() {
  return seoMeta("home");
}

// Order (docs/FRONTEND_REDESIGN_PLAN.md §3): EasyTrip's homepage (search → why book → reviews → destinations → promo →
// Umrah → things to do → airlines → travel guides) plus IJ's own sections: services under the hero, then popular routes →
// free tools → how to book → FAQ after the guides. All on white: photo cards, 3D icons and the Umrah banner carry the colour.
export default async function Home() {
  const t = await getDictionary();
  const locale = await getLocale();
  const banner = await getBanner("home");
  // Admin edits the English hero text; the Urdu homepage keeps its translation.
  const heroTitle = locale === "en" ? banner.title : t.hero.h1;
  const heroSub = locale === "en" ? banner.sub : t.hero.sub;
  const props = { t, locale };

  return (
    <>
      {/* One photo, no loader or video (LCP under 2.5 s on 4G). An Admin upload is resized for the screen too. */}
      <SearchHero title={heroTitle} sub={heroSub} image={banner.image} alt={banner.alt}>
        <SearchCard>
          <FlightSearchForm t={t.search} locale={locale} />
        </SearchCard>
      </SearchHero>

      <Services {...props} />
      <WhyBook {...props} />
      <ReviewsBand {...props} />
      <Destinations {...props} />
      <PromoBanner {...props} />
      <UmrahLadder {...props} />
      <ThingsToDo {...props} />
      <AirlineWall {...props} />
      <LatestGuides {...props} />
      <PopularRoutes {...props} />
      <HomeTools {...props} />
      <HowToBookSteps {...props} />
      <FaqSection title={t.common.faq} faqs={await getFaqs("home")} tone="white" />
    </>
  );
}
