import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { HomeTools } from "@/components/home/HomeSections";

export async function generateMetadata() {
  return seoMeta("tools");
}

export default async function ToolsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tools, path: "/tools" }]} />
      <PageHero title={t.home.toolsTitle} image="/images/plane-sunrise.jpg" />
      <HomeTools t={t} locale={locale} hub />
    </>
  );
}
