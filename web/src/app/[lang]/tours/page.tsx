import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { domesticTours, internationalTours } from "@/lib/packages";
import { Breadcrumbs, PageHero, Faq } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getPageGuide } from "@/lib/page-guides";
import { GuideHeading, PageGuideBlocks } from "@/components/PageGuide";
import type { GuideBlock } from "@/lib/page-guide-blocks";
import type { Locale } from "@/lib/i18n";

export async function generateMetadata() {
  return seoMeta("tours", { image: "/images/turkey.jpg" });
}

export default async function ToursPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }]} />
      <PageHero {...await getBanner("tours")} />
      <PageGuideBlocks
        guide={await getPageGuide("tours")}
        locale={locale}
        auto={{
          "tours-international": (b) => <TourList block={b} items={internationalTours()} locale={locale} />,
          "tours-pakistan": (b) => <TourList block={b} items={domesticTours()} locale={locale} />,
        }}
      />
      <Faq title={t.common.faq} faqs={await getFaqs("tours")} />
    </>
  );
}

function TourList({ block, items, locale }: { block: GuideBlock; items: ReturnType<typeof internationalTours>; locale: Locale }) {
  if (!items.length) return null;
  return (
    <>
      <GuideHeading block={block} />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>)}
      </ul>
    </>
  );
}
