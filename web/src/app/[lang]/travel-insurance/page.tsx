import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { InsuranceSearchForm } from "@/components/search/InsuranceSearchForm";
import { SearchCard } from "@/components/search/styles";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";
import { getActiveCountries, getActivePlans, orNone } from "@/lib/insurance-data";
import { formCountries, formDurations } from "@/lib/insurance-form";
import { InsuranceCountryList, InsuranceDestinations, InsurancePlanCards, InsurancePriceTable, InsuranceSchengen } from "@/components/insurance/InsuranceSections";

export async function generateMetadata() {
  // The share image is the banner photo from Admin → Page Content, so the two never differ.
  const { image } = await getBanner("insurance");
  return seoMeta("insurance", { image: image || undefined });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the insurance search in the hero → the page's sections from
// Admin → Page Content → FAQ. Built as EasyTrip's /travel-insurance (docs/TODO.md, "Travel insurance"): plans and
// prices come from Admin → Insurance Plans and the countries from Admin → Insurance Countries, as automatic sections.
// If the database can't be read, those sections are hidden and the rest of the page still shows.
export default async function TravelInsurancePage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs, plans, countries] = await Promise.all([
    getBanner("insurance"),
    getPageGuide("insurance"),
    getFaqs("insurance"),
    orNone(getActivePlans()),
    orNone(getActiveCountries()),
  ]);

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.insurance, path: "/travel-insurance" }]} />
      <PageHero {...banner}>
        <SearchCard>
          <InsuranceSearchForm t={t.search} s={t.insuranceSearch} locale={locale} countries={formCountries(countries)} durations={formDurations(plans)} />
        </SearchCard>
      </PageHero>
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "insurance-plans": (b) => <InsurancePlanCards b={b} plans={plans} />,
          "insurance-prices": (b) => <InsurancePriceTable b={b} plans={plans} />,
          "insurance-schengen": (b) => <InsuranceSchengen b={b} countries={countries} locale={locale} />,
          "insurance-destinations": (b) => <InsuranceDestinations b={b} countries={countries} plans={plans} locale={locale} />,
          "insurance-countries": (b) => <InsuranceCountryList b={b} countries={countries} locale={locale} />,
        }}
        after={[(tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />]}
      />
    </>
  );
}
