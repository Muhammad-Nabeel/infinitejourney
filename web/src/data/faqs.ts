import { site } from "@/lib/site";
import type { Contact } from "@/lib/contact-info";

/** Homepage FAQ (also output as FAQPage schema). Office hours and address come from admin Contact Details. */
export const homeFaqs = (c: Contact) => [
  { q: "How do I book with Infinite Journey?", a: "Use the search box or the WhatsApp button on any package. Your adviser sends a written quote with the price per person and what is included. When you're happy, you pay and we send your tickets, vouchers and visa." },
  { q: "How do I pay?", a: "At our DHA Lahore office or by bank transfer to the company account. We don't take card payments on the website, and we never ask you to pay into a personal account." },
  { q: "How quickly will you reply?", a: `${site.replyPromise} Office hours: ${c.hours.display}` },
  { q: "Are your prices per person?", a: "Yes. Every price is per person and states the room sharing (double, triple or quad) and what is included, including whether flights are in the price." },
  { q: "Do you need my passport and CNIC?", a: "Only when we book, and you share them with your adviser on WhatsApp or at the office. The website never asks you to upload documents or card details." },
  { q: "Can I change or cancel a booking?", a: "Yes, according to the airline's and hotel's rules. We tell you the change and cancellation rules in writing before you pay. See our Refund & Cancellation Policy." },
  { q: "Where is your office?", a: `${c.address.street}, ${c.address.city}. You're welcome to visit during office hours.` },
];
