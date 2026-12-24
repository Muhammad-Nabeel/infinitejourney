import "server-only";
import { guidePages, normalizeGuide, type AutoSource, type GuideBlock, type GuideKey, type PageGuide } from "./page-guide-blocks";
import { readSetting, settingTag, writeSetting } from "./site-settings";

/*
 * The sections of each hub page, edited in Admin → Page Content
 * (Supabase site_settings row 'page_guides'). The defaults below match the pages as they were built in
 * code, so a page looks the same until its guide is saved once. Each saved page replaces its default whole.
 */

const auto = (id: string, source: AutoSource, title = "", text = ""): GuideBlock => ({ id, type: "auto", source, title, text, hidden: false });

/** The first section under the banner: what the page offers, in the words people search with. */
const intro = (title: string, ...paragraphs: string[]): GuideBlock => ({ id: "intro", type: "text", title, text: paragraphs.join("\n\n"), hidden: false });

const hotel = (name: string, image: string, summary: string, tips: string[]) => ({
  title: `Hotels in ${name}`,
  text: [summary, tips.map((x) => `- ${x}`).join("\n")].join("\n\n"),
  image,
  alt: `Hotels in ${name}`,
});

type Link = { href: string; title: string; text: string };

/** The "Plan the rest of your trip" cards at the foot of each page: internal links to the other services. */
const related = (...items: Link[]): GuideBlock => ({ id: "related", type: "links", title: "Plan the rest of your trip", text: "", hidden: false, style: "cards", items });

const go = {
  umrah: { href: "/umrah-packages", title: "Umrah packages", text: "Visa, flights, hotels near the Haram and transport, priced per person." },
  flights: { href: "/flights", title: "Flights from Pakistan", text: "Domestic and international air tickets compared across airlines." },
  hotels: { href: "/hotels", title: "Hotels", text: "Makkah, Madinah, Dubai and Istanbul hotels at quoted rates." },
  visa: { href: "/visa", title: "Visit visas", text: "Documents and steps by country for Pakistani passport holders." },
  consultancy: { href: "/consultancy", title: "Visa consultancy", text: "A full file review for UK, Canada, Schengen, Australia and Japan." },
  tours: { href: "/tours", title: "Tour packages", text: "Day-by-day tours abroad and in northern Pakistan." },
  insurance: { href: "/travel-insurance", title: "Travel insurance", text: "Medical cover for the exact dates of your trip." },
  deals: { href: "/deals", title: "Deals and group departures", text: "Group Umrah dates and seasonal fares with seats left." },
} satisfies Record<string, Link>;

const checklist = (id: string, title: string, text: string, items: string[]): GuideBlock => ({ id, type: "checklist", title, text, hidden: false, items });
const prose = (id: string, title: string, ...paragraphs: string[]): GuideBlock => ({ id, type: "text", title, text: paragraphs.join("\n\n"), hidden: false });
const cards = (id: string, title: string, intro: string, columns: 2 | 3 | 4, items: [string, string][]): GuideBlock => ({
  id,
  type: "cards",
  title,
  text: intro,
  hidden: false,
  columns,
  items: items.map(([t, x]) => ({ title: t, text: x, image: "", alt: "" })),
});

