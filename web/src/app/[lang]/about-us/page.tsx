import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { getContact } from "@/lib/contact";
import { fullAddress, mapEmbedSrc } from "@/lib/contact-info";
import { getBusiness } from "@/lib/business";
import { Breadcrumbs, PageHero, Photo } from "@/components/ui";
import { Reviews } from "@/components/Reviews";
import { TrustStrip, WhyUs } from "@/components/sections";

export async function generateMetadata() {
  const contact = await getContact();
  return pageMeta({
    locale: await getLocale(),
    path: "/about-us",
    title: "About Us: Travel Agency in DHA Lahore",
    description: `Infinite Journey is a travel agency at ${fullAddress(contact)}: Umrah packages, air tickets, visit visas, hotels and tours, with a named adviser for every booking.`,
    image: "/images/office.jpg",
  });
}

export default async function AboutPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [{ licences }, contact] = await Promise.all([getBusiness(), getContact()]);
  const mapSrc = mapEmbedSrc(contact);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.about, path: "/about-us" }]} />
      <PageHero title="About Infinite Journey" sub="A travel agency in DHA Lahore arranging Umrah, flights, visas, hotels and tours, with a named adviser for every booking." image="/images/office.jpg" />
      <TrustStrip t={t} />

      <section className="section container-page grid items-center gap-10 lg:grid-cols-2">
        <div className="prose-ij">
          <h2>Who we are</h2>
          <p>Infinite Journey arranges domestic and international air tickets, visit visas, hotel bookings, Umrah packages and tailor-made tours. Our team works from our office at {fullAddress(contact)}, and stays with you on WhatsApp from your first question until you are home.</p>
          <p>We keep things simple: a written quote with the price per person and what is included, payment at our office or by bank transfer, and documents shared on WhatsApp rather than uploaded to a website.</p>
          <h2>Our directors</h2>
          <ul>{site.directors.map((d) => <li key={d}>{d}</li>)}</ul>
          {licences.length ? (
            <>
              <h2>Licences and registrations</h2>
              <ul>{licences.map((l) => <li key={l.name}>{l.name}: {l.number}</li>)}</ul>
            </>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Photo src="/images/office.jpg" alt="Infinite Journey office in DHA Lahore" className="aspect-[4/5] rounded-[var(--radius-card)]" />
          <Photo src="/images/office-day.jpg" alt="Infinite Journey team at the office" className="aspect-[4/5] rounded-[var(--radius-card)] sm:mt-10" />
        </div>
      </section>

      <WhyUs t={t} />
      <Reviews title={t.home.reviewsTitle} />

      <section className="section container-page">
        <h2 className="h2 mb-4">Visit our office</h2>
        <p className="mb-4 text-slate-700">{fullAddress(contact)} · {contact.hours.display}</p>
        <iframe src={mapSrc} title="Map of the Infinite Journey office" loading="lazy" className="h-96 w-full rounded-[var(--radius-card)] border-0" referrerPolicy="no-referrer-when-downgrade" />
      </section>
    </>
  );
}
