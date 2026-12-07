import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { visas } from "@/data/visas";
import { Breadcrumbs, CardLink, PageHero, Faq } from "@/components/ui";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";

export async function generateMetadata() {
  return seoMeta("visa", { image: "/images/visa.jpg" });
}

const regions = [
  { key: "gulf", title: "Gulf and Saudi Arabia" },
  { key: "europe", title: "UK, Europe and Turkey" },
  { key: "asia", title: "Asia and Australia" },
  { key: "americas", title: "Canada" },
] as const;

export default async function VisaIndex() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.visa, path: "/visa" }]} />
      <PageHero {...await getBanner("visa")} />
      <section className="section container-page space-y-12">
        {regions.map((r) => {
          const list = visas.filter((v) => v.region === r.key);
          if (!list.length) return null;
          return (
            <div key={r.key}>
              <h2 className="h2 mb-5">{r.title}</h2>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {list.map((v) => (
                  <li key={v.slug}><CardLink href={href(locale, `/visa/${v.slug}`)} image={v.image} title={v.label} alt={v.country} text={v.summary.split(". ")[0] + "."} /></li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
      <Faq title={t.common.faq} faqs={await getFaqs("visa")} />
    </>
  );
}
