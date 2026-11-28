import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { domesticTours, internationalTours } from "@/lib/packages";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { PackageCard } from "@/components/PackageCard";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/tours",
    title: "Tour Packages from Pakistan: Turkey, Dubai, UK, Hunza & More",
    description: "Tour packages from Pakistan with day-by-day plans: Turkey, Uzbekistan, Dubai, Thailand, Malaysia, Singapore, UK, Canada, Australia and northern Pakistan.",
    image: "/images/turkey.jpg",
  });
}

export default async function ToursPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const groups = [
    { id: "international", title: "International tours", items: internationalTours() },
    { id: "pakistan", title: "Northern Pakistan", items: domesticTours() },
  ];
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }]} />
      <PageHero title="Tour Packages from Pakistan" sub="Every tour has a day-by-day plan, hotels and a clear list of what's included. Open a trip to see the details and ask on WhatsApp." image="/images/turkey.jpg" />
      <section className="section container-page space-y-14">
        {groups.map((g) => (
          <div key={g.id} id={g.id} className="scroll-mt-28">
            <h2 className="h2 mb-6">{g.title}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>)}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
