import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { tourBySlug, tours } from "@/data/tours";
import { TourDetail } from "@/components/TourDetail";

export const dynamicParams = false;
export const generateStaticParams = () => tours.filter((t) => t.domestic).map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/tours/pakistan/[slug]">) {
  const tour = tourBySlug((await params).slug, true);
  if (!tour) return {};
  return pageMeta({ locale: await getLocale(), path: `/tours/pakistan/${tour.slug}`, title: `${tour.name} Tour Packages from Lahore & Islamabad`, description: `${tour.summary} Best time: ${tour.bestTime}. Get a quote on WhatsApp.` });
}

export default async function DomesticTourPage({ params }: PageProps<"/[lang]/tours/pakistan/[slug]">) {
  const tour = tourBySlug((await params).slug, true);
  if (!tour) notFound();
  return <TourDetail tour={tour} t={await getDictionary()} locale={await getLocale()} />;
}
