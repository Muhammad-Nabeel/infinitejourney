import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { DealsStrip } from "@/components/sections";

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
      <PageHero title="Deals & Group Departures" sub="Real group seats with dates, prices per person and seats left. Updated by our team as seats sell." />
      <DealsStrip t={t} locale={locale} showEmpty />
    </>
  );
}
