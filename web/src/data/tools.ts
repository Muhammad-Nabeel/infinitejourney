import type { IconName } from "@/components/ij/cards";

/** The free tools (/tools/<slug>): the tool cards, the tool pages and the sitemap. */
export const toolList: { slug: string; icon: IconName; title: string; text: string }[] = [
  { slug: "pnr-converter", icon: "tickets", title: "PNR Converter", text: "Paste a booking (PNR) and get a clean, readable itinerary to share on WhatsApp." },
  { slug: "umrah-cost-calculator", icon: "calculator", title: "Umrah cost calculator", text: "Estimate your Umrah cost by nights, travellers and hotel level." },
  { slug: "visa-checker", icon: "visa", title: "Visa checker", text: "Pick a country to see documents, steps and how we help." },
  { slug: "baggage-allowance", icon: "baggage", title: "Baggage allowance by airline", text: "What to check before you pack, and how to confirm yours with us." },
];
