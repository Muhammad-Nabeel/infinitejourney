import Image from "next/image";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { getBanner } from "@/lib/page-banners";
import { isRemoteImage } from "@/lib/image-ref";
import { canOptimizeUpload } from "@/lib/storage/upload-hosts";
import { getFaqs } from "@/lib/service-faqs";
import { FlightSearchForm } from "@/components/search/FlightSearchForm";
import { SearchCard } from "@/components/search/styles";
import { FaqSection } from "@/components/ij";
import { AirlineWall, Destinations, HowToBookSteps, LatestGuides, PromoBanner, ReviewsBand, RoutePasses, UmrahLadder, WhyBook } from "@/components/home/HomeSections";

export async function generateMetadata() {
  return seoMeta("home");
}

// Order (docs/FRONTEND_REDESIGN_PLAN.md §3, EasyTrip's homepage): hero + tabbed search → why book → reviews →
// destinations → promo (only with a live deal) → Umrah & Hajj → airlines → travel guides, then IJ's own SEO sections:
// popular routes → how to book → FAQ. Bands alternate night / white / sand.
export default async function Home() {
  const t = await getDictionary();
  const locale = await getLocale();
  const banner = await getBanner("home");
  // Admin edits the English hero text; the Urdu homepage keeps its translation.
  const heroTitle = locale === "en" ? banner.title : t.hero.h1;
  const heroSub = locale === "en" ? banner.sub : t.hero.sub;
  const props = { t, locale };

  return (
    <>
      {/* Night-sky hero: one photo, no loader or video (LCP under 2.5 s on 4G); the photo is the page's only high-priority image.
          It is preloaded (Next 16's `preload`, which replaces `priority`), and an Admin upload is resized for the screen too:
          served full size, it was the LCP on phones (4.2 s). */}
      <section className="relative isolate z-10 overflow-x-clip bg-night text-white">
        {banner.image ? <Image src={banner.image} alt={banner.alt} unoptimized={isRemoteImage(banner.image) && !canOptimizeUpload(banner.image)} fill preload fetchPriority="high" sizes="100vw" className="-z-10 object-cover opacity-40" /> : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night/75 via-night/55 to-night" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(ellipse_at_bottom,rgb(0_198_255/0.22),transparent_65%)]" aria-hidden />
        <div className="container-page pt-10 pb-12 sm:pt-20 sm:pb-20">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">{heroTitle}</h1>
          {heroSub ? <p className="mt-4 max-w-2xl text-lg text-white/85">{heroSub}</p> : null}
          <div className="mt-8">
            <SearchCard>
              <FlightSearchForm t={t.search} locale={locale} />
            </SearchCard>
          </div>
        </div>
        <span className="horizon-glow" aria-hidden />
      </section>

      {/* Numbered eyebrows (01 · Why us …) count only the sections that render. */}
      <div className="eyebrow-count">
        <WhyBook {...props} />
        <ReviewsBand {...props} />
        <Destinations {...props} />
        <PromoBanner {...props} />
        <UmrahLadder {...props} />
        <AirlineWall {...props} />
        <LatestGuides {...props} />
        <RoutePasses {...props} />
        <HowToBookSteps {...props} />
        <FaqSection title={t.common.faq} eyebrow={t.home.eyebrow.faq} faqs={await getFaqs("flights")} />
      </div>
    </>
  );
}
