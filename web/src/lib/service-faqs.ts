import "server-only";
import { umrahFaqs } from "@/data/umrah";
import { getContact } from "./contact";
import { getReplyPromise } from "./site-pages";
import { readSetting, settingTag, writeSetting } from "./site-settings";
import { fillTokens } from "./tokens";

/*
 * FAQs per service, edited in Admin → Page Content → FAQs (Supabase site_settings row 'service_faqs').
 * Each list shows on its own page with FAQPage schema; an empty list hides the FAQ section (plan Rule 7).
 * The lists below are the defaults until a list is saved once.
 */

export type FaqItem = { q: string; a: string };

export const faqGroups = [
  { key: "flights", label: "Flights", shownOn: "Homepage and /flights" },
  { key: "umrah", label: "Umrah", shownOn: "/umrah-packages, its landing pages and the Umrah package pages" },
  { key: "hotels", label: "Hotels", shownOn: "/hotels" },
  { key: "visa", label: "Visa", shownOn: "/visa (each country page also has its own FAQs)" },
  { key: "tours", label: "Tours", shownOn: "/tours (each tour also has its own FAQs)" },
  { key: "consultancy", label: "Visa consultancy", shownOn: "/consultancy" },
  { key: "general", label: "General (booking, payment, office)", shownOn: "Contact page" },
] as const;

export type FaqKey = (typeof faqGroups)[number]["key"];

export const defaultFaqs: Record<FaqKey, FaqItem[]> = {
  flights: [
    { q: "How do I get a flight fare?", a: "Search on our website or message us on WhatsApp with your route, dates and number of travellers. We compare airlines and send you options with the fare per person." },
    { q: "Can I book a ticket online on this website?", a: "No. We send your options on WhatsApp, and you confirm and pay at our office or by bank transfer. We never take card details on the website." },
    { q: "Is baggage included in the fare?", a: "It depends on the airline and the fare. Your adviser confirms the checked and hand baggage allowance in writing before you pay." },
    { q: "Can I change or cancel my ticket?", a: "Yes, according to the airline's fare rules. We tell you the change and cancellation rules in writing before you pay." },
  ],
  umrah: umrahFaqs,
  hotels: [],
  visa: [],
  tours: [],
  consultancy: [],
  general: [
    { q: "How do I book with {brand}?", a: "Use the search box or the WhatsApp button on any package. Your adviser sends a written quote with the price per person and what is included. When you're happy, you pay and we send your tickets, vouchers and visa." },
    { q: "How do I pay?", a: "At our DHA Lahore office or by bank transfer to the company account. We don't take card payments on the website, and we never ask you to pay into a personal account." },
    { q: "How quickly will you reply?", a: "{replyPromise} Office hours: {hours}" },
    { q: "Are your prices per person?", a: "Yes. Every price is per person and states the room sharing (double, triple or quad) and what is included, including whether flights are in the price." },
    { q: "Do you need my passport and CNIC?", a: "Only when we book, and you share them with your adviser on WhatsApp or at the office. The website never asks you to upload documents or card details." },
    { q: "Can I change or cancel a booking?", a: "Yes, according to the airline's and hotel's rules. We tell you the change and cancellation rules in writing before you pay. See our Refund & Cancellation Policy." },
    { q: "Where is your office?", a: "{street}, {city}. You're welcome to visit during office hours." },
  ],
};

export const faqsTag = settingTag("service_faqs");

/** The stored lists (tokens not filled), for the admin form. */
export async function getFaqLists({ fresh = false } = {}): Promise<Record<FaqKey, FaqItem[]>> {
  const saved = (await readSetting<Record<FaqKey, FaqItem[]>>("service_faqs", { fresh })) ?? {};
  return { ...defaultFaqs, ...saved };
}

/** One service's FAQs for a public page, with {phone}, {hours}… filled in. */
export async function getFaqs(key: FaqKey): Promise<FaqItem[]> {
  const [lists, contact, replyPromise] = await Promise.all([getFaqLists(), getContact(), getReplyPromise()]);
  const fill = (s: string) => fillTokens(s, contact, replyPromise);
  return lists[key].map((f) => ({ q: fill(f.q), a: fill(f.a) }));
}

export const saveFaqLists = (value: Record<FaqKey, FaqItem[]>) => writeSetting("service_faqs", value);
