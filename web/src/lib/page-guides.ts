import "server-only";
import { guidePages, normalizeGuide, type AutoSource, type GuideBlock, type GuideKey, type PageGuide } from "./page-guide-blocks";
import { readSetting, settingTag, writeSetting } from "./site-settings";

/*
 * The sections of each hub page, edited in Admin → Page Content
 * (Supabase site_settings row 'page_guides'). The defaults below match the pages as they were built in
 * code, so a page looks the same until its guide is saved once. Each saved page replaces its default whole.
 */

const auto = (id: string, source: AutoSource, title = "", text = ""): GuideBlock => ({ id, type: "auto", source, title, text, hidden: false });

/** A short untitled paragraph under the banner: what the page offers, in the words people search with. */
const intro = (...paragraphs: string[]): GuideBlock => ({ id: "intro", type: "text", title: "", text: paragraphs.join("\n\n"), hidden: false });

const hotel = (name: string, image: string, summary: string, tips: string[]) => ({
  title: `Hotels in ${name}`,
  text: [summary, tips.map((x) => `- ${x}`).join("\n")].join("\n\n"),
  image,
  alt: `Hotels in ${name}`,
});

export const defaultGuides: Record<GuideKey, PageGuide> = {
  umrah: {
    blocks: [
      intro(
        "{brand} arranges Umrah packages from Pakistan for families, couples and groups, with departures from Lahore, Karachi and Islamabad. Our standard packages include the Umrah visa, return flights, hotels in Makkah and Madinah, and airport and intercity transport, and your written quote lists exactly what is included.",
        "Choose a hotel level below, or tell us your dates, number of nights and room sharing, and your adviser in {city} builds the package for you. Every price is per person.",
      ),
      auto("packages", "umrah-tiers"),
      auto("hajj", "umrah-hajj-heritage", "Hajj and Islamic heritage tours"),
      auto("find", "umrah-finder", "Find your Umrah package"),
      auto("quote", "umrah-quote"),
      {
        id: "transport",
        type: "cards",
        title: "Transport in Saudi Arabia",
        text: "",
        hidden: false,
        columns: 2,
        items: [
          { title: "Road transport (included)", text: "Our packages include airport transfers and the Makkah–Madinah journey by road. Private car or family van upgrades are available.", image: "", alt: "" },
          { title: "Haramain high-speed train (optional)", text: "The train links Makkah, Jeddah airport and Madinah. We can book seats for your group at extra cost.", image: "", alt: "" },
        ],
      },
      auto("how-to-book", "how-to-book"),
    ],
  },
  flights: {
    blocks: [
      intro(
        "{brand} books domestic and international air tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Jeddah, London and more. Tell us your route, dates and number of travellers: we compare airlines and send you fares per person on WhatsApp, with the baggage allowance and the change and cancellation rules in writing before you pay.",
      ),
      auto("routes", "flight-routes"),
      auto("from-city", "flight-hubs", "Flights by departure city"),
      auto(
        "insurance",
        "insurance-quote",
        "Travel insurance",
        "Add travel medical insurance to your flight, visa or Umrah booking. It is required for Schengen visas and strongly recommended for every trip. We arrange cover for the exact dates of your trip, and you pay with your ticket.",
      ),
      auto("airlines", "airline-logos"),
    ],
  },
  hotels: {
    blocks: [
      intro(
        "{brand} books hotels in Makkah, Madinah, Dubai and Istanbul for travellers from Pakistan, on their own or with your flights, visa and transport. Tell us your city, dates, number of rooms and budget, and we compare hotels and send you the rates on WhatsApp. Your quote states each hotel's location, room type and whether breakfast is included.",
      ),
      {
        id: "cities",
        type: "cards",
        title: "",
        text: "",
        hidden: false,
        columns: 2,
        items: [
          hotel("Makkah", "/images/umrah.jpg", "Hotels from economy options with a shuttle to 5-star towers overlooking the Haram.", [
            "Distance to the Haram matters more than stars for older travellers",
            "Ask whether the hotel runs a shuttle and at what times",
            "Ramadan and Hajj rates are much higher; book early",
          ]),
          hotel("Madinah", "/images/hajj.jpg", "Hotels close to Masjid an-Nabawi, from simple rooms to 5-star hotels on the central area.", [
            "Central-area hotels are walking distance to the Prophet's Mosque",
            "Many hotels include breakfast; check your quote",
            "Ask for a room on a lower floor if lifts are busy at prayer times",
          ]),
          hotel("Dubai", "/images/dubai.jpg", "City, beach and family hotels in Deira, Downtown, Marina and Jumeirah.", [
            "Deira and Bur Dubai are budget-friendly and close to the old souks",
            "Downtown is best for the Burj Khalifa and Dubai Mall",
            "Most hotels charge a small tourism fee per night, paid at check-in",
          ]),
          hotel("Istanbul", "/images/turkey.jpg", "Hotels in Sultanahmet, Taksim and along the Bosphorus.", [
            "Sultanahmet is walking distance to the Blue Mosque and Hagia Sophia",
            "Taksim suits shopping and nightlife",
            "Ask about airport transfer: Istanbul Airport is far from the centre",
          ]),
        ],
      },
    ],
  },
  visa: {
    blocks: [
      intro(
        "{brand} helps Pakistani passport holders apply for visit visas to Dubai, Saudi Arabia, the UK, the Schengen area, Turkey, Malaysia, Thailand, Canada, Australia, Japan and more. Each country page lists the documents and the steps.",
        "Visa decisions are made by the embassy or immigration authority, not by travel agents. We prepare a complete, consistent application and confirm the current fee and processing time before you apply, but we never promise an approval.",
      ),
      auto("countries", "visa-countries"),
    ],
  },
  tours: {
    blocks: [
      intro(
        "{brand} arranges tour packages from Pakistan, each with a day-by-day plan, hotels and a clear list of what is included. Choose an international tour to Turkey, Uzbekistan, Dubai, Thailand, Malaysia, Singapore, the UK, Canada, Australia or Baku, or a trip to Hunza, Skardu, Swat and the rest of northern Pakistan. For international tours we can arrange the visit visa with your booking.",
      ),
      auto("international", "tours-international", "International tours"),
      auto("pakistan", "tours-pakistan", "Northern Pakistan"),
    ],
  },
  consultancy: {
    blocks: [
      intro(
        "Visa consultancy from our office in DHA Lahore for UK, Canada, Schengen, Australia, Japan and Turkey visit visas. For these visas the documents, your finances and your travel plan decide the outcome, so we review your situation first and tell you honestly where your application is strong and where it needs work.",
      ),
      auto(
        "book",
        "consultancy-form",
        "What we do",
        [
          "- A first review of your case on WhatsApp or at our office",
          "- A personal document checklist for your situation",
          "- Cover letter, travel plan, and flight and hotel reservations that match",
          "- Online form filling and appointment booking",
          "- A final check of the whole file before you submit",
          "",
          "No one can guarantee a visa: the embassy decides. What we can do is make sure your application is complete, honest and well presented.",
        ].join("\n"),
      ),
      auto("countries", "consultancy-countries", "Countries"),
    ],
  },
  deals: { blocks: [auto("deals", "deals")] },
};

export const pageGuidesTag = settingTag("page_guides");

export async function getPageGuides({ fresh = false } = {}): Promise<Record<GuideKey, PageGuide>> {
  const saved = (await readSetting<Record<GuideKey, PageGuide>>("page_guides", { fresh })) ?? {};
  return Object.fromEntries(guidePages.map(({ key }) => [key, normalizeGuide(key, saved[key], defaultGuides[key])])) as Record<GuideKey, PageGuide>;
}

export const getPageGuide = async (key: GuideKey) => (await getPageGuides())[key];

export const savePageGuides = (value: Partial<Record<GuideKey, PageGuide>>) => writeSetting("page_guides", value);
