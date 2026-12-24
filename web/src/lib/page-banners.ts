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
  { key: "insurance", label: "Travel insurance", path: "/travel-insurance" },
  { key: "consultancy", label: "Visa consultancy", path: "/consultancy" },
  { key: "deals", label: "Deals", path: "/deals" },
  { key: "blog", label: "Blog", path: "/blog" },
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
  umrah: { title: "Umrah Packages from Pakistan", sub: "Umrah packages by length of stay, visa included. Return flights, hotels near the Haram in Makkah and Madinah, and transport are quoted for your dates by one named adviser in DHA Lahore. Every price is per person.", image: "/images/umrah.jpg", alt: "" },
  flights: { title: "Cheap Flights & Air Tickets from Pakistan", sub: "Domestic and international air tickets from Lahore, Karachi, Islamabad and Multan. Search once, we compare airlines for you and send fares per person on WhatsApp.", image: "/images/london-tower.jpg", alt: "" },
  hotels: { title: "Hotel Bookings in Makkah, Madinah, Dubai & Istanbul", sub: `Tell us your city, dates and budget. We compare hotels and send you rates on WhatsApp. ${site.replyPromise}`, image: "/images/dubai.jpg", alt: "" },
  visa: { title: "Visit Visa Services from Pakistan", sub: "Dubai, Saudi Arabia, UK, Schengen, Turkey, Malaysia and more for Pakistani passport holders. Pick a country to see the documents and steps; we confirm the current fee and processing time on WhatsApp.", image: "/images/visa.jpg", alt: "" },
  tours: { title: "Tour Packages from Pakistan", sub: "Day-by-day tours to Turkey, Uzbekistan, Dubai, Thailand, Malaysia and northern Pakistan, with hotels and a clear list of what's included. Open a trip for the details and request a quote.", image: "/images/turkey.jpg", alt: "" },
  insurance: { title: "Travel Insurance from Pakistan", sub: "Medical cover for Schengen and other visit visas, Umrah, holidays, business trips and study abroad, for the exact dates of your trip. Compare plans and prices, then send your request online.", image: "/images/europe.jpg", alt: "" },
  consultancy: { title: "Visa Consultancy in DHA Lahore", sub: "For UK, Canada, Schengen, Australia and Japan visas, where the file decides the outcome. We review your situation, build your checklist and prepare a complete, consistent application.", image: "/images/europe.jpg", alt: "" },
  deals: { title: "Travel Deals & Group Departures from Pakistan", sub: "Group Umrah departures and seasonal flight offers from Lahore, Karachi and Islamabad, with dates, prices per person and seats left. Updated by our team as seats sell.", image: "", alt: "" },
  blog: { title: "Umrah & Travel Guides from Pakistan", sub: "Step-by-step guides from our advisers in DHA Lahore: booking Umrah, preparing a visit visa file, timing your flights and planning holidays abroad.", image: "/images/umrah.jpg", alt: "" },
  about: { title: "About Infinite Journey, Travel Agency in Lahore", sub: "A travel agency in DHA Lahore arranging Umrah packages, air tickets, visit visas, hotels and tours, with one named adviser from quote to return.", image: "/images/office.jpg", alt: "" },
};

export const bannersTag = settingTag("page_banners");

export async function getBanners({ fresh = false } = {}): Promise<Record<BannerKey, Banner>> {
  const saved = (await readSetting<Record<BannerKey, Banner>>("page_banners", { fresh })) ?? {};
  return { ...defaultBanners, ...saved };
}

export const getBanner = async (key: BannerKey) => (await getBanners())[key];

export const saveBanners = (value: Partial<Record<BannerKey, Banner>>) => writeSetting("page_banners", value);
