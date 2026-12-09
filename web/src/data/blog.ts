/**
 * Blog posts. Plan: at least 4 posts a month, English and Urdu.
 * Each post: unique, useful, with a date. Body is a list of blocks.
 */
export type Block = { h2: string } | { p: string } | { ul: string[] };

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD, first published
  /** YYYY-MM-DD, only after a real change to the body (not a typo or the meta description). Shown as "Updated". */
  updated?: string;
  author: string;
  image: string;
  body: Block[];
  related?: { label: string; href: string }[];
};

export const posts: Post[] = [
  {
    slug: "how-to-book-umrah-from-pakistan",
    title: "How to Book Umrah from Pakistan: A Step-by-Step Guide",
    description: "From choosing your dates and hotels to visas, payment and what to pack: how booking an Umrah package works from Pakistan.",
    date: "2026-11-29",
    author: "Infinite Journey team",
    image: "/images/umrah.jpg",
    related: [{ label: "Umrah packages", href: "/umrah-packages" }, { label: "14 nights Umrah", href: "/umrah-packages/14-nights" }],
    body: [
      { p: "Booking Umrah is simpler when you decide a few things in the right order. This guide follows the same steps our advisers use when they plan a family's trip." },
      { h2: "1. Choose your month" },
      { p: "Your travel month affects the price more than anything else. Ramadan, especially the last ten nights, and the school holidays are the busiest and most expensive times. If your dates are flexible, ask for prices in two or three different weeks." },
      { h2: "2. Decide how many nights" },
      { p: "Most families choose 14 nights, split roughly equally between Makkah and Madinah. Seven nights suits working travellers with little leave; 21 or 28 nights suits older parents who prefer a gentle pace." },
      { h2: "3. Pick a hotel level" },
      { p: "Hotel distance from the Haram matters more than star rating, especially for elderly travellers. Economy hotels are further away and often use a shuttle; standard hotels are usually within walking distance; premium hotels are the closest." },
      { h2: "4. Check what the price includes" },
      { ul: ["Is the price per person, and for which room sharing (double, triple or quad)?", "Are flights included, and with how much baggage?", "Is the visa included?", "Is transport between the airport, Makkah and Madinah included?", "Are meals included?"] },
      { h2: "5. Prepare your documents" },
      { ul: ["Passport valid for at least 6 months", "CNIC copy", "Passport-size photos on a white background", "Meningitis vaccination certificate", "Family registration certificate (FRC) or marriage certificate for families"] },
      { h2: "6. Pay and receive your documents" },
      { p: "With us, you pay a deposit at our DHA Lahore office or by bank transfer, then send documents on WhatsApp. When everything is confirmed, we send your visa, tickets and hotel vouchers on WhatsApp and email." },
      { h2: "Ready to plan?" },
      { p: "Send us your month, number of nights, number of travellers and preferred hotel level on WhatsApp, and your adviser will send a written quote." },
    ],
  },
  {
    slug: "visit-visa-documents-checklist-pakistan",
    title: "Visit Visa Documents Checklist for Pakistani Travellers",
    description: "The documents most embassies ask Pakistani visitors for, from bank statements to sponsor letters, and how to make your visit visa file strong and consistent.",
    date: "2026-11-29",
    author: "Infinite Journey team",
    image: "/images/visa.jpg",
    related: [{ label: "All visa services", href: "/visa" }, { label: "UK visit visa", href: "/visa/uk-visit-visa" }, { label: "Schengen visa", href: "/visa/schengen-visa" }],
    body: [
      { p: "Every country has its own rules, but most visit visa applications from Pakistan are judged on the same questions: who you are, why you are travelling, whether you can pay for the trip, and whether you will come back." },
      { h2: "The basics" },
      { ul: ["Passport valid for at least 6 months, with blank pages, plus old passports", "CNIC copy", "Recent photos that meet the country's size rules", "Completed application form"] },
      { h2: "Proof you can pay" },
      { ul: ["Bank statements, usually for the last 6 months, stamped by the bank", "Explain any large recent deposits with a letter and proof of where the money came from", "If someone else is paying, their statement and a sponsorship letter"] },
      { h2: "Proof you will return" },
      { ul: ["Employment letter stating your job, salary and approved leave", "Or business documents: registration, tax returns (NTN), company bank statements", "Property documents or family ties in Pakistan, if relevant"] },
      { h2: "Your trip" },
      { ul: ["Flight reservation and hotel bookings that match your dates", "A simple day-by-day plan for longer trips", "Invitation letter and host's documents if visiting family", "Travel insurance where required (for example, Schengen)"] },
      { h2: "Common mistakes" },
      { ul: ["Dates that don't match across the form, bookings and leave letter", "Unexplained cash deposits just before applying", "Missing translations of Urdu documents", "Applying too late for busy seasons"] },
      { p: "Our consultancy team reviews files before submission. Send us a message on WhatsApp to start." },
    ],
  },
];

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);
