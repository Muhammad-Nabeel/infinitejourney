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
  { key: "insurance", label: "Travel insurance", shownOn: "/travel-insurance" },
  { key: "general", label: "General (booking, payment, office)", shownOn: "Contact page" },
] as const;

export type FaqKey = (typeof faqGroups)[number]["key"];

export const defaultFaqs: Record<FaqKey, FaqItem[]> = {
  flights: [
    { q: "How do I get a flight fare?", a: "Search on our website with your route, dates and number of travellers, then send your request. We compare airlines and send you options with the fare per person." },
    { q: "Can I book a ticket online on this website?", a: "No. We send your options on WhatsApp, and you confirm and pay at our office or by bank transfer. We never take card details on the website." },
    { q: "Is baggage included in the fare?", a: "It depends on the airline and the fare. Your adviser confirms the checked and hand baggage allowance in writing before you pay." },
    { q: "Can I change or cancel my ticket?", a: "Yes, according to the airline's fare rules. We tell you the change and cancellation rules in writing before you pay." },
    { q: "When is the best time to book cheap flights from Pakistan?", a: "Fares rise as seats sell, especially around Eid, Ramadan, the summer holidays and December. Booking a few weeks ahead usually gives the best choice; for Umrah and peak dates, book earlier." },
    { q: "Can you book multi-city and group tickets?", a: "Yes. We book multi-city and open-jaw trips, and group fares for families, Umrah groups and events. Send us the route, dates and number of travellers in a request on this website." },
    { q: "What do I need for a domestic flight in Pakistan?", a: "Your original CNIC, or a B-Form for children, and your e-ticket. Reach the airport at least 90 minutes before departure." },
    { q: "How early should I reach the airport for an international flight?", a: "At least 3 hours before departure. Check-in usually closes 60 minutes before, and immigration queues at Lahore, Karachi and Islamabad can be long at peak times." },
  ],
  umrah: [
    ...umrahFaqs,
    { q: "What is the best time to perform Umrah?", a: "Umrah can be performed all year except during the Hajj days. Ramadan and the school holidays are the busiest and most expensive times, so book early for those dates, or travel outside them for lower prices." },
    { q: "Which vaccinations do I need for Umrah?", a: "Saudi Arabia requires the meningitis (ACWY) vaccination for Umrah, and travellers leaving Pakistan may be asked for a polio certificate. We confirm the current health requirements when you book." },
    { q: "Can I book Umrah for my family or a group?", a: "Yes. We book families and groups together, with rooms, seats and transport kept together, and wheelchair help arranged on request." },
  ],
  hotels: [
    { q: "Can I book only a hotel, without a package?", a: "Yes. Tell us your city, dates, number of rooms and budget, and we send you hotel options with the rate on WhatsApp. You can add flights, a visa or transport if you need them." },
    { q: "How far are your Makkah and Madinah hotels from the Haram?", a: "It depends on the hotel. Your quote states each hotel's distance from the Haram or Masjid an-Nabawi and whether it runs a shuttle, so you can compare before you pay." },
    { q: "Is breakfast included?", a: "Many hotels include breakfast, but not all. Your quote says whether meals are included for each hotel." },
    { q: "Are hotel rates higher in Ramadan?", a: "Yes. Makkah and Madinah rates rise sharply in Ramadan and around Hajj, and the hotels closest to the Haram sell out first, so book as early as you can." },
    { q: "How do I pay for a hotel booking?", a: "At our DHA Lahore office or by bank transfer to the company account. We send your hotel voucher on WhatsApp and email once the booking is confirmed." },
    { q: "Can you book a hotel for my visa application?", a: "Yes. We provide hotel reservations that match your travel plan for your visa file, and book the confirmed stay once your visa is approved." },
    { q: "Can I cancel or change my hotel booking?", a: "It depends on the rate. Some rates can be changed or cancelled free until a deadline, others are non-refundable. We tell you the rules in writing before you pay." },
    { q: "Which room type should a family choose?", a: "Families of three or four usually save with a triple or quad room, or two connecting rooms. Tell us the ages of your children and we suggest the best option." },
  ],
  visa: [
    { q: "Which visit visas do you handle?", a: "Dubai (UAE), Saudi Arabia, UK, Schengen, Turkey, Malaysia, Thailand, Singapore, Azerbaijan, Uzbekistan, Canada, Australia and Japan. Open a country to see its documents and steps." },
    { q: "Can you guarantee my visa?", a: "No one can. The embassy or immigration authority decides. We tell you the documents you need and prepare a complete, consistent application, which gives you the best chance." },
    { q: "How long does a visit visa take?", a: "It depends on the country and the season. We confirm the current processing time and fee for your visa on WhatsApp before you apply." },
    { q: "Do I need to visit your office?", a: "No. You can share copies of your documents with your adviser on WhatsApp or bring them to our DHA Lahore office. For visas that need biometrics, such as the UK and Canada, you attend the visa application centre in person." },
    { q: "Can you arrange flight and hotel bookings for my application?", a: "Yes. We prepare flight and hotel reservations that match your travel plan, and book the confirmed tickets and hotels once your visa is approved." },
    { q: "Which documents do I need for a visit visa from Pakistan?", a: "Most embassies ask for your passport, photos, CNIC, a 6-month bank statement, proof of employment or business, and flight and hotel reservations. Each country page lists its own documents." },
    { q: "Do you handle Saudi visit visas?", a: "Yes, including the Umrah visa and Saudi visit visas. The Umrah visa page lists the fees by length of stay, and we confirm the current requirements for your travel dates." },
    { q: "What if my visa is refused?", a: "Read the refusal letter carefully and share it with your adviser. Our visa consultancy service looks at the reasons given and what needs to change before you apply again." },
  ],
  tours: [
    { q: "What is included in a tour package?", a: "Each tour page lists what is included and what is not, with a day-by-day plan and the hotels. Your written quote confirms it before you pay." },
    { q: "Are flights included in the tour price?", a: "Every price states whether flights are included. If they are not, we can add return flights from Lahore, Karachi or Islamabad." },
    { q: "Do you arrange the visa for international tours?", a: "Yes. We can arrange the visit visa with your tour, and each tour links to the visa page for its country so you can see the documents needed." },
    { q: "Can you change the plan or arrange a private tour?", a: "Yes. Tell us your dates, group size and budget, and we adjust the days, hotels or sightseeing, or plan a private tour for your family or group." },
    { q: "Are tour prices per person?", a: "Yes. Every price is per person and states the room sharing." },
    { q: "What is the best time to visit Hunza and Skardu?", a: "May to October, when the roads are open and the valleys are green. April brings blossom in Hunza and October autumn colours. We confirm road conditions before you travel." },
    { q: "Do you offer honeymoon and family tours?", a: "Yes. Any tour can be booked privately for a couple, family or group, with the hotels and pace changed to suit you." },
    { q: "How do I book a tour?", a: "Open a tour and request a quote with your dates and number of travellers. Your adviser sends a written quote, and the tour is confirmed once your deposit is paid at our office or by bank transfer." },
  ],
  consultancy: [
    { q: "What does visa consultancy include?", a: "A review of your situation, a personal document checklist, and help with the cover letter, travel plan, online form, appointment and matching flight and hotel reservations, then a final check of the whole file before you submit." },
    { q: "Which countries do you advise on?", a: "UK, Canada, Schengen, Australia, Japan and Turkey visit visas. Send us a request about any other country." },
    { q: "Can you guarantee a visa?", a: "No. The embassy decides, and no honest consultant can promise an approval. We make sure your application is complete, honest and well presented." },
    { q: "I was refused before. Can you help?", a: "Yes. Share your refusal letter with your adviser, and we look at the reasons given and what needs to change before you apply again." },
    { q: "Do I need to come to your office?", a: "No. The first review can be on WhatsApp. You're also welcome at our DHA Lahore office during office hours: {hours}." },
    { q: "How much does visa consultancy cost?", a: "It depends on the country and how much help you need. Your adviser tells you the consultancy fee and the embassy fee separately before you start." },
    { q: "How long before travel should I apply?", a: "For UK, Schengen, Canada, Australia and Japan visas, start at least two to three months before travel. Appointment slots and processing times change with the season." },
    { q: "Do you book visa appointments?", a: "Yes. We fill in the online form and book your appointment at the visa application centre where one is needed." },
  ],
  insurance: [
    { q: "Is travel insurance required for a Schengen visa?", a: "Yes. Schengen embassies ask for travel medical insurance with at least EUR 30,000 of cover, valid in every Schengen country for your whole stay. We arrange a policy that meets this rule and give you the policy letter for your visa file." },
    { q: "Which trips can you insure?", a: "Visit visas, holidays and family visits, business trips, Umrah and Hajj, and longer stays for students abroad. Tell us where you are going and for how long, and we suggest a plan that fits." },
    { q: "What information do you need for a quote?", a: "Your destination, your travel dates or how long you will be away, and the number and ages of the travellers. Use the form at the top of this page to see plans and prices, then send your request." },
    { q: "What do I need to buy a policy?", a: "A copy of each traveller's passport, your travel dates and destination. For a family plan, the passports of everyone on the plan." },
    { q: "How do I pay and get my policy?", a: "Pay at our DHA Lahore office or by bank transfer to the company account. The insurer issues the policy and we send it to you by email and WhatsApp." },
    { q: "Can I buy insurance if my visa is not approved yet?", a: "Most embassies want the policy in your file before they decide. Ask your adviser about the insurer's rules for a refund or a date change if the visa is refused." },
  ],
  general: [
    { q: "What services does {brand} offer?", a: "Umrah packages, domestic and international air tickets, visit visas, visa consultancy, hotel bookings in Makkah, Madinah, Dubai and Istanbul, and tour packages. One adviser handles your booking from quote to return." },
    { q: "How do I book with {brand}?", a: "Use the search box, or ask for a quote on any package page. Your adviser sends a written quote with the price per person and what is included. When you're happy, you pay and we send your tickets, vouchers and visa." },
    { q: "How do I pay?", a: "At our DHA Lahore office or by bank transfer to the company account. We don't take card payments on the website, and we never ask you to pay into a personal account." },
    { q: "How quickly will you reply?", a: "{replyPromise}" },
    { q: "What are your office hours?", a: "{hours}" },
    { q: "Can I book without visiting your office?", a: "Yes. Your adviser sends the quote on WhatsApp, you pay by bank transfer to the company account, and we send your tickets, vouchers and visa on WhatsApp and email." },
    { q: "Are your prices per person?", a: "Yes. Every price is per person and states the room sharing (double, triple or quad) and what is included, including whether flights are in the price." },
    { q: "Do you need my passport and CNIC?", a: "Only when we book, and you share them with your adviser on WhatsApp or at the office. The website never asks you to upload documents or card details." },
    { q: "Can I change or cancel a booking?", a: "Yes, according to the airline's and hotel's rules. We tell you the change and cancellation rules in writing before you pay. See our Refund & Cancellation Policy." },
    { q: "Where is your office?", a: "{address}. You're welcome to visit during office hours to meet your adviser or pay in person." },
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
