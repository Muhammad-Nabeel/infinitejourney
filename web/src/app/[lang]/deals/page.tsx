import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { DealsStrip } from "@/components/sections";
import { getBanner } from "@/lib/page-banners";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("deals");
}

export default async function DealsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.deals, path: "/deals" }]} />
      <PageHero {...await getBanner("deals")} />
      <PageGuideBlocks guide={await getPageGuide("deals")} locale={locale} auto={{ deals: (b) => <DealsStrip t={t} locale={locale} showEmpty title={b.title} sub={b.text} /> }} />
    </>
  );
}
