import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { fitDescription, pageMeta } from "@/lib/seo";
import { tourBySlug, tours } from "@/data/tours";
import { internationalTours, tourPackage, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";

export const dynamicParams = false;
export const generateStaticParams = () => tours.filter((t) => !t.domestic).map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/tours/[slug]">) {
  const tour = tourBySlug((await params).slug, false);
  if (!tour) return {};
  const p = tourPackage(tour);
  return pageMeta({ locale: await getLocale(), path: p.path, title: p.h1, description: fitDescription(tour.summary, ["Day-by-day plan, hotels and what's included.", "Day-by-day plan and hotels."], "Ask for the price online."), image: p.images[0] });
}

export default async function TourPage({ params }: PageProps<"/[lang]/tours/[slug]">) {
  const tour = tourBySlug((await params).slug, false);
  if (!tour) notFound();
  const p = tourPackage(tour);
  const related = [...internationalTours().filter((x) => x.key !== p.key && (tour.islamic ? x.badge === p.badge : true)), ...(await umrahPackages())];
  return <PackageDetail p={p} t={await getDictionary()} locale={await getLocale()} related={related} />;
}
