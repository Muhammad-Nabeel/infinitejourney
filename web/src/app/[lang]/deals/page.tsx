import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { DealsSection } from "@/components/hubs/HubSections";
import { getBanner } from "@/lib/page-banners";
import { getPageGuide } from "@/lib/page-guides";
import { PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("deals");
}

// Hub layout (docs/FRONTEND_REDESIGN_PLAN.md §4a): hero → deals (or, with none live, a WhatsApp ask and links to
// the packages) → guide, all from Admin → Page Content.
export default async function DealsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [banner, guide] = await Promise.all([getBanner("deals"), getPageGuide("deals")]);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.deals, path: "/deals" }]} />
      <PageHero {...banner} />
      <PageGuideBlocks guide={guide} locale={locale} auto={{ deals: (b) => <DealsSection b={b} t={t} locale={locale} /> }} />
    </>
  );
}
