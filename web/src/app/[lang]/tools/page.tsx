import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui";
import { ToolsGrid } from "@/components/sections";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/tools",
    title: "Free Travel Tools: PNR Converter, Umrah Calculator & Visa Checker",
    description: "Free tools for travellers from Pakistan: PNR converter, Umrah cost calculator, visa checker and airline baggage rules.",
  });
}

export default async function ToolsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tools, path: "/tools" }]} />
      <div className="container-page pt-8"><h1 className="text-3xl font-bold sm:text-4xl">{t.home.toolsTitle}</h1></div>
      <ToolsGrid t={t} locale={locale} />
    </>
  );
}