export const defaultGuides: Record<GuideKey, PageGuide> = {
  umrah: {
    blocks: [
      intro(
        "{brand}: your Umrah travel agent in Lahore",
        "{brand} arranges Umrah packages from Pakistan for families, couples and groups, with departures from Lahore, Karachi and Islamabad. Every package includes the Umrah visa. We add return flights, hotels in Makkah and Madinah, and transport for your dates, and your written quote lists exactly what is included.",
        "The prices below are per person, by length of stay, with the visa included. They do not include flights or hotels: ask for a quote with your dates and room sharing, and your adviser in {city} sends you the full price.",
      ),
      auto("packages", "umrah-tiers"),
      cards("why-us", "Why book your Umrah with {brand}", "One adviser plans your Umrah from the first quote to your return flight, so you always know who to call.", 3, [
        ["Everything in one quote", "Umrah visa, return flights, Makkah and Madinah hotels and transport, with the price per person and the room sharing in writing."],
        ["Hotels you can check", "Your quote names each hotel and its distance from the Haram or Masjid an-Nabawi, so you can look it up before you pay."],
        ["Family and group bookings", "Parents, children and elderly travellers on one booking, with rooms and seats kept together and wheelchair help arranged on request."],
        ["Departures from your city", "Flights from Lahore, Karachi, Islamabad and other cities, direct or via the Gulf, matched to your Umrah dates."],
        ["Help on WhatsApp", "Questions before you go and during your trip answered by your adviser on WhatsApp. {replyPromise}"],
        ["Pay at our office or by bank", "Pay at our DHA Lahore office or by bank transfer to the company account, never into a personal account."],
      ]),
      auto("hajj", "umrah-hajj-heritage", "Hajj and Islamic heritage tours"),
      auto("find", "umrah-finder", "Find your Umrah package"),
      checklist("documents", "Documents for an Umrah visa from Pakistan", "Share copies with your adviser on WhatsApp or bring them to our office. We confirm the current requirements when you book, as Saudi rules can change.", [
        "Passport valid for at least 6 months from your travel date",
        "Recent passport-size photo with a white background; for women, a photo with hijab",
        "CNIC copy, or B-Form for children",
        "Meningitis (ACWY) vaccination certificate", "Confirmed air ticket, which is needed for visa approval",
        "Family registration or marriage certificate for families travelling together",
        "Polio vaccination certificate, which travellers leaving Pakistan may be asked for",
      ]),
      prose(
        "best-time",
        "Best time to perform Umrah from Pakistan",
        "Umrah can be performed all year except during the Hajj days. Ramadan, especially the last ten nights, and the school holidays in December and summer are the busiest times: hotels near the Haram sell out early and prices are highest, so book two to three months ahead.",
        "For lower prices and calmer prayers in the Haram, travel outside Ramadan and the school holidays. Tell us your preferred month and we compare hotel availability for your dates.",
        "Planning a short trip? A 7 or 10-night Umrah usually splits the nights between Makkah and Madinah. Use our Umrah cost calculator for a first estimate, then ask your adviser for the exact price.",
      ),
      auto("quote", "umrah-quote"),
      {
        id: "transport",
        type: "cards",
        title: "Transport in Saudi Arabia",
        text: "",
        hidden: false,
        columns: 2,
        items: [
          { title: "Road transport", text: "We add airport transfers and the Makkah–Madinah journey by road to your quote. The first leg has to be booked through the Saudi Umrah company (Shirka). Private car or family van upgrades are available.", image: "", alt: "" },
          { title: "Haramain high-speed train (optional)", text: "The train links Makkah, Jeddah airport and Madinah. We can book seats for your group at extra cost.", image: "", alt: "" },
        ],
      },
      auto("how-to-book", "how-to-book"),
      related(
        { href: "/tools/umrah-cost-calculator", title: "Umrah cost calculator", text: "Estimate your Umrah cost by travellers, nights and hotel level." },
        { href: "/blog/how-to-book-umrah-from-pakistan", title: "How to book Umrah from Pakistan", text: "Our step-by-step guide, from documents to departure." },
        { href: "/umrah-packages/ramadan", title: "Ramadan Umrah", text: "Dates, hotels and prices for Umrah in Ramadan." },
        go.hotels,
        go.flights,
        go.deals,
      ),
    ],
  },
  flights: {
    blocks: [
      intro(
        "{brand}: your flight booking partner in Pakistan",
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
      cards("why-us", "Why book your air tickets with {brand}", "We compare airlines for your dates and tell you the fare rules before you pay, so there are no surprises at the airport.", 3, [
        ["Fares compared for you", "We check the airlines on your route, including direct and connecting flights, and send you the best options per person on WhatsApp."],
        ["Baggage and fare rules in writing", "Checked and hand baggage, and the change and cancellation rules, confirmed in writing before you pay."],
        ["Umrah and group tickets", "Seats for families and groups on one booking, with Jeddah and Madinah flights matched to your Umrah dates."],
        ["Multi-city and open-jaw trips", "Fly into one city and home from another, such as Lahore to London returning from Manchester, priced as one ticket where that is cheaper."],
        ["Changes after you book", "Need a new date or a name correction? We contact the airline for you and tell you the charge before anything is changed."],
        ["Pay at our office or by bank", "Pay at our DHA Lahore office or by bank transfer to the company account. We never take card details on the website."],
      ]),
      prose(
        "airports",
        "Domestic and international flights from Pakistan",
        "International flights leave from Lahore (LHE), Karachi (KHI), Islamabad (ISB), Multan (MUX), Peshawar (PEW), Sialkot (SKT) and Faisalabad (LYP). Gulf and Turkish carriers connect through Dubai, Abu Dhabi, Doha, Muscat and Istanbul to the UK, Europe, North America and the Far East, while PIA, Saudia and others fly direct to Jeddah and Madinah for Umrah.",
        "Domestic flights link Karachi, Lahore and Islamabad with Peshawar, Quetta, Multan, Skardu, Gilgit and other cities on PIA, airblue, AirSial, Fly Jinnah and Serene Air. Carry your original CNIC, or a B-Form for children, to check in, and reach the airport at least 90 minutes before departure.",
        "Fares rise as seats sell, especially around Eid, Ramadan, the summer holidays and December. For these dates book a few weeks ahead; for Umrah and family trips, book earlier still.",
      ),
      checklist("documents", "Documents for international flights from Pakistan", "Airlines check these at the counter in Pakistan before you board. Entry rules change, so we confirm them for your destination when you book.", [
        "Passport valid for at least 6 months after your return",
        "Visa or e-visa for your destination, and for any transit country that needs one",
        "Return or onward ticket",
        "Polio vaccination certificate, which travellers leaving Pakistan may be asked for",
        "Protector stamp from the Bureau of Emigration if you travel on a work visa",
        "Travel insurance and hotel booking if your visa requires them",
      ]),
      related(go.umrah, go.visa, go.hotels, go.tours, { href: "/tools/baggage-allowance", title: "Baggage allowance by airline", text: "How checked and cabin baggage works on flights from Pakistan." }, { href: "/tools/pnr-converter", title: "PNR converter", text: "Turn a booking into a clean itinerary to share on WhatsApp." }),
    ],
  },
  hotels: {
    blocks: [
      intro(
        "Hotel booking from Pakistan with {brand}",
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
      cards("choose", "How to choose the right hotel", "", 3, [
        ["Location first", "In Makkah and Madinah, walking distance to the Haram matters more than stars. Elsewhere, stay near the places you will visit most."],
        ["Room type and sharing", "Double, triple and quad rooms are priced differently. Families often save with a quad room or two connecting rooms."],
        ["Meals", "Room only, breakfast or half board. Your quote says what is included for each hotel."],
        ["Cancellation terms", "Some rates are non-refundable. We tell you the cancellation deadline in writing before you pay."],
        ["Season and events", "Ramadan, Hajj, school holidays and big events in Dubai and Istanbul push rates up. Book early for these dates."],
        ["Shuttle and transfers", "Ask whether the hotel runs a Haram shuttle or an airport transfer, and at what times."],
      ]),
      prose(
        "makkah-madinah",
        "Hotels in Makkah and Madinah for Umrah",
        "In Makkah, the hotels around the Clock Tower and on Ibrahim Al Khalil Street are a few minutes' walk from the Masjid al-Haram, while hotels further out, such as in Aziziyah, cost less and usually run a shuttle. In Madinah, hotels in the central area around Masjid an-Nabawi are walking distance from the Prophet's Mosque.",
        "We book Makkah and Madinah hotels on their own or as part of an Umrah package with your visa, flights and transport. Your quote names the hotel, the room type and its distance from the Haram, so you can compare before you pay.",
      ),
      checklist("quote", "What to tell us for a hotel quote", "Send these with the search form on this page and your adviser replies with hotel options and rates. {replyPromise}", [
        "City, and the area you prefer if you have one",
        "Check-in and check-out dates",
        "Number of rooms, adults and children (with ages)",
        "Room type: double, triple or quad",
        "Budget per night, or the hotel level you want",
        "Whether you need breakfast, a Haram shuttle or an airport transfer",
      ]),
      related(go.umrah, go.flights, go.visa, go.tours, go.insurance, go.deals),
    ],
  },
  visa: {
    blocks: [
      intro(
        "Visit visa help for Pakistani passport holders",
        "{brand} helps Pakistani passport holders apply for visit visas to Dubai, Saudi Arabia, the UK, the Schengen area, Turkey, Malaysia, Thailand, Canada, Australia, Japan and more. Each country page lists the documents and the steps.",
        "Visa decisions are made by the embassy or immigration authority, not by travel agents. We prepare a complete, consistent application and confirm the current fee and processing time before you apply, but we never promise an approval.",
      ),
      auto("countries", "visa-countries"),
      cards("how-we-help", "How our visa team helps", "Many visit visa refusals come down to missing or inconsistent documents. We check your file against the current requirements before anything is submitted, so you apply once, with the right papers.", 4, [
        ["Document check", "We review your passport, photos, bank statement and supporting letters and tell you exactly what is missing."],
        ["Forms and appointments", "We fill in the online form and book your appointment at the visa application centre where one is needed."],
        ["Flight and hotel reservations", "Reservations that match your travel plan, and the confirmed tickets and hotels once your visa is approved."],
        ["Updates on WhatsApp", "Your adviser tells you the current fee and processing time and keeps you updated until a decision."],
      ]),
      checklist("documents", "Documents most visit visas from Pakistan need", "Each country page lists its own documents. These are the ones almost every embassy asks for.", [
        "Passport valid for at least 6 months, with blank pages, and your old passports",
        "Recent photos to the embassy's size and background",
        "CNIC and family registration certificate (FRC) where asked",
        "Personal bank statement for the last 6 months, with a bank letter",
        "Employment letter, or business registration and tax returns",
        "Travel insurance for Schengen and some other visas",
        "Flight and hotel reservations matching your travel dates",
        "Invitation letter if you are visiting family or friends",
      ]),
      prose(
        "e-visa",
        "E-visas and embassy visas",
        "Some visas, such as Dubai, Malaysia and Azerbaijan, are applied for online and issued as an e-visa you print and carry. Others, such as the UK, Schengen, Canada, Australia and Japan, need a full file and often biometrics at a visa application centre, and the decision depends on your finances, your ties to Pakistan and your travel history.",
        "For these embassy visas, our visa consultancy service reviews your case first and tells you honestly where your application is strong and where it needs work. You can also use our visa checker to see the documents for each country.",
      ),
      related(
        go.consultancy,
        { href: "/tools/visa-checker", title: "Visa checker", text: "Pick a country to see the documents and steps for Pakistani passports." },
        { href: "/blog/visit-visa-documents-checklist-pakistan", title: "Visit visa documents checklist", text: "What to prepare before you apply from Pakistan." },
        go.flights,
        go.hotels,
        go.insurance,
      ),
    ],
  },
  tours: {
    blocks: [
      intro(
        "Holiday and tour packages from Pakistan",
        "{brand} arranges tour packages from Pakistan, each with a day-by-day plan, hotels and a clear list of what is included. Choose an international tour to Turkey, Uzbekistan, Dubai, Thailand, Malaysia, Singapore, the UK, Canada, Australia or Baku, or a trip to Hunza, Skardu, Swat and the rest of northern Pakistan. For international tours we can arrange the visit visa with your booking.",
      ),
      auto("international", "tours-international", "International tours"),
      auto("pakistan", "tours-pakistan", "Northern Pakistan"),
      cards("why-us", "Why book a tour package with {brand}", "", 3, [
        ["A plan for every day", "Each tour has a day-by-day plan with the hotels, sightseeing and transfers, so you know what you are paying for."],
        ["Visa arranged with your tour", "For international tours we prepare your visit visa application alongside the booking."],
        ["Flights from your city", "Add return flights from Lahore, Karachi or Islamabad, or book the land package only."],
        ["Family, honeymoon and group trips", "Private tours for your family or group, with the days, hotels and pace changed to suit you."],
        ["Clear inclusions", "Every tour lists what is included and what is not, and your written quote confirms it before you pay."],
        ["One adviser on WhatsApp", "The same adviser handles your quote, booking and questions while you travel."],
      ]),
      prose(
        "northern-pakistan",
        "Best time to visit northern Pakistan",
        "Hunza, Skardu, Fairy Meadows, Naran Kaghan and the Neelum Valley are at their best from May to October, when the roads are open and the valleys are green. Spring blossom in Hunza comes in April, and autumn colours from October. Babusar Pass on the Naran route is usually open only in summer, and roads can close after heavy rain or snow, so we confirm conditions before you travel.",
        "Swat is reachable for most of the year. In winter, Malam Jabba is the place for snow and skiing.",
      ),
      related(go.visa, go.flights, go.hotels, go.umrah, go.insurance, go.deals),
    ],
  },
  consultancy: {
    blocks: [
      intro(
        "Visa consultants in Lahore for visit visas",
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
      cards("refusals", "Common reasons visit visas are refused", "Refusal letters from the UK, Schengen and Canadian embassies often give the same few reasons. We check for each of them before you apply.", 3, [
        ["Unclear finances", "Large deposits just before applying, or a balance that does not match your income, raise questions. Your statement should show steady savings."],
        ["Weak ties to Pakistan", "Your job, business, property and family here show you will return. Letters and documents should prove them."],
        ["Travel plan does not add up", "Dates, hotel bookings, the purpose of your trip and your leave from work should all tell the same story."],
        ["Missing or inconsistent documents", "A missing page, an unsigned letter or a different date on two documents can be enough for a refusal."],
        ["Undisclosed refusals", "Every earlier refusal must be declared. Hiding one is treated far more seriously than the refusal itself."],
        ["Wrong visa type", "Visiting family, a business meeting and tourism can need different visas or supporting letters."],
      ]),
      checklist("first-review", "What to bring to your first review", "Share these on WhatsApp or bring them to our office in {city}. Copies are fine for the first review.", [
        "Your current passport and any old passports",
        "Any earlier visas and refusal letters",
        "Bank statements for the last 6 months",
        "Employment letter and salary slips, or business registration and tax returns",
        "Property documents or other assets, if you have them",
        "Your planned dates and the purpose of your trip",
      ]),
      related(go.visa, { href: "/visa/uk-visit-visa", title: "UK visit visa", text: "Documents and steps for the UK Standard Visitor visa." }, { href: "/visa/schengen-visa", title: "Schengen visa", text: "Documents and steps for a Schengen visit visa." }, { href: "/visa/canada-visit-visa", title: "Canada visit visa", text: "Documents and steps for a Canada visitor visa." }, go.flights, go.insurance),
    ],
  },
  insurance: {
    blocks: [
      intro(
        "Travel insurance from Pakistan with {brand}",
        "{brand} arranges travel medical insurance for travellers from Pakistan: Schengen and other visit visas, holidays and family visits, business trips, Umrah and Hajj, and longer stays for students. The policy covers the exact dates of your trip, and we give you the policy letter your embassy asks for.",
        "Choose where you are going, how long you will be away and who is travelling to compare plans and prices, then send your request here on the website. Your adviser in {city} contacts you to confirm it and sends the policy on WhatsApp. You can add insurance to a flight, visa or Umrah booking with us, or buy it on its own.",
      ),
      auto("plans", "insurance-plans", "Our travel insurance plans", "Every plan is from {brand}'s insurance partner, with cover from USD 10,000 to USD 100,000. Prices are per person for individual plans, or one price for a family of a husband, wife and up to 3 children under 18."),
      auto("prices", "insurance-prices", "Travel insurance prices from Pakistan", "The cheapest individual plan for each region and trip length. Search your trip above to see every plan and the exact price for your travellers."),
      cards("cover", "What travel insurance covers", "Cover depends on the plan you choose. Your adviser tells you the limits and what is excluded before you pay.", 3, [
        ["Medical emergencies", "Hospital stays, doctors and emergency treatment abroad, up to the plan's limit."],
        ["Evacuation and repatriation", "Transport to a suitable hospital, or home to Pakistan, when a doctor says it is needed."],
        ["24/7 emergency helpline", "An assistance number you can call from anywhere during your trip."],
        ["Trip delay and cancellation", "Costs from a delayed or cancelled trip, for the reasons the plan lists (most plans)."],
        ["Baggage and passport loss", "Lost or delayed checked baggage and help replacing a lost passport (most plans)."],
        ["Personal liability", "Claims if you accidentally injure someone or damage their property (most plans)."],
      ]),
      prose(
        "schengen",
        "Schengen visa travel insurance",
        "Schengen embassies ask for travel medical insurance with at least EUR 30,000 of cover, valid in every Schengen country for your whole stay, including emergency treatment and repatriation. We arrange a policy that meets this rule for the dates on your visa application and give you the policy letter for your file.",
        "Insurance is one part of a complete visa file. Our Schengen visa guide lists the other documents, and our visa consultancy can review your whole application before you apply.",
      ),
      auto("schengen-countries", "insurance-schengen", "Schengen visa insurance by country", "Each page shows the plans and prices that meet the visa rule for that country."),
      auto("popular", "insurance-destinations", "Popular destinations"),
      cards("who", "Insurance for every kind of trip", "", 4, [
        ["Visit visas", "Cover that meets the embassy's rules, with a policy letter for your visa file."],
        ["Umrah and Hajj", "Medical cover for pilgrims travelling to Saudi Arabia, for individuals and families."],
        ["Holidays and business", "Single-trip cover for holidays, family visits and business travel worldwide."],
        ["Students abroad", "Longer-stay plans for students going to study overseas."],
      ]),
      checklist("documents", "What we need to arrange your policy", "Send your request on the website first. Your adviser then asks for these on WhatsApp, or you can bring them to our office in {city}. {replyPromise}", [
        "A copy of each traveller's passport",
        "Your destination, or every country you will visit",
        "Your travel dates, or how long you will be away",
        "The ages of the travellers",
        "For a family plan, everyone who should be on the policy",
      ]),
      auto("countries", "insurance-countries", "Travel insurance by country"),
      related(go.visa, { href: "/visa/schengen-visa", title: "Schengen visa", text: "Documents and steps for a Schengen visit visa." }, go.consultancy, go.flights, go.umrah, go.hotels),
    ],
  },
  deals: {
    blocks: [
      auto("deals", "deals"),
      prose(
        "how-deals-work",
        "How our group departures and deals work",
        "Each deal shows the travel dates, the price per person and the seats left. Prices are for the room sharing stated on the deal, and seats are held only once your deposit is paid at our office or by bank transfer.",
        "Group Umrah departures travel together with the same flights and hotels, which keeps the price lower than a private package. Don't see your dates? Send us your month and number of travellers and we build a package for you.",
      ),
      related(go.umrah, go.flights, go.tours, go.hotels, go.visa, go.consultancy),
    ],
  },
};

export const pageGuidesTag = settingTag("page_guides");

export async function getPageGuides({ fresh = false } = {}): Promise<Record<GuideKey, PageGuide>> {
  const saved = (await readSetting<Record<GuideKey, PageGuide>>("page_guides", { fresh })) ?? {};
  return Object.fromEntries(guidePages.map(({ key }) => [key, normalizeGuide(key, saved[key], defaultGuides[key])])) as Record<GuideKey, PageGuide>;
}

export const getPageGuide = async (key: GuideKey) => (await getPageGuides())[key];

export const savePageGuides = (value: Partial<Record<GuideKey, PageGuide>>) => writeSetting("page_guides", value);
