import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { DealsStrip } from "@/components/sections";
import { getBanner } from "@/lib/page-banners";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/deals",
    title: "Travel Deals & Group Departures from Pakistan",
    description: "Group Umrah departures, seats left per date and seasonal flight offers from Lahore, Karachi and Islamabad.",
  });
}

export default async function DealsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.deals, path: "/deals" }]} />
      <PageHero {...await getBanner("deals")} />
      <DealsStrip t={t} locale={locale} showEmpty />
    </>
  );
}
