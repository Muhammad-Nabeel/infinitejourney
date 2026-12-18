import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { ConsultancyCountries, ConsultancyForm } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("consultancy", { image: "/images/europe.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): what we do beside the consultation form → country cards →
// guide (all from Admin → Page Content) → FAQ.
export default async function ConsultancyPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs] = await Promise.all([getBanner("consultancy"), getPageGuide("consultancy"), getFaqs("consultancy")]);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.consultancy, path: "/consultancy" }]} />
      <PageHero {...banner} />
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{
          "consultancy-form": (b) => <ConsultancyForm b={b} t={t} locale={locale} />,
          "consultancy-countries": (b) => <ConsultancyCountries b={b} locale={locale} />,
        }}
        after={[(tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />]}
      />
    </>
  );
}
