import Image from "next/image";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { searchOptions } from "@/lib/search-props";
import { homeFaqs } from "@/data/faqs";
import { getContact } from "@/lib/contact";
import { getBanner } from "@/lib/page-banners";
import { isRemoteImage } from "@/lib/image-ref";
import { SearchBox } from "@/components/client/SearchBox";
import { Reviews } from "@/components/Reviews";
import { Faq } from "@/components/ui";
import { HowToBook, PopularRoutes, ToursGrid, TrustStrip, UmrahTiers } from "@/components/sections";

export async function generateMetadata() {
  const locale = await getLocale();
  const { phoneDisplay } = await getContact();
  return pageMeta({
    locale,
    path: "/",
    absolute: true,
    title: "Umrah Packages, Air Tickets & Visas | Infinite Journey",
    description: `Infinite Journey, DHA Lahore: Umrah packages, domestic and international air tickets, visit visas, hotels and tours. Get a quote on WhatsApp or call ${phoneDisplay}.`,
  });
}

// Order (brief): hero + tabbed search → trust strip → Umrah tiers → tours → popular routes
// → Google reviews → how to book → FAQ → footer.
export default async function Home() {
  const t = await getDictionary();
  const locale = await getLocale();
  const banner = await getBanner("home");
  // Admin edits the English hero text; the Urdu homepage keeps its translation.
  const heroTitle = locale === "en" ? banner.title : t.hero.h1;
  const heroSub = locale === "en" ? banner.sub : t.hero.sub;

  return (
    <>
      {/* One photo, no loader or background video (plan: under 2.5s on 4G) */}
      <section className="relative isolate z-10 overflow-x-clip bg-navy-900 text-white">
        {banner.image ? <Image src={banner.image} alt={banner.alt} unoptimized={isRemoteImage(banner.image)} fill priority sizes="100vw" className="-z-10 object-cover opacity-40" /> : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/70 via-navy-900/60 to-navy-900" />
        <div className="container-page pt-10 pb-10 sm:pt-20 sm:pb-16">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">{heroTitle}</h1>
          {heroSub ? <p className="mt-4 max-w-2xl text-lg text-white/85">{heroSub}</p> : null}
          <div className="mt-8">
            <SearchBox t={t.search} locale={locale} {...searchOptions} tabs={["flights", "umrah", "visa", "hotels"]} />
          </div>
        </div>
      </section>

      <TrustStrip t={t} />
      <UmrahTiers t={t} locale={locale} />
      <ToursGrid t={t} locale={locale} />
      <PopularRoutes t={t} locale={locale} />
      <Reviews title={t.home.reviewsTitle} />
      <HowToBook t={t} />
      <Faq title={t.common.faq} faqs={homeFaqs(await getContact())} />
    </>
  );
}
