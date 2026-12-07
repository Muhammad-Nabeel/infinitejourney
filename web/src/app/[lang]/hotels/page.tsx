import { CircleCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { searchOptions } from "@/lib/search-props";
import { hotelCities } from "@/data/hotels";
import { SearchBox } from "@/components/client/SearchBox";
import { Breadcrumbs, PageHero, Photo, Faq } from "@/components/ui";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";

export async function generateMetadata() {
  return seoMeta("hotels", { image: "/images/dubai.jpg" });
}

export default async function HotelsPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.hotels, path: "/hotels" }]} />
      <PageHero {...await getBanner("hotels")}>
        <SearchBox t={t.search} locale={locale} {...searchOptions} tabs={["hotels"]} initialTab="hotels" />
      </PageHero>
      <section className="section container-page grid gap-8 md:grid-cols-2">
        {hotelCities.map((c) => (
          <article key={c.slug} id={c.slug} className="card scroll-mt-28 overflow-hidden">
            <Photo src={c.image} alt={`Hotels in ${c.name}`} className="aspect-[16/9] w-full" />
            <div className="p-6">
              <h2 className="text-xl font-bold">Hotels in {c.name}</h2>
              <p className="mt-1 text-slate-700">{c.summary}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {c.tips.map((tip) => <li key={tip} className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden /> {tip}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </section>
      <Faq title={t.common.faq} faqs={await getFaqs("hotels")} />
    </>
  );
}
