import type { Metadata } from "next";
import { site } from "./site";
import { fullAddress, type Contact } from "./contact-info";
import { href, isTranslated, type Locale } from "./i18n";
import { getSeo, type SeoSettings } from "./seo-settings";
import { fillSeo, parseOpeningHours, seoPages, type SeoKey } from "./seo-copy";
import { getContact } from "./contact";
import { getLocale } from "./dictionaries";

export const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;
/** Share images may be full https:// links (admin) or site paths. */
export const absImage = (src: string) => (/^https?:\/\//.test(src) ? src : abs(src));

/** Google shows about 60 characters of a title; longer ones get cut or rewritten. */
export const maxTitleLength = 60;

/**
 * The Umrah season year to put in titles ("Umrah Packages 2027"). From October the site moves to
 * next year, when Pakistani searches switch to the winter and Ramadan season.
 * Pages are built at deploy time, so a deploy after 1 October picks up the new year.
 */
export function seasonYear(now = new Date()) {
  return now.getFullYear() + (now.getMonth() >= 9 ? 1 : 0);
}

/** Google shows about 160 characters of a description; under 120 wastes the space. Same limits as Admin → SEO. */
export const descriptionRange = { min: 120, max: 160 } as const;

/**
 * A meta description for a template page: the lead (usually admin or data text), then each tail
 * that still fits within 160 characters. A tail given as an array is a list of alternatives, longest
 * first: the first that fits is used. A lead over 160 is cut at its last sentence, or else at a word.
 */
export function fitDescription(lead: string, ...tails: (string | string[])[]) {
  const { max } = descriptionRange;
  let out = lead.trim();
  if (out.length > max) {
    const sentence = out.slice(0, max).match(/^.*[.!?](?=\s|$)/)?.[0];
    out = sentence && sentence.length >= descriptionRange.min ? sentence : `${out.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…`;
  }
  for (const tail of tails) {
    const pick = (Array.isArray(tail) ? tail : [tail]).find((t) => out.length + 1 + t.length <= max);
    if (pick) out = `${out} ${pick}`;
  }
  return out;
}

type MetaInput = {
  title: string;
  description: string;
  path: string; // locale-free path, e.g. "/umrah-packages"
  locale: Locale;
  image?: string;
  noindex?: boolean;
  /** true = use the title as-is (homepage); otherwise " | Infinite Journey" is appended when it fits. */
  absolute?: boolean;
};

/** "Title | Infinite Journey" when that fits in 60 characters; otherwise the title alone (Google adds the site name itself). */
export function fullTitle(short: string) {
  const branded = `${short} | ${site.name}`;
  return branded.length <= maxTitleLength ? branded : short;
}

/**
 * Unique title + description, canonical, hreflang (en/ur), Open Graph and Twitter.
 * Pages without their own photo get the share image from Admin → SEO.
 */
export async function pageMeta({ title: short, description, path, locale, image, noindex, absolute }: MetaInput): Promise<Metadata> {
  image ??= (await getSeo()).shareImage;
  const url = abs(href(locale, path));
  const title = absolute ? short : fullTitle(short);
  const urdu = isTranslated("ur", path);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      // "ur" alternate only for pages that are really translated (see translatedToUrdu in i18n.ts).
      languages: {
        en: abs(href("en", path)),
        ...(urdu ? { ur: abs(href("ur", path)) } : {}),
        "x-default": abs(href("en", path)),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: locale === "ur" ? "ur_PK" : "en_PK",
      images: [{ url: absImage(image) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absImage(image)] },
    // Untranslated Urdu pages are noindex too: their content is the English page's.
    robots: noindex || !isTranslated(locale, path) ? { index: false, follow: true } : undefined,
  };
}

/**
 * Metadata for a main page: title and description from Admin → SEO, else the defaults in seo-copy.ts,
 * with {year}, {phone} and {address} filled in.
 */
export async function seoMeta(key: SeoKey, extra: { image?: string; noindex?: boolean } = {}): Promise<Metadata> {
  const page = seoPages.find((p) => p.key === key)!;
  const [seo, contact, locale] = await Promise.all([getSeo(), getContact(), getLocale()]);
  const saved = seo.pages[key];
  const tokens = { year: seasonYear(), phone: contact.phoneDisplay, address: fullAddress(contact) };
  return pageMeta({
    locale,
    path: page.path,
    absolute: "absolute" in page ? page.absolute : undefined,
    title: fillSeo(saved?.title || page.title, tokens),
    description: fillSeo(saved?.description || page.description, tokens),
    image: extra.image,
    noindex: extra.noindex,
  });
}

/**
 * TravelAgency JSON-LD from Admin → SEO → Business profile. Each empty profile field falls back to
 * Contact Details; fields with neither (postal code, map link, price range) are left out.
 * No aggregateRating: Google treats ratings a business puts on its own Organization/LocalBusiness
 * (or copies from Google reviews) as self-serving review markup. The visible reviews widget stays.
 */
export function travelAgencySchema(contact: Contact, org: SeoSettings["organization"]) {
  const telephone = org.telephone || contact.phoneE164;
  const hours = org.openingHours.length
    ? org.openingHours.map(parseOpeningHours)
    : contact.hours.days.length && contact.hours.opens && contact.hours.closes
      ? [contact.hours]
      : [];
  const address = {
    streetAddress: org.streetAddress || contact.address.street,
    addressLocality: org.addressLocality || contact.address.city,
    addressRegion: org.addressRegion || contact.address.region,
    postalCode: org.postalCode,
    addressCountry: org.addressCountry || contact.address.country,
  };
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${site.url}/#agency`,
    name: site.name,
    ...(org.legalName ? { legalName: org.legalName } : {}),
    url: site.url,
    logo: absImage(org.logoUrl || "/images/logo-og.jpg"),
    image: abs("/images/office.jpg"),
    telephone,
    email: org.email || contact.email,
    address: { "@type": "PostalAddress", ...Object.fromEntries(Object.entries(address).filter(([, v]) => v)) },
    ...(org.latitude && org.longitude ? { geo: { "@type": "GeoCoordinates", latitude: Number(org.latitude), longitude: Number(org.longitude) } } : {}),
    ...(org.mapUrl ? { hasMap: org.mapUrl } : {}),
    ...(hours.length
      ? { openingHoursSpecification: hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })) }
      : {}),
    ...(org.priceRange ? { priceRange: org.priceRange } : {}),
    sameAs: [...new Set([...Object.values(contact.social), ...org.sameAs].filter(Boolean))],
    contactPoint: { "@type": "ContactPoint", telephone, contactType: "customer service", availableLanguage: ["English", "Urdu"] },
    description: `Travel agency in ${[address.streetAddress, address.addressLocality].filter(Boolean).join(", ")}: Umrah packages, air tickets, visit visas, hotels and tours.`,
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

