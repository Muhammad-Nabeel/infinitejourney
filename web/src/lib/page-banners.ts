import "server-only";
import en from "./dictionaries/en";
import { site } from "./site";
import { readSetting, settingTag, writeSetting } from "./site-settings";

/*
 * Hero banner of each main page: title (the page's H1), subtitle, background photo and its alt text.
 * Edited in Admin → Page Content (Supabase site_settings row 'page_banners'). The values below are the
 * defaults, used for a page until its banner is saved once, or when Supabase is not connected.
 * The home banner's title and subtitle are for the English site; the Urdu homepage keeps its translated text.
 */

export const bannerPages = [
  { key: "home", label: "Home", path: "/" },
  { key: "umrah", label: "Umrah packages", path: "/umrah-packages" },
  { key: "flights", label: "Flights", path: "/flights" },
  { key: "hotels", label: "Hotels", path: "/hotels" },
  { key: "visa", label: "Visa", path: "/visa" },
  { key: "tours", label: "Tours", path: "/tours" },
  { key: "consultancy", label: "Visa consultancy", path: "/consultancy" },
  { key: "deals", label: "Deals", path: "/deals" },
  { key: "about", label: "About us", path: "/about-us" },
] as const;

export type BannerKey = (typeof bannerPages)[number]["key"];

export type Banner = {
  title: string;
  /** Empty = no subtitle. */
  sub: string;
  /** /images/… path or https:// URL. Empty = plain navy background. */
  image: string;
  /** Empty = decorative photo (screen readers skip it). */
  alt: string;
};

export const defaultBanners: Record<BannerKey, Banner> = {
  home: { title: en.hero.h1, sub: en.hero.sub, image: "/images/umrah.jpg", alt: "" },
  umrah: { title: "Umrah Packages from Pakistan", sub: "Visa, flights, hotels near the Haram and transport, planned by a named adviser in DHA Lahore. Every price is per person and states the room sharing.", image: "/images/umrah.jpg", alt: "" },
  flights: { title: "Cheap Flights from Pakistan", sub: "Domestic and international air tickets. Search once and we compare airlines for you, then send options on WhatsApp.", image: "/images/london-tower.jpg", alt: "" },
  hotels: { title: "Hotels in Makkah, Madinah, Dubai & Istanbul", sub: `Tell us your city, dates and budget. We compare hotels and reply on WhatsApp. ${site.replyPromise}`, image: "/images/dubai.jpg", alt: "" },
  visa: { title: "Visit Visa Services from Pakistan", sub: "Pick a country to see the documents, the steps and how we help. We confirm the current fee and processing time on WhatsApp.", image: "/images/visa.jpg", alt: "" },
  tours: { title: "Tour Packages from Pakistan", sub: "Every tour has a day-by-day plan, hotels and a clear list of what's included. Open a trip to see the details and ask on WhatsApp.", image: "/images/turkey.jpg", alt: "" },
  consultancy: { title: "Visa Consultancy in Lahore", sub: "For visas where the file decides the outcome. We review your situation, build your checklist and prepare a complete, consistent application.", image: "/images/europe.jpg", alt: "" },
  deals: { title: "Deals & Group Departures", sub: "Real group seats with dates, prices per person and seats left. Updated by our team as seats sell.", image: "", alt: "" },
  about: { title: "About Infinite Journey", sub: "A travel agency in DHA Lahore arranging Umrah, flights, visas, hotels and tours, with a named adviser for every booking.", image: "/images/office.jpg", alt: "" },
};

export const bannersTag = settingTag("page_banners");

export async function getBanners({ fresh = false } = {}): Promise<Record<BannerKey, Banner>> {
  const saved = (await readSetting<Record<BannerKey, Banner>>("page_banners", { fresh })) ?? {};
  return { ...defaultBanners, ...saved };
}

export const getBanner = async (key: BannerKey) => (await getBanners())[key];

export const saveBanners = (value: Partial<Record<BannerKey, Banner>>) => writeSetting("page_banners", value);
