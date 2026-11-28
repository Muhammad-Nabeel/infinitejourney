import { getDictionary, getLocale } from "@/lib/dictionaries";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { tours, tourHref } from "@/data/tours";
import { Breadcrumbs, CardLink, PageHero } from "@/components/ui";
import { Price } from "@/components/client/switchers";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/tours",
    title: "Tour Packages from Pakistan: Turkey, Dubai, Baku, Hunza & Skardu",
    description: "International and northern Pakistan tours from Lahore: Turkey, Dubai, Baku, Malaysia, Thailand, Uzbekistan, Hunza, Skardu, Swat and more.",
    image: "/images/turkey.jpg",
  });
}

function TourGrid({ domestic, t, locale }: { domestic: boolean; t: Dictionary; locale: Locale }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {tours.filter((x) => x.domestic === domestic).map((x) => (
        <li key={x.slug}>
          <CardLink href={href(locale, tourHref(x))} image={x.image} title={x.name} text={x.summary} meta={<span className="text-sm font-semibold">{x.fromPKR ? <>{t.common.from} <Price pkr={x.fromPKR} /></> : <span className="text-slate-500">{x.suggestedDays}</span>}</span>} />
        </li>
      ))}
    </ul>
  );
}

export default async function ToursPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }]} />
      <PageHero title="Tour Packages from Pakistan" sub="International holidays and northern Pakistan trips, planned around your dates and budget." image="/images/turkey.jpg" />
      <section className="section container-page space-y-14">
        <div><h2 className="h2 mb-6">International tours</h2><TourGrid domestic={false} t={t} locale={locale} /></div>
        <div id="pakistan" className="scroll-mt-28"><h2 className="h2 mb-6">Northern Pakistan</h2><TourGrid domestic={true} t={t} locale={locale} /></div>
      </section>
    </>
  );
}
