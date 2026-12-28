import { InfinityRule } from "@/components/ij/motifs";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { getContact } from "@/lib/contact";
import { getBusiness } from "@/lib/business";
import { Breadcrumbs, PageHero, Photo } from "@/components/ui";
import { OfficeMap } from "@/components/OfficeMap";
import { IconCard, type IconName } from "@/components/ij";
import { ReviewsBand, WhyBook } from "@/components/home/HomeSections";
import { getBanner } from "@/lib/page-banners";
import { getSitePages } from "@/lib/site-pages";
import { textToBlocks } from "@/lib/plain-text";
import { fillTokens } from "@/lib/tokens";
import { href } from "@/lib/i18n";

/** Links from About to each service hub, with descriptive anchor text (internal linking for the main keywords). */
const services: { path: string; icon: IconName; title: string; text: string }[] = [
  { path: "/umrah-packages", icon: "umrah", title: "Umrah packages", text: "Umrah visa, flights, hotels near the Haram in Makkah and Madinah, and transport." },
  { path: "/flights", icon: "flights", title: "Air tickets", text: "Domestic and international flights from Lahore, Karachi, Islamabad and Multan." },
  { path: "/visa", icon: "visa", title: "Visit visas", text: "Dubai, Saudi Arabia, UK, Schengen, Turkey, Malaysia and more for Pakistani passports." },
  { path: "/consultancy", icon: "consultancy", title: "Visa consultancy", text: "File review and document checklists for UK, Canada, Schengen, Australia and Japan." },
  { path: "/hotels", icon: "hotels", title: "Hotel bookings", text: "Hotels in Makkah, Madinah, Dubai and Istanbul for your dates and budget." },
  { path: "/tours", icon: "tours", title: "Tour packages", text: "Day-by-day tours to Turkey, Uzbekistan, Dubai, Thailand and northern Pakistan." },
];

export async function generateMetadata() {
  return seoMeta("about", { image: "/images/office.jpg" });
}

export default async function AboutPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [{ licences }, contact, { about, contact: contactPage }] = await Promise.all([getBusiness(), getContact(), getSitePages()]);
  const fill = (text: string) => fillTokens(text, contact, contactPage.replyPromise);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.about, path: "/about-us" }]} />
      <PageHero {...await getBanner("about")} />

      <section className="section container-page grid items-center gap-10 lg:grid-cols-2">
        <div className="prose-ij">
          <h2>Who we are</h2>
          {textToBlocks(about.story).map((b, i) => ("h2" in b ? <h3 key={i}>{fill(b.h2)}</h3> : "p" in b ? <p key={i}>{fill(b.p)}</p> : <ul key={i}>{b.ul.map((x) => <li key={x}>{fill(x)}</li>)}</ul>))}
          {about.directors.length ? (
            <>
              <h2>Our directors</h2>
              <ul>{about.directors.map((d) => <li key={d}>{d}</li>)}</ul>
            </>
          ) : null}
          {licences.length ? (
            <>
              <h2>Licences and registrations</h2>
              <ul>{licences.map((l) => <li key={l.name}>{l.name}: {l.number}</li>)}</ul>
            </>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {about.photos.map((ph, i) => (
            <Photo key={ph.src} src={ph.src} alt={ph.alt} className={`aspect-[4/5] rounded-[var(--radius-card)] ${i % 2 ? "sm:mt-10" : ""}`} />
          ))}
        </div>
      </section>

      <section className="section container-page">
        <h2 className="h2">What we arrange</h2>
        <InfinityRule className="mt-4 mb-6" />
        <ul className="grid-even">
          {services.map((s) => (
            <li key={s.path}>
              <IconCard icon={s.icon} href={href(locale, s.path)} title={s.title} text={s.text} />
            </li>
          ))}
        </ul>
      </section>

      <WhyBook t={t} locale={locale} />
      <ReviewsBand t={t} locale={locale} />

      <OfficeMap contact={contact} waLabel={t.top.whatsapp} />
    </>
  );
}
