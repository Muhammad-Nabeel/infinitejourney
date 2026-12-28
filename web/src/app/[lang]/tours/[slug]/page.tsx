import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { internationalTours, tourBySlug, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";

/** Rebuilt once a day, so departure dates that have passed drop off the page. */
export const revalidate = 86400;

/** Tours come from Admin → Tour Packages. One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return (await internationalTours()).map((p) => ({ slug: p.path.split("/").at(-1)! }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tours/[slug]">) {
  const tour = await tourBySlug((await params).slug, false);
  if (!tour) return {};
  return pageMeta({ locale: await getLocale(), path: tour.p.path, ...tour.meta, image: tour.p.images[0] });
}

export default async function TourPage({ params }: PageProps<"/[lang]/tours/[slug]">) {
  const tour = await tourBySlug((await params).slug, false);
  if (!tour) notFound();
  const { p } = tour;
  const related = [...(await internationalTours()).filter((x) => x.key !== p.key && (p.badge ? x.badge === p.badge : true)), ...(await umrahPackages())];
  return <PackageDetail p={p} t={await getDictionary()} locale={await getLocale()} related={related} />;
}
