import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { domesticTours } from "@/lib/packages";
import { Breadcrumbs, PageHero, RelatedLinks } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";

/** /tours/pakistan: the parent page of every /tours/pakistan/{slug} tour, built from the tour data. */
export async function generateMetadata() {
  return seoMeta("toursPakistan");
}

export default async function PakistanTours() {
  const t = await getDictionary();
  const locale = await getLocale();
  const items = domesticTours();
  const names = items.map((p) => p.name);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, { name: "Pakistan tours", path: "/tours/pakistan" }]} />
      <PageHero
        title="Pakistan Tour Packages"
        sub={`Northern Pakistan trips with a day-by-day plan and hotels: ${names.slice(0, -1).join(", ")} and ${names.at(-1)}.`}
      />
      <section className="container-page py-12">
        <h2 className="h2 mb-5">Northern Pakistan tours</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>)}
        </ul>
      </section>
      <section className="container-page pb-12">
        <h2 className="h2 mb-5">Best time to go</h2>
        <div className="overflow-x-auto">
          <table className="w-full max-w-3xl text-left text-sm">
            <thead><tr className="border-b border-slate-200"><th className="py-2 pr-4">Tour</th><th className="py-2 pr-4">Length</th><th className="py-2">Best time</th></tr></thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.key} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-semibold">{p.name}</td>
                  <td className="py-2 pr-4">{p.durationLabel}</td>
                  <td className="py-2">{p.bestTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <RelatedLinks title={t.common.related} links={[{ label: "All tour packages", href: href(locale, "/tours") }, { label: "Islamabad to Skardu flights", href: href(locale, "/flights/islamabad-to-skardu") }]} />
    </>
  );
}
