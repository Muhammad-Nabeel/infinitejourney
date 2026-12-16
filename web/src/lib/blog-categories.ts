/*
 * Blog categories and their hub pages (/blog/category/<key>), as on EasyTrip (travel-app/src/lib/blog-categories.ts):
 * each hub has its own title, description, heading and intro so it is a page in its own right, not a thin filter.
 * A hub is indexed and in the sitemap once it lists at least `categoryIndexMin` posts (the same rule as the
 * flight city hubs). No imports: the admin editor and scripts/check-seo.mts read this file too.
 */

export type BlogCategory = {
  /** Chip and badge text. */
  label: string;
  /** Search title; " | Infinite Journey" is added when it fits in 60 characters. */
  title: string;
  /** Meta description, 120–160 characters. */
  description: string;
  /** The hub's H1. */
  heading: string;
  intro: string;
};

export const blogCategories = {
  umrah: {
    label: "Umrah",
    title: "Umrah Guides: Planning, Hotels & Costs from Pakistan",
    description: "How to plan Umrah from Pakistan: choosing your month and nights, hotels near the Haram, documents, visas and what packages include, from our Lahore advisers.",
    heading: "Umrah guides",
    intro: "Plan your Umrah step by step: when to go, how many nights to book, how far your hotel should be from the Haram, and what to prepare before you fly.",
  },
  visa: {
    label: "Visas",
    title: "Visa Guides for Pakistani Passport Holders",
    description: "Visit visa guides for Pakistani travellers: documents, bank statements, sponsor letters and the mistakes that get files refused, explained by our visa team.",
    heading: "Visa guides",
    intro: "What embassies ask Pakistani visitors for, how to build a consistent file, and how to avoid the mistakes that most often lead to a refusal.",
  },
  flights: {
    label: "Flights",
    title: "Flight Guides: Fares, Baggage & Airlines from Pakistan",
    description: "When to book, which airlines fly from Lahore, Karachi and Islamabad, and how baggage rules change the real price of a ticket. Advice from our ticketing desk.",
    heading: "Flight guides",
    intro: "Advice from our ticketing desk on timing your booking, comparing airlines out of Pakistan, and reading baggage allowances before you pay.",
  },
  hotels: {
    label: "Hotels",
    title: "Hotel Guides: Makkah, Madinah, Dubai & Istanbul",
    description: "Choosing hotels in Makkah, Madinah, Dubai and Istanbul: distance, star rating, room sharing and what changes the price, from travellers booking in Pakistan.",
    heading: "Hotel guides",
    intro: "How to choose a hotel by distance, star rating and room sharing, and what to check in the booking before you pay.",
  },
  destinations: {
    label: "Destinations",
    title: "Destination Guides: Holidays from Pakistan",
    description: "Holiday guides for travellers from Pakistan: Turkey, Dubai, Malaysia, Thailand, Baku and northern Pakistan, with the best months, trip length and visa needs.",
    heading: "Destination guides",
    intro: "Where to go and when: the best months, how many nights to plan and the visa you need for the trips our travellers book most.",
  },
  tips: {
    label: "Travel tips",
    title: "Travel Tips for Pakistani Travellers",
    description: "Practical travel tips for travellers from Pakistan: packing lists, travel money, insurance and the checks to make before you pay for any trip or ticket.",
    heading: "Travel tips",
    intro: "Short, practical advice that saves time and money: what to pack, how to carry money abroad and what to check before you pay.",
  },
  news: {
    label: "News",
    title: "Travel News: Visa Rules, Airlines & Umrah Updates",
    description: "Changes that affect travellers from Pakistan: Saudi visa and Umrah rules, new airline routes and visa updates, explained in plain language by our team.",
    heading: "Travel news",
    intro: "Changes to visa rules, airline routes and Umrah regulations that affect your plans, explained in plain language.",
  },
} as const satisfies Record<string, BlogCategory>;

export type BlogCategoryKey = keyof typeof blogCategories;

export const blogCategoryKeys = Object.keys(blogCategories) as BlogCategoryKey[];

export const isBlogCategory = (v: unknown): v is BlogCategoryKey => typeof v === "string" && Object.hasOwn(blogCategories, v);

export const categoryLabel = (key: string) => (isBlogCategory(key) ? blogCategories[key].label : key);

export const categoryPath = (key: string) => `/blog/category/${key}`;

/** A hub with fewer posts than this is noindex and left out of the sitemap. */
export const categoryIndexMin = 3;
