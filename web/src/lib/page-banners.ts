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
  home: { title: en.hero.h1, sub: en.hero.sub, image: "/images/plane-sunrise.jpg", alt: "" },
  umrah: { title: "Customized Umrah Packages from Pakistan", sub: "Choose your nights, departure city and hotels in Makkah and Madinah. An adviser in DHA Lahore plans the visa, flights, hotels and transport for your dates and sends one written price per person.", image: "/images/banners/umrah.jpg", alt: "The Kaaba and the courtyard of Masjid al-Haram in Makkah at sunset" },
  flights: { title: "Cheap Flights & Air Tickets from Pakistan", sub: "International and domestic air tickets from Lahore, Karachi, Islamabad and Multan. Send your route once: we compare airlines, baggage and fare rules and reply with the price per person.", image: "/images/banners/flights.jpg", alt: "Aeroplane wing above the clouds at sunrise" },
  hotels: { title: "Hotels near the Haram in Makkah & Madinah, Dubai and Istanbul", sub: `Book hotels from Pakistan by walking distance, room type and budget, on their own or with your Umrah, flight or visa. ${site.replyPromise}`, image: "/images/banners/hotels.jpg", alt: "Hotel room with a balcony over the sea at sunset" },
  visa: { title: "Visit Visa from Pakistan: Fees, Documents & Steps", sub: "Dubai, UK, Schengen, Turkey, Malaysia, Thailand, Baku and more for Pakistani passport holders. Open a country to see the visa type and the documents, then send us your travel month.", image: "/images/banners/visa.jpg", alt: "Travel document, map, compass and camera ready on a desk" },
  tours: { title: "International & Northern Pakistan Tour Packages", sub: "Turkey, Baku, Dubai, Thailand, Malaysia, Uzbekistan, Hunza and Skardu tours from Pakistan, each with a day-by-day plan, hotels and a clear list of what is included.", image: "/images/banners/tours.jpg", alt: "Hot air balloons over the valleys of Cappadocia, Turkey" },
  insurance: { title: "Travel Insurance in Pakistan for Schengen Visa, Umrah & Holidays", sub: "Choose your country and starting date to compare plans from 7 days to 2 years, then book online. We send the policy and the letter your embassy asks for.", image: "/images/banners/travel-insurance.jpg", alt: "Traveller kayaking between limestone islands" },
  consultancy: { title: "Visit Visa Consultants in DHA Lahore", sub: "For UK, Canada, Schengen, Australia, Japan and Turkey visit visas. We read your case first, check your bank statement and papers, then prepare one complete and consistent file.", image: "/images/banners/consultancy.jpg", alt: "Passports held ready for a visa application" },
  deals: { title: "Flight Deals & Group Air Tickets from Pakistan", sub: "Group seats and seasonal fares from Lahore, Karachi and Islamabad, with the travel date, price per person and seats left. Updated by our team as seats sell.", image: "/images/banners/deals.jpg", alt: "Aeroplane wing in a bright sky" },
  blog: { title: "Umrah, Visa & Travel Guides from Pakistan", sub: "Step-by-step guides from our advisers in DHA Lahore: booking Umrah, preparing a visit visa file, timing your flights and planning holidays abroad.", image: "/images/umrah.jpg", alt: "" },
  about: { title: "About Infinite Journey, Travel Agency in Lahore", sub: "A travel agency in DHA Lahore arranging customized Umrah packages, air tickets, visit visas, travel insurance, hotels and tours, with one named adviser from quote to return.", image: "/images/office.jpg", alt: "" },
};

export const bannersTag = settingTag("page_banners");

export async function getBanners({ fresh = false } = {}): Promise<Record<BannerKey, Banner>> {
  const saved = (await readSetting<Record<BannerKey, Banner>>("page_banners", { fresh })) ?? {};
  return { ...defaultBanners, ...saved };
}

export const getBanner = async (key: BannerKey) => (await getBanners())[key];

export const saveBanners = (value: Partial<Record<BannerKey, Banner>>) => writeSetting("page_banners", value);
