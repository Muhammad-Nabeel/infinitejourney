import Link from "next/link";
import { Mountain } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { collectionSchema, seoMeta } from "@/lib/seo";
import { domesticTours } from "@/lib/packages";
import { Breadcrumbs, JsonLd, PageHero } from "@/components/ui";
import { PhotoCard, Section, SnapGrid } from "@/components/ij";

/** /tours/pakistan: the parent page of every /tours/pakistan/{slug} tour, built from Admin → Tour Packages. */
export async function generateMetadata() {
  return seoMeta("toursPakistan");
}

export default async function PakistanTours() {
  const t = await getDictionary();
  const locale = await getLocale();
  const items = await domesticTours();
  const names = items.map((p) => p.name);
  const title = "Pakistan Tour Packages";
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  const sub = `Northern Pakistan trips with a day-by-day plan and hotels${list ? `: ${list}` : ""}.`;
  const related = [
    { label: "All tour packages", href: href(locale, "/tours") },
    { label: "Islamabad to Skardu flights", href: href(locale, "/flights/islamabad-to-skardu") },
  ];

  return (
    <>
      <JsonLd data={collectionSchema({ name: title, description: sub, path: href(locale, "/tours/pakistan"), items: items.map((p) => ({ name: p.name, path: href(locale, p.path) })) })} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.tours, path: "/tours" }, { name: "Pakistan tours", path: "/tours/pakistan" }]} />
      <PageHero title={title} sub={sub} />

      {items.length ? (
        <>
          <Section id="tours" title="Northern Pakistan tours">
            <SnapGrid cols={3} stack>
              {items.map((p) => (
                <PhotoCard key={p.key} ratio="landscape" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} text={p.summary} meta={p.durationLabel} placeholderIcon={Mountain} />
              ))}
            </SnapGrid>
          </Section>

          <Section id="best-time" tone="sand" title="Best time to go">
            <div className="card max-w-3xl overflow-x-auto">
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

      <Section id="related" title={t.common.related}>
        <ul className="flex flex-wrap gap-2">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
