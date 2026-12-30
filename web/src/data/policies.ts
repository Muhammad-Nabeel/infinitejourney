/**
 * Policy pages. DRAFTS: the plan requires a lawyer to review these before launch.
 * Timelines marked "your adviser confirms" are deliberately not fixed numbers
 * until the business decides them.
 */
import { site } from "@/lib/site";
import type { Block } from "@/lib/plain-text";

export type Policy = { slug: string; title: string; description: string; body: Block[] };

/*
 * {phone}, {email} and {address} are filled in from admin Contact Details when the page is built (tokens.ts).
 * These are the defaults; Admin → Page Content → Site pages edits the live text (site-pages.ts).
 */
const contact: Block = { p: "Questions: call {phone}, email {email}, or visit us at {address}." };


export const policies: Policy[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    description: "How Infinite Journey collects, uses, stores and protects the personal details you share on our website, on WhatsApp and at our Lahore office.",
    body: [
      { p: `This policy explains what information ${site.name} ("we") collects when you use this website, message us on WhatsApp or visit our office, and how we use it.` },
      { h2: "What we collect" },
      { ul: [
        "Enquiry details: your name, phone number and, if you give it, your email address.",
        "Travel details you enter in search, quote and Umrah request forms, such as route, dates, nights, travellers, hotel preferences and budget, and the page you sent them from.",
        "Travel insurance bookings: each traveller's name, date of birth, passport number and, if you give it, CNIC number, and your address in Pakistan and your nominee. The insurance company needs these to issue a policy.",
        "Messages you write in the contact form or send us on WhatsApp.",
        "Your email or phone number if you sign up for fare alerts.",
        "Website usage data from analytics tools (see Cookies below).",
      ] },
      { p: "We never take card details on this website, and we never ask you to upload passport scans or CNIC copies here. When a booking needs copies of documents, you share them with your adviser on WhatsApp or at our office." },
      { h2: "How we use it" },
      { ul: ["To reply to your enquiry and send quotes.", "To make the bookings you ask for with airlines, hotels, embassies and Umrah service providers.", "To arrange the travel insurance you book. The passport and CNIC numbers, dates of birth, address and nominee you enter in the insurance form are used only for your policy.", "To send fare alerts and offers, only if you asked for them. You can unsubscribe at any time.", "To understand which pages are useful so we can improve the website."] },
      { p: "We do not sell your information. The personal details in an insurance booking can be opened only by our staff; they are not copied into our alert emails." },
      { h2: "Who we share it with" },
      { ul: ["Travel suppliers (airlines, hotels, visa and Umrah service providers) when needed for a booking you asked for.", "The insurance company that issues your travel insurance policy.", "Our service providers: website hosting, our enquiry database, email delivery, and WhatsApp (Meta) when you choose to contact us there.", "Government authorities, when the law requires it."] },
      { h2: "Cookies and analytics" },
      { p: "See our Cookie Policy for the analytics tools we use and how to opt out." },
      { h2: "How long we keep it" },
      { p: "We keep enquiry, insurance and booking records for as long as needed to serve you and to meet legal and accounting requirements, then delete them." },
      { h2: "Your choices" },
      { p: "You can ask us to show, correct or delete the information we hold about you." },
      contact,
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    description: "Booking terms for flights, visas, hotels, Umrah packages, insurance and tours arranged by Infinite Journey: quotes, payment, documents, changes and refunds.",
    body: [
      { p: `These terms apply to flights, visas, hotels, Umrah packages, travel insurance and tours arranged by ${site.name}, {address}. By confirming a booking with us, you agree to them.` },
      { h2: "1. Our role" },
      { p: "We act as a travel agent. Flights, hotels, transport, visas and insurance policies are provided by airlines, hotels, transport companies, government authorities and insurance companies, and their own rules also apply to your booking." },
      { h2: "2. Quotes and prices" },
      { ul: ["Prices are per person unless the quote says otherwise, and state the room sharing (double, triple or quad), what is included, and whether tickets are included.", "A quote is not a booking. Fares and hotel rates can change until the ticket is issued or the room is confirmed.", "Prices can change because of airline fare changes, taxes, exchange rates or government fees. We tell you before you pay."] },
      { h2: "3. Payment" },
      { p: "You can pay at our DHA Lahore office or by bank transfer to the company account. We do not take card payments on this website. A booking is confirmed only after we receive payment, or the agreed deposit, and send you a written confirmation." },
      { h2: "4. Your documents" },
      { ul: ["You are responsible for a valid passport (usually at least 6 months' validity), visas and health requirements for your trip.", "Names on bookings must match your passport exactly. Name changes may cost extra or may not be possible.", "Share copies of documents with your adviser on WhatsApp or at our office; this website never asks you to upload them. The travel insurance form asks only for the numbers and details the insurer needs, so enter them exactly as in the passport."] },
      { h2: "5. Visas" },
      { p: "Visa decisions are made by the embassy or authority concerned, not by us. We cannot guarantee approval or processing times. Visa and service fees are usually not refundable if a visa is refused." },
      { h2: "6. Changes, cancellations and refunds" },
      { p: "See our Refund & Cancellation Policy." },
      { h2: "7. Events outside our control" },
      { p: "We are not responsible for delays, cancellations or losses caused by airlines, hotels, authorities, weather, illness, strikes or other events outside our control. We will still help you rearrange your plans." },
      { h2: "8. Law" },
      { p: "These terms are governed by the laws of Pakistan. Disputes will be handled by the courts of Lahore." },
      contact,
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund & Cancellation Policy",
    description: "How changes, cancellations and refunds work for air tickets, hotels, visas, Umrah packages and tours booked with Infinite Journey.",
    body: [
      { p: "Most of what we book is provided by airlines, hotels and authorities, so their rules decide what can be refunded. We explain the rules of your fare and hotel in writing before you pay." },
      { h2: "Air tickets" },
      { ul: ["Each fare has its own change and cancellation rules and penalties, set by the airline. We tell you these with your quote.", "Non-refundable fares cannot be refunded, although airport taxes may sometimes be returned.", "Refundable fares are refunded after the airline returns the money to us, less the airline penalty and our stated service fee. Airlines take different lengths of time; your adviser tells you the expected timeline for your airline.", "No-shows (not boarding without cancelling) usually lose most or all of the fare."] },
      { h2: "Hotels" },
      { ul: ["Free-cancellation deadlines and penalties depend on the hotel and season. Ramadan and Hajj bookings are often non-refundable.", "We tell you the hotel's cancellation deadline in writing."] },
      { h2: "Visas" },
      { p: "Visa fees and our service fee are not refundable once the application has been submitted, including if the visa is refused." },
      { h2: "Umrah packages and tours" },
      { p: "Each part of a package (flights, visa, hotels, transport) follows its own supplier rules. Before you pay, we give you a written breakdown of what is refundable and by when. See also our Umrah Terms." },
      { h2: "How to request a refund or change" },
      { ul: ["Message your adviser on WhatsApp or visit our office, with your booking reference.", "We confirm the penalty and the amount you will receive before we cancel anything.", "Refunds are paid by bank transfer to the person who paid, or in cash at our office."] },
      contact,
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    description: "The cookies and analytics tools used on the Infinite Journey website, what each one does, and how to turn them off or clear them in your browser.",
    body: [
      { p: "Cookies are small files stored by your browser. We use them only to make the website work and to understand how it is used." },
      { h2: "Cookies we use" },
      { ul: [
        "Necessary: your chosen currency is remembered in your browser so prices show the way you prefer.",
        "Analytics (when enabled): Google Analytics 4 and Microsoft Clarity help us see which pages are useful and where visitors get stuck.",
        "Advertising (when enabled): the Meta Pixel measures whether our Facebook and Instagram ads lead to enquiries.",
        "Ad clicks: if you reach us from an ad or a campaign link, we remember its Google click ID and campaign name for 90 days and save them with any request you send, so we know which ads work.",
        "Embedded content: Google Maps and YouTube videos may set their own cookies when they load.",
      ] },
      { h2: "Your choices" },
      { p: "You can block or delete cookies in your browser settings. The website still works without analytics cookies." },
      contact,
    ],
  },
  {
    slug: "umrah-terms",
    title: "Umrah Terms",
    description: "Terms for Umrah packages booked with Infinite Journey: Umrah visas, Saudi rule changes, hotels in Makkah and Madinah, transport, payment and refunds.",
    body: [
      { p: "These terms apply to Umrah packages, in addition to our general Terms & Conditions." },
      { h2: "Visas and Saudi rules" },
      { ul: [
        "Umrah visas are issued by the Kingdom of Saudi Arabia. We cannot guarantee approval or timing.",
        "Saudi rules (for example on visa types, age limits, women travelling without a mahram, vaccinations or permit apps) can change at short notice. We confirm the rules that apply when you book and tell you about changes we learn of.",
        "If a visa is refused, the visa fee and our service fee are not refundable. Other parts of the package are refunded according to each supplier's rules.",
        "If a rule change stops your trip, we help you rebook or recover what suppliers refund.",
      ] },
      { h2: "Hotels" },
      { ul: ["Your quote names the hotels and the room sharing. Distances to the Haram are approximate walking distances.", "If a named hotel becomes unavailable, we offer one of the same or a higher category."] },
      { h2: "Transport" },
      { p: "Transport included in your package is listed in your quote. Train tickets on the Haramain railway are extra unless stated." },
      { h2: "Health" },
      { p: "Travellers must meet Saudi health requirements, such as the meningitis vaccination. Please tell us about any mobility needs so we can plan hotels and transport." },
      contact,
    ],
  },
];

export const policyBySlug = (slug: string) => policies.find((p) => p.slug === slug);
