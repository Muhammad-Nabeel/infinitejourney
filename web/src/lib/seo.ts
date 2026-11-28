import type { Metadata } from "next";
import { site, fullAddress } from "./site";
import { href, type Locale } from "./i18n";

export const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;

type MetaInput = {
  title: string;
  description: string;
  path: string; // locale-free path, e.g. "/umrah-packages"
  locale: Locale;
  image?: string;
  noindex?: boolean;
  /** true = use the title as-is (homepage); otherwise " | Infinite Journey" is appended. */
  absolute?: boolean;
};

/** Unique title + description, canonical, hreflang (en/ur), Open Graph and Twitter. */
export function pageMeta({ title: short, description, path, locale, image = "/images/logo-og.jpg", noindex, absolute }: MetaInput): Metadata {
  const url = abs(href(locale, path));
  const title = absolute ? short : `${short} | ${site.name}`;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { en: abs(href("en", path)), ur: abs(href("ur", path)), "x-default": abs(href("en", path)) },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      images: [{ url: abs(image) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [abs(image)] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export function travelAgencySchema(rating?: { value: number; count: number } | null) {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${site.url}/#agency`,
    name: site.name,
    url: site.url,
    logo: abs("/images/logo-og.jpg"),
    image: abs("/images/office.jpg"),
    telephone: site.phoneE164,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: site.hours.days, opens: site.hours.opens, closes: site.hours.closes },
    ],
    sameAs: Object.values(site.social),
    ...(rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.value, reviewCount: rating.count } } : {}),
    description: `Travel agency in ${fullAddress}: Umrah packages, air tickets, visit visas, hotels and tours.`,
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** Product + Offer for packages. Only emits an Offer when there is a real price. */
export function productSchema(p: { name: string; description: string; image?: string; path: string; pricePKR: number | null }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.image ? abs(p.image) : undefined,
    brand: { "@type": "Brand", name: site.name },
    ...(p.pricePKR
      ? { offers: { "@type": "Offer", priceCurrency: "PKR", price: p.pricePKR, availability: "https://schema.org/InStock", url: abs(p.path) } }
      : {}),
  };
}

export function articleSchema(a: { title: string; description: string; date: string; author: string; image: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.date,
    author: { "@type": "Organization", name: a.author },
    publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: abs("/images/logo-og.jpg") } },
    image: abs(a.image),
    mainEntityOfPage: abs(a.path),
  };
}
