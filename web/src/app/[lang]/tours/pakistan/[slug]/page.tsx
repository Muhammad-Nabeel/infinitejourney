import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { fitDescription, pageMeta } from "@/lib/seo";
import { tourBySlug, tours } from "@/data/tours";
import { domesticTours, tourPackage } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";

export const dynamicParams = false;
export const generateStaticParams = () => tours.filter((t) => t.domestic).map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/tours/pakistan/[slug]">) {
  const tour = tourBySlug((await params).slug, true);
  if (!tour) return {};
  return pageMeta({ locale: await getLocale(), path: `/tours/pakistan/${tour.slug}`, title: `${tour.name} Tour Packages from Lahore & Islamabad`, description: fitDescription(tour.summary, [`Best time: ${tour.bestTime}.`, `Best time: ${tour.bestTime.replace(/\s*\(.*\)|;.*$/g, "")}.`], "Get a quote on WhatsApp.") });
}

export default async function DomesticTourPage({ params }: PageProps<"/[lang]/tours/pakistan/[slug]">) {
  const tour = tourBySlug((await params).slug, true);
  if (!tour) notFound();
  const p = tourPackage(tour);
  return <PackageDetail p={p} t={await getDictionary()} locale={await getLocale()} related={domesticTours().filter((x) => x.key !== p.key)} />;
}
