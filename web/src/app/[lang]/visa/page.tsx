import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { visas } from "@/data/visas";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { VisaFinder } from "@/components/client/VisaFinder";
import { VisaRegions } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("visa", { image: "/images/visa.jpg" });
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): country search in the hero → the page's sections from
// Admin → Page Content (country cards by region, guide) → FAQ.
export default async function VisaIndex() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs] = await Promise.all([getBanner("visa"), getPageGuide("visa"), getFaqs("visa")]);
  const listed = guide.blocks.some((b) => b.type === "auto" && b.source === "visa-countries" && !b.hidden);

  return (
    <>
      {listed ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/visa"), items: visas.map((v) => ({ name: v.label, path: href(locale, `/visa/${v.slug}`) })) })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.visa, path: "/visa" }]} />
      <PageHero {...banner}>
        <VisaFinder
          items={visas.map((v) => ({ label: v.label, keywords: `${v.label} ${v.country} ${v.titleName}`.toLowerCase(), href: href(locale, `/visa/${v.slug}`) }))}
          labels={{ find: t.hub.visaFind, placeholder: t.hub.visaPlaceholder, go: t.hub.visaGo, none: t.hub.visaNone }}
        />
      </PageHero>
      <PageGuideBlocks
        guide={guide}
        locale={locale}
        auto={{ "visa-countries": (b) => <VisaRegions b={b} locale={locale} /> }}
        after={[(tone) => <FaqSection title={t.common.faq} faqs={faqs} tone={tone} />]}
      />
    </>
  );
}