/**
 * TouristTrip for Umrah, Hajj and tour packages, provided by the agency (/#agency).
 * An Offer only when there is a real price; the itinerary only when the package lists its days.
 * (Product without a price, rating or reviews is an invalid item in Search Console.)
 */
export function tripSchema(p: { name: string; description: string; image?: string; path: string; pricePKR: number | null; itinerary?: { title: string; text: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: p.name,
    description: p.description,
    url: abs(p.path),
    ...(p.image ? { image: absImage(p.image) } : {}),
    provider: { "@id": `${site.url}/#agency` },
    ...(p.pricePKR
      ? { offers: { "@type": "Offer", priceCurrency: "PKR", price: p.pricePKR, availability: "https://schema.org/InStock", url: abs(p.path) } }
      : {}),
    ...(p.itinerary?.length
      ? {
          itinerary: {
            "@type": "ItemList",
            itemListElement: p.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.title, description: d.text })),
          },
        }
      : {}),
  };
}

/** One per page, site-wide: the site itself, published by the agency (/#agency). */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: site.url,
    inLanguage: "en",
    publisher: { "@id": `${site.url}/#agency` },
  };
}

/**
 * BlogPosting, as on EasyTrip (createArticleSchema). A post with no author, or one by "Infinite Journey team",
 * is authored by the agency (/#agency); any other name is a Person, with the post's author bio as description.
 */
export function articleSchema(a: {
  title: string;
  description: string;
  published: string;
  modified?: string | null;
  author: string;
  authorBio?: string;
  image: string;
  path: string;
  section?: string;
  keywords?: string[];
}) {
  const agency = { "@type": "Organization", "@id": `${site.url}/#agency`, name: site.name, url: site.url };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${abs(a.path)}#article`,
    headline: a.title.slice(0, 110),
    description: a.description,
    datePublished: a.published,
    dateModified: a.modified ?? a.published,
    author: !a.author || a.author.startsWith(site.name) ? agency : { "@type": "Person", name: a.author, ...(a.authorBio ? { description: a.authorBio } : {}) },
    publisher: { ...agency, logo: { "@type": "ImageObject", url: abs("/images/logo-og.jpg") } },
    ...(a.image ? { image: [absImage(a.image)] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(a.path) },
    ...(a.section ? { articleSection: a.section } : {}),
    ...(a.keywords?.length ? { keywords: a.keywords.join(", ") } : {}),
    isPartOf: { "@id": `${site.url}/#website` },
    inLanguage: "en",
  };
}

/** A hub page that lists other pages (blog, blog categories): CollectionPage with its list as an ItemList. */
export function collectionSchema(c: { name: string; description: string; path: string; items: { name: string; path: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": abs(c.path),
    url: abs(c.path),
    name: c.name,
    description: c.description,
    isPartOf: { "@id": `${site.url}/#website` },
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: c.items.length,
      itemListElement: c.items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.path) })),
    },
  };
}
