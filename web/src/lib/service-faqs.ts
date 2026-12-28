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
  { key: "home", label: "Homepage", shownOn: "Homepage" },
  { key: "flights", label: "Flights", shownOn: "/flights" },
  { key: "umrah", label: "Umrah", shownOn: "/umrah-packages and the Umrah package pages (each page by length, month or city has its own FAQs)" },
  { key: "hotels", label: "Hotels", shownOn: "/hotels" },
  { key: "visa", label: "Visa", shownOn: "/visa (each country page also has its own FAQs)" },
  { key: "tours", label: "Tours", shownOn: "/tours (each tour also has its own FAQs)" },
  { key: "consultancy", label: "Visa consultancy", shownOn: "/consultancy" },
  { key: "insurance", label: "Travel insurance", shownOn: "/travel-insurance" },
  { key: "general", label: "General (booking, payment, office)", shownOn: "Contact page" },
] as const;

export type FaqKey = (typeof faqGroups)[number]["key"];

export const defaultFaqs: Record<FaqKey, FaqItem[]> = {
  home: [
    { q: "What can your travel agency in Lahore arrange?", a: "Customized Umrah packages, international and domestic air tickets, visit visas, travel insurance for Schengen and other visas, hotels in Makkah, Madinah, Dubai and Istanbul, and tour packages abroad and in northern Pakistan. One adviser handles your booking from the first quote to your return." },
    { q: "Do you sell fixed Umrah packages?", a: "No, we build each one. You choose the nights, travel month, departure city and hotel level, and we send one written price per person for the visa, flights, hotels in Makkah and Madinah, and transport." },
    { q: "Do I have to live in Lahore to book with you?", a: "No. The whole booking can be done on WhatsApp and by bank transfer, with flights from your nearest airport. If you are in Lahore, visit us at {address}." },
    { q: "Which visit visas can you help with from Pakistan?", a: "Dubai, Saudi Arabia, the UK, the Schengen countries, Turkey, Malaysia, Thailand, Azerbaijan, Singapore, Uzbekistan, Canada, Australia and Japan. Each country page lists its documents and steps. The embassy decides every application, so we never promise an approval." },
    { q: "Can I buy travel insurance for a Schengen visa here?", a: "Yes. On the travel insurance page you choose your country and starting date, compare the plans above the EUR 30,000 minimum and book online. We then send the policy and the letter for your visa file." },
    { q: "How do I pay for a booking?", a: "At our DHA Lahore office or by bank transfer to the company account. We never take card details on the website, and we never ask you to pay into a personal account." },
    { q: "How soon will I get a price?", a: "{replyPromise} Our office hours are {hours}." },
  ],
  flights: [
    { q: "How do I get an air ticket price from Lahore, Karachi or Islamabad?", a: "Enter your route, dates and number of travellers in the search on this page and send the request. We compare the airlines flying that day and reply with options, each with the fare per person, the baggage allowance and the stopover time." },
    { q: "Can I book an air ticket online without a card?", a: "Yes. You send the request online, we send your options on WhatsApp, and you confirm and pay by bank transfer to the company account or at our DHA Lahore office. We never take card details on the website." },
    { q: "Which airlines fly direct from Pakistan to the UK?", a: "PIA flies non-stop from Islamabad and Lahore to London Heathrow and Manchester, and from Islamabad to Birmingham, in about eight and a half hours. Emirates, Qatar Airways, Etihad and Turkish Airlines connect with one stop, usually 11 to 15 hours in total. Timetables change each season, so we confirm the days when we quote." },
    { q: "Which airlines fly direct from Pakistan to Jeddah for Umrah?", a: "PIA, Saudia and airblue usually fly non-stop to Jeddah from Lahore, Karachi and Islamabad: about 4 hours from Karachi and 5 from Lahore or Islamabad. On some days you can also fly to Madinah, so you can land in one city and fly home from the other." },
    { q: "When are flights from Pakistan cheapest?", a: "To Dubai, late January to March and September to October. To the UK and Europe, January to March and October to November. To Jeddah, outside Ramadan, Hajj and the school holidays. Fares rise before both Eids and from June to August, so book those dates weeks ahead." },
    { q: "How much baggage is included in my ticket?", a: "It depends on the airline and the fare, not only the route: two tickets on the same flight can have different allowances, and the lowest fares may include hand baggage only. We write the checked and hand baggage next to every option before you pay." },
    { q: "Can I change or cancel my air ticket?", a: "Yes, under the airline's fare rules. Some fares can be changed for a fee and the fare difference, others are non-refundable. We tell you the rules in writing before you pay, and contact the airline for you if your plans change." },
    { q: "Can you book group tickets and multi-city trips?", a: "Yes. We book families and groups on one reference, and multi-city or open-jaw trips such as Lahore to London, returning from Manchester. Send the route, dates and number of travellers in a request on this website." },
    { q: "What do I need at the airport for an international flight from Pakistan?", a: "Your passport, visa, ticket and a polio vaccination certificate. The polio dose must be given between 4 weeks and 12 months before you travel, and the digital certificate comes from NADRA's immunization portal. On a work visa you also need the Protector of Emigrants stamp. Arrive at least 3 hours before departure." },
    { q: "What do I need for a domestic flight in Pakistan?", a: "Your original CNIC, or a B-Form for children, and your e-ticket. Reach the airport at least 90 minutes before departure." },
  ],
  umrah: umrahFaqs,
  hotels: [
    { q: "How do I book a hotel in Makkah near the Haram from Pakistan?", a: "Send your dates, number of guests and budget with the form on this page. We reply with named hotels, the walking distance to the Haram, the room type and the rate. You pay by bank transfer or at our DHA Lahore office, and we send the hotel voucher on WhatsApp and email." },
    { q: "Which Makkah hotels are within walking distance of the Haram?", a: "The towers at Abraj Al Bait and Jabal Omar stand beside the Haram, and hotels in Ajyad and along Ibrahim Al Khalil Street are roughly 5 to 15 minutes on foot. Hotels in Aziziyah, Kudai and further out need a shuttle. Your quote states the distance for each hotel." },
    { q: "Where should I stay in Madinah?", a: "In the central area around Masjid an-Nabawi, where most hotels are a short walk from the gates. The north side is closest to the main women's entrances, and the south side to the Rawdah and the Green Dome." },
    { q: "Can I book only a hotel, without an Umrah package?", a: "Yes. If you travel on an Umrah visa, though, the hotel has to be booked on Saudi Arabia's Nusuk system before the visa is issued, so tell us about your visa when you ask for a hotel." },
    { q: "How early should I book Makkah hotels for Ramadan?", a: "Two to three months ahead, and earlier for the last ten nights. Rates in Makkah and Madinah rise sharply in Ramadan and around Hajj, and the hotels closest to the Haram sell out first." },
    { q: "Which room type is cheapest for a family?", a: "A quad room, shared by four, has the lowest price per person, followed by a triple. Tell us your children's ages: many hotels let a young child share a bed with parents, and two connecting rooms suit a larger family." },
    { q: "Which area of Dubai is best for families from Pakistan?", a: "Deira and Bur Dubai cost less and are close to the metro, the old souks and Pakistani restaurants. Downtown is best for the Burj Khalifa and Dubai Mall, and Marina or JBR for the beach. Hotels also charge a small tourism fee per night at check-in." },
    { q: "Can you book a hotel for my visa application?", a: "Yes. We provide hotel reservations that match your travel plan for your visa file, and book the confirmed stay once your visa is approved." },
    { q: "Can I cancel or change my hotel booking?", a: "It depends on the rate. Some rates can be changed or cancelled free until a deadline, others are non-refundable, and most Ramadan rates are. We tell you the deadline in writing before you pay." },
  ],
  visa: [
    { q: "Which visit visa is easiest to get from Pakistan?", a: "No visa is certain, but e-visas ask for fewer papers. Azerbaijan and Malaysia are applied for online with your passport, photo, hotel booking and ticket. Thailand is online too, but also asks for a bank statement. The UK, Schengen, Canada and Australia want a full file that shows your income, your job or business and your ties to Pakistan." },
    { q: "How much bank balance is required for a visit visa from Pakistan?", a: "Embassies do not publish one figure for visitors. Officers compare your balance with your monthly income and the cost of the trip. Six months of statements with regular income, enough money for flights, hotels and daily spending, and no large unexplained deposit just before you apply are worth more than a high closing balance." },
    { q: "How much is a Dubai visit visa from Pakistan?", a: "It depends on the length of stay, usually 30 or 60 days, and the price changes often. We confirm today's price and the current rules for Pakistani passports before you pay. See our Dubai visit visa page for the documents." },
    { q: "How early should I apply for a visit visa?", a: "UK: up to 3 months before you travel. Schengen: from 6 months to 15 days before, and earlier for summer, when appointments fill up. For Dubai, Baku and Malaysia, two to three weeks before is usually enough; for Thailand allow four." },
    { q: "Which documents do I need for a visit visa from Pakistan?", a: "Most embassies ask for your passport, photos, CNIC, a 6-month bank statement, proof of your job or business, and flight and hotel reservations. Schengen visas also need travel insurance. Each country page lists its own documents." },
    { q: "Do I need to visit your office in Lahore?", a: "No. You can share copies of your documents with your adviser on WhatsApp or bring them to our DHA Lahore office. For visas that need fingerprints, such as the UK, Schengen and Canada, you attend the visa application centre in person." },
    { q: "Can you arrange flight and hotel bookings for my application?", a: "Yes. We prepare flight and hotel reservations that match your travel plan, and book the confirmed tickets and hotels once your visa is approved." },
    { q: "Can you guarantee my visa?", a: "No one can. The embassy or immigration authority decides. We tell you the documents you need and prepare a complete, consistent application, which gives you the best chance." },
    { q: "What if my visa is refused?", a: "Read the refusal letter carefully and share it with your adviser. Our visa consultancy service goes through the reasons given and what has to change before you apply again." },
  ],
  tours: [
    { q: "Which countries are cheaper to visit from Pakistan?", a: "Azerbaijan, Uzbekistan, Malaysia and Thailand usually cost less on the ground than Europe or Singapore, and Baku and Dubai have the shortest flights. Travelling outside June to August and the Eid holidays lowers the airfare too. Tell us your budget and we suggest the tours that fit it." },
    { q: "Can I book a tour package from Karachi or Islamabad?", a: "Yes. The tour is the same from every city: we add return flights from Lahore, Karachi or Islamabad, or you book the land package only and fly on your own ticket." },
    { q: "Is the visa included in international tour packages?", a: "We can arrange the visit visa with your tour, and your quote shows its price separately. Each tour links to the visa page for its country, so you can check the documents before you book." },
    { q: "What does a tour package include?", a: "The hotels, transfers and sightseeing on the day-by-day plan. Each tour page lists what is included and what is not, and your written quote confirms it, with the room sharing, before you pay." },
    { q: "Can you plan a honeymoon or a private family tour?", a: "Yes. Any tour can be booked privately for a couple, family or group. Tell us your dates and budget and we change the hotels, the days or the pace." },
    { q: "Which tours suit an Islamic heritage trip?", a: "Uzbekistan, for Samarkand, Bukhara and the mausoleum of Imam al-Bukhari, and Turkey, for the Ottoman mosques of Istanbul, Eyüp Sultan and the Grand Mosque of Bursa." },
    { q: "What is the best time to visit Hunza and Skardu?", a: "May to October, when the roads are open and the valleys are green. April brings blossom in Hunza and October autumn colours. We confirm road conditions before you travel." },
    { q: "How do I book a tour and pay?", a: "Open a tour and request a quote with your dates and number of travellers. Your adviser sends a written price per person, and the tour is confirmed once your deposit is paid at our DHA Lahore office or by bank transfer to the company account." },
  ],
  consultancy: [
    { q: "How much do you charge for visa consultancy in Lahore?", a: "It depends on the country and how much of the file we prepare. Your adviser tells you our fee and the embassy fee separately, in writing, before any work starts." },
    { q: "What bank balance do I need for a UK visit visa from Pakistan?", a: "UK rules set no minimum. The officer wants to see that you can pay for the trip without working there, and that the money is really yours. Six months of statements that match your salary or business income matter more than the closing balance." },
    { q: "My UK or Canada visit visa was refused. Can I apply again?", a: "Yes, usually straight away, but the same file tends to get the same answer. Bring the refusal letter: we go through each reason and tell you what has to change first. You must declare the refusal in every later application." },
    { q: "Which Schengen country should I apply to from Pakistan?", a: "The one where you will spend the most nights, or the one you enter first if the nights are equal. Do not pick an embassy because someone calls it easy: a plan that does not match the country you applied to is a reason for refusal." },
    { q: "What does visa consultancy include?", a: "A review of your situation, a personal document checklist, help with the cover letter, travel plan, online form and appointment, flight and hotel reservations that match, and a final check of the whole file before you submit." },
    { q: "Can you guarantee a visa?", a: "No. The embassy decides, and no honest consultant can promise an approval. We make sure your application is complete, honest and well presented." },
    { q: "Do I need to come to your office?", a: "No. The first review can be on WhatsApp. You're also welcome at our DHA Lahore office during office hours: {hours}." },
    { q: "How long before travel should I start?", a: "Two to three months for the UK, Schengen, Canada, Australia and Japan. You can apply for a UK visit visa up to 3 months before travel and for a Schengen visa up to 6 months before, and summer appointments go first." },
    { q: "Which countries do you advise on?", a: "UK, Canada, Schengen, Australia, Japan and Turkey visit visas. Send us a request about any other country." },
  ],
  insurance: [
    { q: "Which travel insurance do I need for a Schengen visa from Pakistan?", a: "Travel medical insurance with at least EUR 30,000 of cover, valid in every Schengen country for your whole stay, including emergency treatment and repatriation. When you search a Schengen country here, the results mark the plans above that minimum." },
    { q: "How much is Schengen travel insurance in Pakistan?", a: "It depends on the plan, the number of days and the traveller's age. The price table on this page shows the starting price for each region and trip length; search your country to see every plan." },
    { q: "What do I need to book travel insurance online?", a: "Each traveller's name, date of birth and passport number as in the passport, your contact details and address in Pakistan, and a nominee with their relationship to you. The CNIC number is optional. You don't upload any documents." },
    { q: "How do I pay and get my policy?", a: "The booking form takes no payment. Your adviser confirms your booking, you pay by bank transfer to the company account or at our DHA Lahore office, and we send you the policy by email and WhatsApp." },
    { q: "Who can be on a family travel insurance plan?", a: "A husband, wife and up to 3 children under 18, for one price. Other adults, including your parents, each need an individual plan." },
    { q: "Do I need extra insurance for Umrah?", a: "The Umrah visa already comes with basic Saudi health insurance, but its limits are low. A separate plan is worth it for elderly pilgrims, families and longer stays." },
    { q: "Is there an age limit for travel insurance?", a: "Travellers up to 65 pay the plan price. From 66, individual plans cost more with age, and travellers over 85 can't be covered. The price shown when you enter the date of birth already includes this." },
    { q: "Can I buy insurance before my visa is approved?", a: "Yes, and for a Schengen visa you have to, because the embassy wants the policy in your file. Before you pay, ask your adviser about the insurer's rules for a refund or a date change if the visa is refused." },
  ],
  general: [
    { q: "What services does {brand} offer?", a: "Customized Umrah packages, domestic and international air tickets, visit visas, visa consultancy, travel insurance, hotel bookings in Makkah, Madinah, Dubai and Istanbul, and tour packages. One adviser handles your booking from quote to return." },
    { q: "How do I book with {brand}?", a: "Send a request from any page: a flight search, a customized Umrah package, a visa, hotel or tour. Your adviser sends a written quote with the price per person and what is included. When you're happy, you pay and we send your tickets, vouchers and visa." },
    { q: "How do I pay?", a: "At our DHA Lahore office or by bank transfer to the company account. We don't take card payments on the website, and we never ask you to pay into a personal account." },
    { q: "How quickly will you reply?", a: "{replyPromise}" },
    { q: "What are your office hours?", a: "{hours}" },
    { q: "Can I book without visiting your office?", a: "Yes. Your adviser sends the quote on WhatsApp, you pay by bank transfer to the company account, and we send your tickets, vouchers and visa on WhatsApp and email." },
    { q: "Are your prices per person?", a: "Yes. Every price is per person and states the room sharing (double, triple or quad) and what is included, including whether flights are in the price." },
    { q: "Do you need my passport and CNIC?", a: "Only when we book. You share copies with your adviser on WhatsApp or at the office; the website never asks you to upload documents or card details. For travel insurance, the booking form asks for passport numbers, because the insurer needs them for the policy." },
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
