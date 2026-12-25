import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { umrahVisaSlug } from "@/lib/visas";
import { getVisas } from "@/lib/visas-data";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { FaqSection } from "@/components/ij";
import { SearchCard } from "@/components/search/styles";
import { VisaSearchForm } from "@/components/search/VisaSearchForm";
import { VisaRegions } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("visa", { image: "/images/visa.jpg" });
}

// The visas offered as one-click choices in the search, with the short name shown on the pill
const popular: [slug: string, name: string][] = [
  ["dubai-visit-visa", "Dubai"],
  ["saudi-visit-visa", "Saudi Arabia"],
  ["uk-visit-visa", "UK"],
  ["schengen-visa", "Schengen"],
  ["turkey-visit-visa", "Turkey"],
];

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): the visa search in the hero → the page's sections from
// Admin → Page Content (country cards by region, guide) → FAQ.
export default async function VisaIndex() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide, faqs, visas] = await Promise.all([getBanner("visa"), getPageGuide("visa"), getFaqs("visa"), getVisas()]);
  const listed = guide.blocks.some((b) => b.type === "auto" && b.source === "visa-countries" && !b.hidden);
  const path = (slug: string) => href(locale, `/visa/${slug}`);
  // The Umrah visa comes first in the search: it is asked for by name, not by country.
  const umrahChoice = visas.some((v) => v.slug === umrahVisaSlug) ? [{ value: path(umrahVisaSlug), label: t.visaSearch.umrahVisa, hint: t.visaSearch.umrahVisaHint }] : [];
  const choices = [...umrahChoice, ...visas.filter((v) => v.slug !== umrahVisaSlug).map((v) => ({ value: path(v.slug), label: v.label, hint: v.country }))];
  const popularChoices = [...umrahChoice, ...popular.filter(([slug]) => visas.some((v) => v.slug === slug)).map(([slug, name]) => ({ value: path(slug), label: name }))];

  return (
    <>
      {listed ? <JsonLd data={collectionSchema({ name: banner.title, description: banner.sub, path: href(locale, "/visa"), items: visas.map((v) => ({ name: v.label, path: href(locale, `/visa/${v.slug}`) })) })} /> : null}
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.visa, path: "/visa" }]} />
      <PageHero {...banner}>
        <SearchCard>
          <VisaSearchForm s={t.visaSearch} visas={choices} popular={popularChoices} />
        </SearchCard>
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
