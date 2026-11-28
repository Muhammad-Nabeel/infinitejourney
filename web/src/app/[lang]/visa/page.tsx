import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { visas } from "@/data/visas";
import { Breadcrumbs, CardLink, PageHero } from "@/components/ui";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/visa",
    title: "Visit Visa Services from Pakistan: Dubai, Saudi, UK, Schengen & More",
    description: "Visit visa help for Pakistani passport holders: Dubai, Saudi Arabia, UK, Schengen, Turkey, Malaysia, Thailand and more. Documents, steps and fees from Infinite Journey, Lahore.",
    image: "/images/visa.jpg",
  });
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
      <PageHero title="Visit Visa Services from Pakistan" sub="Pick a country to see the documents, the steps and how we help. We confirm the current fee and processing time on WhatsApp." image="/images/visa.jpg" />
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
    </>
  );
}
