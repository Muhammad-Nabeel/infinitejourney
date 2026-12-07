import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { visas } from "@/data/visas";
import { QuoteForm } from "@/components/client/QuoteForm";
import { Breadcrumbs, CardLink, PageHero, Faq } from "@/components/ui";
import { getBanner } from "@/lib/page-banners";
import { getFaqs } from "@/lib/service-faqs";
import { getReplyPromise } from "@/lib/site-pages";
import { getPageGuide } from "@/lib/page-guides";
import { GuideHeading, GuideText, PageGuideBlocks } from "@/components/PageGuide";

export async function generateMetadata() {
  return seoMeta("consultancy", { image: "/images/europe.jpg" });
}

const focus = ["uk-visit-visa", "canada-visit-visa", "schengen-visa", "australia-visit-visa", "japan-visit-visa", "turkey-visit-visa"];

export default async function ConsultancyPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.consultancy, path: "/consultancy" }]} />
      <PageHero {...await getBanner("consultancy")} />
      <PageGuideBlocks
        guide={await getPageGuide("consultancy")}
        locale={locale}
        auto={{
          "consultancy-form": async (b) => (
            <section className="container-page grid gap-10 py-12 lg:grid-cols-5">
              <div className="lg:col-span-3">
                {b.title ? <h2 className="h2 mb-4">{b.title}</h2> : null}
                <GuideText text={b.text} fill={(x) => x} checks />
              </div>
              <div className="lg:col-span-2">
                <QuoteForm
                  kind="consultancy"
                  title="Book a consultation"
                  intro="Assalam o Alaikum, I would like visa consultancy."
                  submitLabel={t.common.askWhatsapp}
                  note={await getReplyPromise()}
                  fields={[
                    { name: "country", label: t.search.country, type: "select", options: ["UK", "Canada", "Schengen (Europe)", "Australia", "Japan", "Turkey", "Other"] },
                    { name: "month", label: "Planned travel month", type: "month" },
                    { name: "name", label: t.common.name, full: true },
                  ]}
                />
              </div>
            </section>
          ),
          "consultancy-countries": (b) => (
            <>
              <GuideHeading block={b} />
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visas.filter((v) => focus.includes(v.slug)).map((v) => (
                  <li key={v.slug}><CardLink href={href(locale, `/visa/${v.slug}`)} image={v.image} title={v.label} alt={v.country} /></li>
                ))}
              </ul>
            </>
          ),
        }}
      />
      <Faq title={t.common.faq} faqs={await getFaqs("consultancy")} />
    </>
  );
}
