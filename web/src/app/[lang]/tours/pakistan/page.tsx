import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { getFlights } from "@/lib/flights-data";
import { domesticTours } from "@/lib/packages";
import { enquiryPath } from "@/lib/enquiry";
import { pakistanTours as page } from "@/data/pakistan-tours";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { Band, FaqSection, Section, SnapGrid, TripCard } from "@/components/ij";
import { DetailSection } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";

/** /tours/pakistan: the parent page of every /tours/pakistan/{slug} tour, built from Admin → Tour Packages. */
export async function generateMetadata() {
  return seoMeta("toursPakistan");
}

const same = (x: string) => x;

export default async function PakistanTours() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [items, flights] = await Promise.all([domesticTours(), getFlights()]);
  const related = [
    { label: "Islamabad to Skardu flights", href: "/flights/islamabad-to-skardu" },
    { label: "Islamabad to Gilgit flights", href: "/flights/islamabad-to-gilgit" },
    { label: "International tour packages", href: "/tours" },
    { label: "Domestic and international air tickets", href: "/flights" },
  ];

  return (
    <>
      <JsonLd data={collectionSchema({ name: page.h1, description: page.sub, path: href(locale, "/tours/pakistan"), items: items.map((p) => ({ name: p.name, path: href(locale, p.path) })) })} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, { name: "Pakistan tours", path: "/tours/pakistan" }]} />
      <PageHero title={page.h1} sub={page.sub} image="/images/banners/northern-pakistan.jpg" alt="Snow peaks and apricot blossom over a northern Pakistan valley">
        <Link rel="nofollow" href={href(locale, enquiryPath("tours", "/tours/pakistan", { Tour: "Northern Pakistan" }))} className="btn-primary">Get a tour quote</Link>
      </PageHero>

      {items.length ? (
        <>
          <Section id="tours" title="Northern Pakistan tours with day plans">
            <SnapGrid cols="even" stack>
              {items.map((p) => (
                <TripCard key={p.key} href={href(locale, p.path)} title={`${p.name} tour`} image={p.images[0] ?? ""} alt={p.name} text={p.summary} meta={p.durationLabel} />
              ))}
            </SnapGrid>
          </Section>

          <Section id="best-time" title="Best time to visit Hunza, Skardu, Swat and Naran">
            <div className="card overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th scope="col" className="px-5 py-3 text-start font-semibold">Tour</th>
                    <th scope="col" className="px-5 py-3 text-start font-semibold">Length</th>
                    <th scope="col" className="px-5 py-3 text-start font-semibold">Best time</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.key} className="border-b border-slate-100 last:border-0">
                      <th scope="row" className="px-5 py-3 text-start font-semibold">{p.name}</th>
                      <td className="px-5 py-3">{p.durationLabel}</td>
                      <td className="px-5 py-3">{p.bestTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </>
      ) : null}

      <Band>
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
          {page.sections.map((s) => (
            <DetailSection key={s.id} id={s.id} title={s.title}>
              <GuideText text={s.text} fill={same} />
            </DetailSection>
          ))}
        </div>
      </Band>

      <FaqSection title="Northern areas tours: questions" faqs={page.faqs} />
      <Section id="related" title={t.common.related}>
        <ul className="flex flex-wrap gap-2">
          {related.filter((l) => flights.isLive(l.href)).map((l) => (
            <li key={l.href}>
              <Link href={href(locale, l.href)} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
