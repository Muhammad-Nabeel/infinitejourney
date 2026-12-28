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

const hotel = (title: string, image: string, summary: string, tips: string[], city: string) => ({
  title,
  text: [summary, tips.map((x) => `- ${x}`).join("\n")].join("\n\n"),
  image,
  alt: `Hotels in ${city}`,
});

type Link = { href: string; title: string; text: string };

/** The "Plan the rest of your trip" cards at the foot of each page: internal links to the other services. */
const related = (...items: Link[]): GuideBlock => ({ id: "related", type: "links", title: "Plan the rest of your trip", text: "", hidden: false, style: "cards", items });

const go = {
  umrah: { href: "/umrah-packages", title: "Customized Umrah packages", text: "Choose your nights, hotels and departure city and get one price per person." },
  flights: { href: "/flights", title: "Air tickets from Pakistan", text: "Direct and connecting flights compared, with baggage and fare rules in writing." },
  hotels: { href: "/hotels", title: "Hotels near the Haram", text: "Makkah and Madinah hotels by walking distance, plus Dubai and Istanbul." },
  visa: { href: "/visa", title: "Visit visas from Pakistan", text: "Documents, visa types and steps by country for Pakistani passports." },
  consultancy: { href: "/consultancy", title: "Visa consultants in Lahore", text: "A full file review for UK, Canada, Schengen, Australia and Japan visas." },
  tours: { href: "/tours", title: "Tour packages from Pakistan", text: "Day-by-day tours abroad and in the northern areas." },
  insurance: { href: "/travel-insurance", title: "Travel insurance for Schengen and other visas", text: "Compare plans and prices by country and trip length, then book online." },
  deals: { href: "/deals", title: "Flight deals and group tickets", text: "Group seats and seasonal fares with the date and seats left." },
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
        "Umrah travel agent in Lahore for customized packages",
        "{brand} plans customized Umrah packages from Pakistan for couples, families and groups, departing from Lahore, Karachi, Islamabad, Multan, Faisalabad and other cities. There is no fixed package to squeeze into: you choose the nights, the month, the hotels and the airline, and we price exactly that.",
        "Send the request at the top of this page. An adviser in {city} checks seats and rooms for your dates and sends you a written quote with the price per person. {replyPromise}",
      ),
      auto("packages", "umrah-tiers"),
      cards("nights", "7, 14, 21 or 28 nights: how long should your Umrah be?", "Travel days are extra, so 14 nights is what most people call a 15-day Umrah package, and 7 nights is about 8 days door to door.", 4, [
        ["7 nights", "Four nights in Makkah and three in Madinah. It suits a short leave from work. Choose a hotel within walking distance, because every shuttle ride costs prayer time."],
        ["14 nights", "Around eight nights in Makkah and six in Madinah. The usual choice for families, with time for ziyarat in both cities and a rest day after the flight."],
        ["21 nights", "Three weeks at a slower pace for parents and small children. A closer hotel in Makkah and a simpler one in Madinah keeps the total in check."],
        ["28 nights", "Close to a month in the two cities. Monthly room rates and hotels with a kitchenette bring the cost per night down."],
      ]),
      cards("price", "What decides the price of an Umrah package from Pakistan", "Two families can pay very different prices for the same number of nights. These six things make the difference, and you can change every one of them.", 3, [
        ["Travel month", "Ramadan costs the most, above all the last ten nights, followed by the December and summer school holidays. School-term weeks are usually the cheapest."],
        ["Distance from the Haram", "Rooms beside the Haram cost far more than rooms that need a shuttle. Often a 10-minute walk is the best balance of price and prayers."],
        ["Room sharing", "Quad sharing has the lowest price per person, then triple, then double. Families can book one quad or two connecting rooms."],
        ["Number of nights", "Flights and the visa cost much the same for 7 or 21 nights, so longer trips cost less per night."],
        ["Airline and route", "Non-stop flights to Jeddah are quickest. One-stop flights through the Gulf can be cheaper when direct seats are scarce."],
        ["Transport between the cities", "Shared coach, private car, family van or the Haramain train between Makkah and Madinah. We quote the one you choose."],
      ]),
      checklist("included", "What your customized Umrah quote covers", "Everything is in one written quote, so you can compare it line by line with any other Umrah package from Lahore, Karachi or Islamabad.", [
        "The Umrah visa for each traveller",
        "Return flights from your city, with the baggage allowance",
        "Named hotels in Makkah and Madinah, with nights, room sharing and distance",
        "Airport transfers and the journey between Makkah and Madinah",
        "Ziyarat in Makkah and Madinah, if you want it",
        "The price per person, what is not included, and the change and refund rules",
      ]),
      cards("hotels", "3, 4 and 5-star Umrah hotels: what you get near the Haram", "Stars describe the building, not the walk. Look at the distance first, then the level.", 3, [
        ["5-star, beside the Haram", "The towers of Abraj Al Bait (the Clock Tower) and Jabal Omar open towards the Haram. Best for elderly parents and short trips."],
        ["4-star, a short walk away", "Hotels in Ajyad and along Ibrahim Al Khalil Street are roughly 5 to 15 minutes on foot. Most families are comfortable here."],
        ["3-star and economy, with a shuttle", "Hotels further out, such as in Misfalah, Kudai and Aziziyah, cost the least. Ask how often the shuttle runs around prayer times."],
      ]),
      prose(
        "season",
        "Umrah season dates for 2027 and Ramadan 1448",
        "For the 1448 AH season, Saudi Arabia issues Umrah visas until 9 March 2027. Pilgrims can enter until 23 March and must leave by 7 April 2027. Umrah visas open again after Hajj.",
        "Ramadan is expected to begin around 8 February 2027, with Eid ul Fitr around 9 or 10 March, depending on the moon. Ramadan therefore falls in the last weeks of the season. If you want the last ten nights in Makkah, send your request now: visas, seats and rooms close to the Haram all run out together.",
      ),
      auto("hajj", "umrah-hajj-heritage", "Hajj and Islamic heritage tours"),
      auto("find", "umrah-finder", "Umrah packages by length, month and departure city"),
      checklist("documents", "Documents for Umrah from Pakistan", "Send copies to your adviser on WhatsApp or bring them to our office. Umrah visas are filed on Saudi Arabia's Nusuk system, where your hotels and transport must be booked first. Rules can change, so we confirm them when you book.", [
        "Passport valid for at least 6 months from your travel date",
        "Recent passport-size photo on a white background; for women, a photo with hijab",
        "CNIC copy, or B-Form for children",
        "Meningitis (ACWY) certificate, vaccinated at least 10 days before arrival",
        "Polio certificate, vaccinated between 4 weeks and 12 months before travel",
        "Confirmed air ticket, which is needed for the visa",
        "Marriage certificate or family registration certificate (FRC) for families",
      ]),
      prose(
        "best-time",
        "Best time to perform Umrah from Pakistan",
        "For lower prices and more space in the mataf, travel in school-term weeks outside Ramadan and Hajj. For cooler weather, choose December to February: days in Makkah are around 30°C or a little under, and nights in Madinah can drop to about 12°C, so pack a warm layer.",
        "For reward, many families choose Ramadan. It is also the busiest and most expensive month, so book two to three months ahead, and earlier for the last ten nights. December is the second peak, because of the school holidays in Pakistan.",
      ),
      auto("quote", "umrah-quote"),
      {
        id: "transport",
        type: "cards",
        title: "Umrah transport: Jeddah, Makkah and Madinah",
        text: "",
        hidden: false,
        columns: 2,
        items: [
          { title: "By road", text: "We add airport transfers and the Makkah–Madinah journey, about 450 km and five hours or so, to your quote. The first leg has to be booked through the Saudi Umrah company (Shirka). Private cars and family vans are available.", image: "", alt: "" },
          { title: "Haramain high-speed train", text: "The train links Makkah, Jeddah airport and Madinah, and covers the two holy cities in a little over two hours. Seats for your group can be booked at extra cost.", image: "", alt: "" },
        ],
      },
      cards("why-us", "Why plan your Umrah with {brand}", "", 3, [
        ["Hotels you can check", "Your quote names each hotel and its distance from the Haram or Masjid an-Nabawi, so you can look it up before you pay."],
        ["Help for elderly parents", "Wheelchair help at the airport, lower floors near the lift and a hotel with a flat walk to the Haram, arranged when you ask."],
        ["One adviser, on WhatsApp", "The same person sends your quote, books your trip and answers you while you are in Makkah and Madinah."],
        ["Family and group bookings", "Rooms, seats and transport kept together on one booking."],
        ["Land in Jeddah, fly home from Madinah", "Open-jaw tickets save the long road back to Jeddah at the end of your trip."],
        ["Safe payment", "Pay at our DHA Lahore office or by bank transfer to the company account, never into a personal account."],
      ]),
      auto("how-to-book", "how-to-book"),
      related(
        { href: "/umrah-packages/ramadan", title: "Ramadan Umrah packages", text: "First two weeks or last ten nights: dates, prices and how early to book." },
        { href: "/umrah-packages/from-lahore", title: "Umrah packages from Lahore", text: "Direct flights to Jeddah and Madinah, and our DHA office." },
        { href: "/flights/lahore-to-jeddah", title: "Lahore to Jeddah flights", text: "Airlines, flight time and the cheapest months for an Umrah ticket." },
        { href: "/blog/how-to-book-umrah-from-pakistan", title: "How to book Umrah from Pakistan", text: "Our step-by-step guide, from documents to departure." },
        { href: "/tools/umrah-cost-calculator", title: "Umrah cost calculator", text: "Choose nights, room sharing and hotel level, and get a price for them." },
        go.hotels,
      ),
    ],
  },
  flights: {
    blocks: [
      intro(
        "Air ticketing agent in Lahore for international and domestic flights",
        "{brand} books air tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Jeddah, Madinah, Riyadh, London, Manchester, Istanbul, Kuala Lumpur and other cities. Send your route, dates and number of travellers, and we compare the airlines flying that day.",
        "You get the options on WhatsApp with the fare per person, the stopover time, the baggage allowance and the change and cancellation rules, all in writing before you pay.",
      ),
      auto("routes", "flight-routes"),
      cards("direct", "Direct flights from Pakistan", "Non-stop routes travellers ask for most. Days and airlines change with each summer and winter timetable, so we confirm them for your date.", 4, [
        ["Jeddah and Madinah", "PIA, Saudia and airblue fly non-stop to Jeddah, about 4 hours from Karachi and 5 from Lahore or Islamabad. Some days have flights to Madinah."],
        ["Dubai and Sharjah", "Emirates, flydubai, PIA and airblue to Dubai, and Air Arabia to Sharjah: about 2 hours from Karachi and 3 from Lahore or Islamabad."],
        ["London and Manchester", "PIA flies non-stop to Heathrow and Manchester from Islamabad and Lahore, and to Birmingham from Islamabad, in about eight and a half hours."],
        ["Istanbul", "Turkish Airlines, with onward flights to Europe, the UK and North America on one ticket."],
      ]),
      auto("from-city", "flight-hubs", "Flights by departure city"),
      cards("cheapest", "When are air tickets from Pakistan cheapest?", "The date changes the fare more than the airline does. Moving a flight by two or three days often saves more than switching airlines.", 4, [
        ["Umrah: Jeddah and Madinah", "School-term weeks outside Ramadan and Hajj. The last ten days of Ramadan are the dearest of the year."],
        ["Dubai and the Gulf", "Late January to March, and September to October. Fares climb before both Eids and in the summer holidays."],
        ["UK and Europe", "January to March, and October to November. June to August and the second half of December cost the most."],
        ["Domestic flights", "Early-morning and late-night flights from Tuesday to Thursday, booked a week or two ahead."],
      ]),
      auto(
        "insurance",
        "insurance-quote",
        "Travel insurance with your air ticket",
        "Schengen visas require travel insurance of at least EUR 30,000, and hospitals in most countries charge visitors in full. Choose your country and starting date to compare plans, and book the cover for the exact dates of your ticket.",
      ),
      auto("airlines", "airline-logos"),
      cards("why-us", "Why book your air tickets with {brand}", "", 3, [
        ["Every option side by side", "Direct and one-stop flights with the total travel time and the layover, not only the lowest fare."],
        ["Baggage in writing", "Two tickets on the same flight can carry different allowances. We write the checked and hand baggage next to each option."],
        ["Umrah and group tickets", "Seats for families and groups on one booking, with Jeddah and Madinah flights matched to your Umrah dates."],
        ["Multi-city and open-jaw trips", "Fly into one city and home from another, such as Lahore to London returning from Manchester, priced as one ticket where that is cheaper."],
        ["Changes after you book", "Need a new date or a name correction? We contact the airline for you and tell you the charge before anything is changed."],
        ["Pay at our office or by bank", "Pay at our DHA Lahore office or by bank transfer to the company account. We never take card details on the website."],
      ]),
      prose(
        "airports",
        "Airports in Pakistan for international and domestic flights",
        "International flights leave from Lahore (LHE), Karachi (KHI), Islamabad (ISB), Multan (MUX), Peshawar (PEW), Sialkot (SKT) and Faisalabad (LYP). If you live between two airports, ask us to price both: from Gujranwala, Sialkot or Faisalabad, a Lahore departure is sometimes cheaper, and sometimes not worth the drive.",
        "Domestic flights link Karachi, Lahore and Islamabad with Peshawar, Quetta, Multan, Skardu, Gilgit and other cities. Flights to Skardu and Gilgit depend on clear weather in the mountains, so keep a spare day before an onward flight.",
      ),
      checklist("documents", "Documents for international flights from Pakistan", "Airlines check these at the counter before you board. Entry rules change, so we confirm them for your destination when you book.", [
        "Passport valid for at least 6 months after your return",
        "Visa or e-visa for your destination, and for any transit country that needs one",
        "Return or onward ticket",
        "Polio certificate: vaccinated between 4 weeks and 12 months before travel, and issued digitally through NADRA",
        "Protector stamp from the Bureau of Emigration if you travel on a work visa",
        "Free arrival card for some countries, such as Thailand and Malaysia, filled in online",
      ]),
      related(go.umrah, go.visa, go.insurance, go.hotels, { href: "/tools/baggage-allowance", title: "Baggage allowance by airline", text: "How checked and cabin baggage works on flights from Pakistan." }, { href: "/tools/pnr-converter", title: "PNR converter", text: "Turn a booking into a clean itinerary to share on WhatsApp." }),
    ],
  },
  hotels: {
    blocks: [
      intro(
        "Makkah and Madinah hotel booking from Pakistan",
        "{brand} books hotels near the Haram in Makkah and near Masjid an-Nabawi in Madinah for travellers from Pakistan, along with hotels in Dubai and Istanbul. Tell us your dates, rooms and budget, and we send named hotels with the walking distance, the room type, the meals and the rate.",
        "Travelling on an Umrah visa? Your hotel has to be booked on Saudi Arabia's Nusuk system before the visa is issued, so we arrange the hotel and the visa together.",
      ),
      {
        id: "cities",
        type: "cards",
        title: "",
        text: "",
        hidden: false,
        columns: 2,
        items: [
          hotel("Hotels in Makkah near the Haram", "/images/umrah.jpg", "From 5-star towers facing the Haram to economy hotels with a shuttle.", [
            "Beside the Haram: Abraj Al Bait (Clock Tower) and Jabal Omar",
            "5 to 15 minutes on foot: Ajyad and Ibrahim Al Khalil Street",
            "Lower rates with a shuttle: Misfalah, Kudai and Aziziyah",
          ], "Makkah"),
          hotel("Hotels in Madinah near Masjid an-Nabawi", "/images/madinah.jpg", "Most hotels in the central area are a short walk from the Prophet's Mosque.", [
            "North side: closest to the main women's entrances",
            "South side: closest to the Rawdah and the Green Dome",
            "Breakfast is often included; your quote says so",
          ], "Madinah"),
          hotel("Hotels in Dubai for families", "/images/dubai.jpg", "City, beach and family hotels in Deira, Downtown, Marina and Jumeirah.", [
            "Deira and Bur Dubai: lower rates, metro and Pakistani restaurants",
            "Downtown: Burj Khalifa and Dubai Mall",
            "A small tourism fee per night is paid at check-in",
          ], "Dubai"),
          hotel("Hotels in Istanbul", "/images/turkey.jpg", "Stay in the old city for the mosques, or in Taksim for shopping.", [
            "Sultanahmet: walk to the Blue Mosque and Hagia Sophia",
            "Laleli and Aksaray: lower rates, one tram ride away",
            "Istanbul Airport is far from the centre, so ask for a transfer",
          ], "Istanbul"),
        ],
      },
      cards("distance", "Walking distance or shuttle: choosing a Makkah hotel for Umrah", "Ask for the walk in minutes, not only in metres: hills, crossings and crowds after prayers change it.", 3, [
        ["With elderly parents", "Pay for the distance. A hotel within five minutes, with lifts and a flat route to the gates, matters more than stars or breakfast."],
        ["With small children", "Ten minutes on foot works well. You can go back to the room between prayers, which a shuttle makes hard."],
        ["On a tight budget", "A hotel with a 24-hour shuttle costs much less. Before you pay, ask where the bus stops and how long it waits after Isha."],
      ]),
      cards("choose", "What to check before you book a hotel", "", 3, [
        ["Room type and sharing", "Double, triple and quad rooms are priced differently. Families often save with a quad room or two connecting rooms."],
        ["View and side", "\"Haram view\" and \"city view\" rooms in the same hotel can differ a lot in price. Your quote names the room you are paying for."],
        ["Meals", "Room only, breakfast or half board. In Ramadan, ask whether suhoor and iftar are included."],
        ["Cancellation terms", "Some rates are non-refundable, and most Ramadan rates are. We tell you the deadline in writing before you pay."],
        ["Season", "Ramadan, Hajj and the school holidays push Makkah and Madinah rates up; big events do the same in Dubai and Istanbul."],
        ["Shuttle and transfers", "Ask whether the hotel runs a Haram shuttle or an airport transfer, and at what times."],
      ]),
      checklist("quote", "What to tell us for a hotel quote", "Send these with the form at the top of this page and your adviser replies with hotels and rates. {replyPromise}", [
        "City, and the area or distance you prefer",
        "Check-in and check-out dates",
        "Number of rooms, adults and children, with ages",
        "Room type: double, triple or quad",
        "Budget per night, or the hotel level you want",
        "Whether you need breakfast, a shuttle or an airport transfer",
      ]),
      related(go.umrah, { href: "/umrah-packages/ramadan", title: "Ramadan Umrah packages", text: "Why hotels near the Haram sell out first, and when to book." }, go.flights, go.visa, go.tours, go.insurance),
    ],
  },
  visa: {
    blocks: [
      intro(
        "Visit visa agent in Lahore for Pakistani passport holders",
        "{brand} prepares visit visa applications from Pakistan for Dubai, Saudi Arabia, the UK, the Schengen countries, Turkey, Malaysia, Thailand, Azerbaijan, Singapore, Uzbekistan, Canada, Australia and Japan. Each country page lists the documents, the steps and the visa types.",
        "The embassy or immigration authority makes every decision, not a travel agent. We prepare a complete, consistent application and confirm the current fee and processing time before you apply, but we never promise an approval.",
      ),
      auto("countries", "visa-countries"),
      cards("e-visa", "E-visa, embassy visa or sticker visa: what Pakistanis need", "How you apply decides how early you should start and how many papers you need.", 3, [
        ["E-visas, applied for online", "Dubai (UAE), Malaysia, Thailand, Azerbaijan and Singapore. You send scans, we apply, and the visa arrives by email. Thailand and Malaysia also want a free online arrival card before you fly."],
        ["Embassy and visa-centre applications", "The UK, Schengen, Canada, Australia and Japan ask for a full file. For the UK, Schengen and Canada you also give fingerprints at a visa application centre in Pakistan. The UK visa itself is electronic since February 2026."],
        ["Depends on what you already hold", "Turkey gives its e-visa only to Pakistanis with a valid Schengen, UK, US or Irish visa or residence permit. Everyone else applies for a sticker visa."],
      ]),
      checklist("documents", "Documents for a visit visa from Pakistan", "Each country page has its own list. These are the papers almost every embassy asks for.", [
        "Passport valid for at least 6 months, with blank pages, and your old passports",
        "Recent photos in the embassy's size and background",
        "CNIC and family registration certificate (FRC)",
        "Personal bank statement for the last 6 months, with a bank letter",
        "Job letter and salary slips, or business registration and tax returns",
        "Travel insurance of at least EUR 30,000 for Schengen visas",
        "Flight and hotel reservations that match your travel dates",
        "Invitation letter if you are visiting family or friends",
      ]),
      prose(
        "bank-statement",
        "Bank statement for a visit visa: how much is enough?",
        "Embassies do not publish a minimum balance for visitors from Pakistan. The officer compares three things: your monthly income, the closing balance and what the trip will cost. The numbers have to tell the same story.",
        "- Six months of statements, stamped by the bank, with your salary or business income visible each month\n- Enough money left for flights, hotels and daily spending after your normal expenses\n- A written explanation, with proof, for any large deposit in the weeks before you apply\n- A sponsor's statement and letter if someone else is paying, with proof of how you are related",
      ),
      cards("when-to-apply", "When to apply for your visit visa", "", 4, [
        ["UK visit visa", "Up to 3 months before you travel. Book early for June to August, when appointments and decisions slow down."],
        ["Schengen visa", "From 6 months to 15 days before you travel. The appointment is usually the hardest part to get."],
        ["Canada and Australia", "Two to three months before you travel, because processing times change often."],
        ["Dubai, Baku, Malaysia, Thailand", "Two to three weeks before is usually enough for Dubai, Baku and Malaysia. Thailand quotes about 14 working days, so allow four weeks. Before both Eids, start earlier."],
      ]),
      cards("how-we-help", "How our visa team in Lahore helps", "Many visit visa refusals come down to missing or inconsistent papers. We check your file against the current requirements before anything is submitted.", 4, [
        ["Document check", "We read your passport, photos, bank statement and letters and tell you exactly what is missing."],
        ["Forms and appointments", "We fill in the online form and book your appointment at the visa application centre."],
        ["Reservations that match", "Flight and hotel reservations for your travel plan, and the confirmed bookings once your visa is approved."],
        ["Updates on WhatsApp", "Your adviser confirms the current fee and processing time and keeps you posted until a decision."],
      ]),
      related(
        go.consultancy,
        { href: "/visa/dubai-visit-visa", title: "Dubai visit visa from Pakistan", text: "30 and 60-day visas, documents and the steps to apply." },
        { href: "/visa/schengen-visa", title: "Schengen visa from Pakistan", text: "Which embassy to choose, fees, insurance and appointment." },
        { href: "/visa/uk-visit-visa", title: "UK visit visa from Pakistan", text: "Standard Visitor visa: fee, bank statement and documents." },
        { href: "/blog/visit-visa-documents-checklist-pakistan", title: "Visit visa documents checklist", text: "What to prepare before you apply from Pakistan." },
        { href: "/tools/visa-checker", title: "Visa checker for Pakistani passports", text: "Pick a country and see its documents and steps." },
        go.insurance,
      ),
    ],
  },
  tours: {
    blocks: [
      intro(
        "International tour packages from Lahore, Karachi and Islamabad",
        "{brand} arranges tour packages from Pakistan to Turkey, Baku, Dubai, Thailand, Malaysia, Singapore, Uzbekistan, the UK, Canada and Australia, and trips to Hunza, Skardu, Swat, Naran and the Neelum Valley. Every tour has a day-by-day plan, so you can see what you are paying for before you ask for a price.",
        "Book the land package on its own, or add return flights from your city, the visit visa and travel insurance to the same quote.",
      ),
      auto("international", "tours-international", "International tour packages from Pakistan"),
      cards("season-visa", "Best time and visa rules by destination", "What Pakistani travellers need to know before choosing dates.", 3, [
        ["Turkey tours", "Best from April to June and September to November. You need a sticker visa, or an e-visa if you hold a valid Schengen, UK, US or Irish visa."],
        ["Baku tours", "Best from May to October, and December to February for snow in the mountains. The e-visa usually takes about three working days."],
        ["Dubai tours", "Best from November to March, when days are mild enough for the desert and the beach. The visa must be approved before you fly."],
        ["Thailand tours", "Best from November to March. Apply for the e-visa, then fill in the free digital arrival card online before you land."],
        ["Malaysia tours", "Good all year, and driest on the west coast from December to February. You need the eVISA and a free digital arrival card in the three days before you land."],
        ["Uzbekistan tours", "Best from April to June and September to October for Samarkand and Bukhara on foot. Pakistanis need a visa before travel."],
      ]),
      auto("pakistan", "tours-pakistan", "Northern Pakistan tour packages"),
      prose(
        "northern-pakistan",
        "Best time to visit Hunza, Skardu, Naran and the northern areas",
        "Hunza, Skardu, Fairy Meadows, Naran Kaghan and the Neelum Valley are at their best from May to October, when the roads are open and the valleys are green. Blossom comes to Hunza in April and autumn colours in October. Babusar Pass on the Naran route is open only in summer, and roads can close after heavy rain or snow, so we confirm conditions before you travel.",
        "Swat can be reached for most of the year, and Malam Jabba is the place for snow and skiing in winter. To save two days on the road to Skardu, fly from Islamabad in about an hour and keep a spare day, because mountain flights depend on the weather.",
      ),
      cards("why-us", "What makes our tour packages different", "", 3, [
        ["A plan for every day", "Hotels, sightseeing and transfers are written day by day, so you can compare two tours fairly."],
        ["The visa with your tour", "We prepare your visit visa application alongside the booking and quote its price separately."],
        ["Family and honeymoon trips", "Private tours for a couple, family or group, with the hotels, days and pace changed to suit you."],
        ["Halal food and prayer stops", "Tell us what you need and we plan restaurants and stops around it."],
        ["Clear inclusions", "Every tour lists what is included and what is not, and your written quote confirms it before you pay."],
        ["One adviser on WhatsApp", "The same person handles your quote, booking and questions while you travel."],
      ]),
      related(go.visa, go.flights, go.insurance, { href: "/tours/pakistan", title: "Northern areas tour packages", text: "Hunza, Skardu, Swat, Naran and Neelum Valley compared." }, go.hotels, go.umrah),
    ],
  },
  consultancy: {
    blocks: [
      intro(
        "Visa consultants in Lahore for UK, Canada and Schengen visit visas",
        "Our visa consultants work from DHA Lahore on visit visas for the UK, Canada, the Schengen countries, Australia, Japan and Turkey. For these visas your papers, your finances and your travel plan decide the outcome, so we read your case first and tell you honestly where it is strong and where it needs work.",
      ),
      auto(
        "book",
        "consultancy-form",
        "What our visa consultancy includes",
        [
          "- A first review of your case on WhatsApp or at our office",
          "- A personal document checklist for your job, business and family situation",
          "- A bank statement check: income, balance and unexplained deposits",
          "- Cover letter, travel plan, and flight and hotel reservations that match",
          "- Online form filling and appointment booking",
          "- A final check of the whole file before you submit",
          "",
          "No one can guarantee a visa: the embassy decides. What we can do is make sure your application is complete, honest and well presented.",
        ].join("\n"),
      ),
      auto("countries", "consultancy-countries", "Visit visas our consultants prepare"),
      cards("what-officers-check", "What each embassy looks for", "The same bank statement can be read very differently by two embassies. This is what we prepare for.", 3, [
        ["UK visit visa", "The officer must believe that you will leave at the end of your visit and can pay for it without working. The fee is £135 for up to 6 months, each family member applies separately, and you can apply up to 3 months before travel."],
        ["Canada visit visa", "Most refusals say the officer is not satisfied that you will leave Canada at the end of your stay. We build the file around your job, family, property and earlier travel."],
        ["Schengen visa", "You apply to the country where you will stay longest. The fee is €90 for adults and €45 for children aged 6 to 11, plus the visa centre's charge, and you need travel insurance of at least €30,000."],
        ["Australia visit visa", "The Visitor visa (subclass 600) is applied for online. Officers look for a genuine visit: a clear reason, enough money, and a job, business or family to return to."],
        ["Japan visit visa", "The embassy wants a day-by-day schedule with matching hotel bookings, and proof that you can pay for the trip."],
        ["Turkey visit visa", "We first check whether a valid Schengen, UK, US or Irish visa lets you use the e-visa. If not, we prepare the sticker visa file."],
      ]),
      cards("refusals", "Why visit visas from Pakistan are refused", "Refusal letters from the UK, Schengen and Canadian authorities often give the same few reasons. We check for each of them before you apply.", 3, [
        ["Unclear finances", "Large deposits just before applying, or a balance that does not match your income, raise questions. Your statement should show steady savings."],
        ["Weak ties to Pakistan", "Your job, business, property and family here show that you will return. Letters and documents should prove them."],
        ["A travel plan that does not add up", "Dates, hotel bookings, the purpose of your trip and your leave from work should all tell the same story."],
        ["Missing or inconsistent documents", "A missing page, an unsigned letter or a different date on two documents can be enough for a refusal."],
        ["An undeclared refusal", "Every earlier refusal must be declared. Hiding one is treated far more seriously than the refusal itself."],
        ["The wrong visa type", "Visiting family, a business meeting and tourism can need different visas or supporting letters."],
      ]),
      prose(
        "after-refusal",
        "Visa refused? What to do before you apply again",
        "Do not send the same file again. Read the refusal letter line by line and list the reasons. Some can be fixed with better papers, such as an unexplained deposit or a missing leave letter. Others need time, such as a new job or an account with only two months of history.",
        "Bring us the letter and the documents you submitted. We tell you which points a new application can answer, which it cannot yet, and whether it is better to wait.",
      ),
      checklist("first-review", "What to bring to your first review", "Share these on WhatsApp or bring them to our office in {city}. Copies are fine for the first review.", [
        "Your current passport and any old passports",
        "Any earlier visas and refusal letters",
        "Bank statements for the last 6 months",
        "Job letter and salary slips, or business registration and tax returns",
        "Property documents or other assets, if you have them",
        "Your planned dates and the purpose of your trip",
      ]),
      related(
        { href: "/visa/uk-visit-visa", title: "UK visit visa from Pakistan", text: "Documents, fee and steps for the Standard Visitor visa." },
        { href: "/visa/canada-visit-visa", title: "Canada visit visa from Pakistan", text: "Documents and steps for a Canada visitor visa." },
        { href: "/visa/schengen-visa", title: "Schengen visa from Pakistan", text: "Embassy, fee, insurance and appointment explained." },
        go.visa,
        go.insurance,
        go.flights,
      ),
    ],
  },
  insurance: {
    blocks: [
      intro(
        "Compare travel insurance prices in Pakistan and book online",
        "{brand} arranges travel medical insurance for travellers from Pakistan: Schengen and other visit visas, Umrah, holidays and family visits, business trips, and longer stays for students. Choose your country and starting date above to see every plan with its price, from 7 days to 2 years.",
        "Book with your passport details on the website. Your adviser in {city} confirms the booking and the payment, then sends you the policy and the letter for your visa file by email and WhatsApp.",
      ),
      auto("plans", "insurance-plans", "Travel insurance plans and medical cover", "Cover runs from USD 10,000 to USD 100,000. Prices are per person for individual plans, or one price for a family of a husband, wife and up to 3 children under 18."),
      auto("prices", "insurance-prices", "Travel insurance price in Pakistan by region and days", "The starting price of an individual plan for each region and trip length. Search your country above for every plan and the exact price for your travellers."),
      prose(
        "schengen",
        "Schengen visa travel insurance from Pakistan: the EUR 30,000 rule",
        "Schengen embassies ask for travel medical insurance with at least EUR 30,000 of cover. It has to be valid in every Schengen country for your whole stay and include emergency treatment, hospital stays and repatriation. In the search results, plans above the minimum are marked.",
        "Buy the policy before your appointment and set it to start on your travel date, not the day you pay. If you hold flights or hotels that may move by a day or two, choose the next longer duration rather than an exact fit.",
      ),
      auto("schengen-countries", "insurance-schengen", "Schengen visa insurance by country", "Each page shows the plans and prices above the visa minimum for that country."),
      cards("which-plan", "Which travel insurance do you need?", "", 4, [
        ["Schengen visa", "A plan with at least EUR 30,000 of cover, valid in all Schengen countries. Check that the dates cover your whole stay."],
        ["Umrah and Saudi Arabia", "The Umrah visa includes basic health cover with low limits. Add a plan for elderly pilgrims, families and longer stays."],
        ["Dubai, Malaysia, Thailand and the UK", "A plan for the rest of the world covers all of them. Their visit visas usually do not ask for insurance, but hospitals charge visitors in full, so compare the medical cover."],
        ["USA, Canada and Australia", "Treatment is among the most expensive in the world. Only plans that name these countries cover them, and the search shows you which."],
      ]),
      cards("cover", "What travel insurance covers", "Cover depends on the plan you choose. Your adviser tells you the limits and what is excluded before you pay.", 3, [
        ["Medical emergencies", "Hospital stays, doctors and emergency treatment abroad, up to the plan's limit."],
        ["Evacuation and repatriation", "Transport to a suitable hospital, or home to Pakistan, when a doctor says it is needed."],
        ["24/7 emergency helpline", "An assistance number you can call from anywhere during your trip."],
        ["Trip delay and cancellation", "Costs from a delayed or cancelled trip, for the reasons the plan lists (most plans)."],
        ["Baggage and passport loss", "Lost or delayed checked baggage and help replacing a lost passport (most plans)."],
        ["Personal liability", "Claims if you accidentally injure someone or damage their property (most plans)."],
      ]),
      auto("popular", "insurance-destinations", "Travel insurance for popular destinations", "What each visa asks for, and which plans fit. Turkey is an exception: for a sticker visa you buy the insurance at the visa centre."),
      checklist("documents", "What you need to book travel insurance online", "Enter these in the booking form exactly as in the passport. You don't upload any documents, and nothing is charged on the website. {replyPromise}", [
        "Each traveller's full name, date of birth and passport number",
        "Your country and starting date, and how many days you will be away",
        "Your phone number and an email address for the policy",
        "Your residential address in Pakistan",
        "A nominee and their relationship to you",
        "For a family plan, everyone who should be on the policy",
      ]),
      auto("countries", "insurance-countries", "Travel insurance by country"),
      related({ href: "/visa/schengen-visa", title: "Schengen visa from Pakistan", text: "The other documents your Schengen file needs." }, go.visa, go.consultancy, go.umrah, go.flights, go.tours),
    ],
  },
  deals: {
    blocks: [
      auto("deals", "deals"),
      prose(
        "how-deals-work",
        "How group tickets and flight deals work",
        "Airlines and suppliers release blocks of seats at one fare, most often for Jeddah and Madinah before the Umrah season, and for Dubai around the holidays. Each deal here shows the travel date, the airline, the price per person and the seats left.",
        "A group fare is usually cheaper than the same seat bought alone, but the dates are fixed, and name changes and refunds are limited. We tell you the rules in writing first. Seats are held only once your deposit is paid at our office or by bank transfer.",
        "Don't see your dates? Send us your route, month and number of travellers and we check the group seats and the normal fares together.",
      ),
      related(go.flights, go.umrah, go.tours, go.hotels, go.visa, go.insurance),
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
