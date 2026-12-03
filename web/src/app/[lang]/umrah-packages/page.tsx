import Link from "next/link";
import { Bus, TrainFront } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta, productSchema, seasonYear } from "@/lib/seo";
import { umrahFaqs, umrahPages, umrahTiers } from "@/data/umrah";
import { UmrahQuote } from "@/components/UmrahQuote";
import { Breadcrumbs, Faq, JsonLd, PageHero } from "@/components/ui";
import { HowToBook, UmrahTiers } from "@/components/sections";
import { PackageCard } from "@/components/PackageCard";
import { hajjView, internationalTours } from "@/lib/packages";

export async function generateMetadata() {
  return pageMeta({
    locale: await getLocale(),
    path: "/umrah-packages",
    title: `Umrah Packages ${seasonYear()} from Pakistan: 7–28 Nights`,
    description: "Umrah packages from Lahore, Karachi and Islamabad with 3, 4 and 5-star hotels near the Haram. Visa, flights, hotels and transport. Quote on WhatsApp.",
    image: "/images/umrah.jpg",
  });
}

export default async function UmrahPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const groups = [
    { title: "By length", items: umrahPages.filter((p) => p.kind === "nights") },
    { title: "By month", items: umrahPages.filter((p) => p.kind === "month") },
    { title: "By departure city", items: umrahPages.filter((p) => p.kind === "city") },
  ];

  return (
    <>
      <JsonLd data={umrahTiers.map((tier) => productSchema({ name: `${tier.name} Umrah package (${tier.stars}-star, ${tier.nights} nights)`, description: `${tier.distance}. Includes ${tier.includes.join(", ")}.`, image: "/images/umrah.jpg", path: `/umrah-packages/${tier.slug}`, pricePKR: tier.fromPKR }))} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }]} />
      <PageHero title="Umrah Packages from Pakistan" sub="Visa, flights, hotels near the Haram and transport, planned by a named adviser in DHA Lahore. Every price is per person and states the room sharing." image="/images/umrah.jpg">
        <a href="#quote" className="btn-primary">{t.common.getQuote}</a>
      </PageHero>

      <UmrahTiers t={t} locale={locale} />

      <section className="section container-page">
        <h2 className="h2 mb-6">Hajj and Islamic heritage tours</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[hajjView(), ...internationalTours().filter((p) => p.badge === "Islamic heritage")].map((p) => (
            <li key={p.key} data-reveal><PackageCard p={p} locale={locale} /></li>
          ))}
        </ul>
      </section>

      <section className="section container-page pt-0">
        <h2 className="h2 mb-6">Find your Umrah package</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {groups.map((g) => (
            <div key={g.title}>
              <h3 className="mb-3 font-semibold text-slate-600">{g.title}</h3>
              <ul className="space-y-2">
                {g.items.map((p) => (
                  <li key={p.slug}><Link href={href(locale, `/umrah-packages/${p.slug}`)} className="card block p-4 font-medium hover:border-brand hover:text-brand-dark">{p.title}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="quote" className="scroll-mt-28 bg-sand py-14">
        <div className="container-page max-w-3xl"><UmrahQuote t={t} /></div>
      </section>

      <section id="transport" className="section scroll-mt-28 container-page">
        <h2 className="h2 mb-6">Transport in Saudi Arabia</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <Bus className="size-8 text-brand" aria-hidden />
            <h3 className="mt-3 text-lg font-semibold">Road transport (included)</h3>
            <p className="mt-1 text-slate-700">Our packages include airport transfers and the Makkah–Madinah journey by road. Private car or family van upgrades are available.</p>
          </div>
          <div className="card p-6">
            <TrainFront className="size-8 text-brand" aria-hidden />
            <h3 className="mt-3 text-lg font-semibold">Haramain high-speed train (optional)</h3>
            <p className="mt-1 text-slate-700">The train links Makkah, Jeddah airport and Madinah. We can book seats for your group at extra cost.</p>
          </div>
        </div>
      </section>

      <HowToBook t={t} />
      <Faq title={t.common.faq} faqs={umrahFaqs} />
    </>
  );
}
