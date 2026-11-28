import { CircleCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { visas } from "@/data/visas";
import { QuoteForm } from "@/components/client/QuoteForm";
import { Breadcrumbs, CardLink, PageHero } from "@/components/ui";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/consultancy",
    title: "Visa Consultancy in Lahore: UK, Canada, Schengen, Australia & Japan",
    description: "Visa consultancy from DHA Lahore: file review, document checklists and application support for UK, Canada, Schengen, Australia, Japan and Turkey visit visas.",
    image: "/images/europe.jpg",
  });
}

const focus = ["uk-visit-visa", "canada-visit-visa", "schengen-visa", "australia-visit-visa", "japan-visit-visa", "turkey-visit-visa"];

export default async function ConsultancyPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.consultancy, path: "/consultancy" }]} />
      <PageHero title="Visa Consultancy in Lahore" sub="For visas where the file decides the outcome. We review your situation, build your checklist and prepare a complete, consistent application." image="/images/europe.jpg" />
      <section className="container-page grid gap-10 py-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="h2 mb-4">What we do</h2>
          <ul className="space-y-2">
            {[
              "A first review of your case on WhatsApp or at our office",
              "A personal document checklist for your situation",
              "Cover letter, travel plan, and flight and hotel reservations that match",
              "Online form filling and appointment booking",
              "A final check of the whole file before you submit",
            ].map((x) => <li key={x} className="flex gap-2"><CircleCheck className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {x}</li>)}
          </ul>
          <p className="mt-6 text-slate-700">No one can guarantee a visa: the embassy decides. What we can do is make sure your application is complete, honest and well presented.</p>
        </div>
        <div className="lg:col-span-2">
          <QuoteForm
            kind="consultancy"
            title="Book a consultation"
            intro="Assalam o Alaikum, I would like visa consultancy."
            submitLabel={t.common.askWhatsapp}
            note={site.replyPromise}
            fields={[
              { name: "country", label: t.search.country, type: "select", options: ["UK", "Canada", "Schengen (Europe)", "Australia", "Japan", "Turkey", "Other"] },
              { name: "month", label: "Planned travel month", type: "month" },
              { name: "name", label: t.common.name, full: true },
            ]}
          />
        </div>
      </section>
      <section className="container-page pb-16">
        <h2 className="h2 mb-6">Countries</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visas.filter((v) => focus.includes(v.slug)).map((v) => (
            <li key={v.slug}><CardLink href={href(locale, `/visa/${v.slug}`)} image={v.image} title={v.label} alt={v.country} /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
