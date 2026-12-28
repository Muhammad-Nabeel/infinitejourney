/**
 * Umrah topic pages (nights, month, city), the cost calculator's rates and the default Umrah FAQs.
 * The Umrah and Hajj packages themselves are in the database: Admin → Umrah Packages.
 *
 * Each topic page answers its own question, so Google never sees near-identical pages: write about what is different for
 * that length, month or city, and keep what is the same for every Umrah on /umrah-packages.
 * Dates to check every year: Ramadan and the end of the Umrah season (page "ramadan", umrahFaqs and the hub's "season" section).
 */
import { seasonYear } from "@/lib/seo";

export type UmrahPage = {
  slug: string;
  kind: "nights" | "month" | "city";
  title: string; // H1
  /** Text of links to the page. */
  link: string;
  metaTitle: string;
  description: string;
  /** Under the H1. */
  sub: string;
  intro: string[];
  /** The card beside the text. */
  facts: [label: string, value: string][];
  /** Each one an <h2>; text in the plain format (plain-text.ts). */
  sections: { title: string; text: string }[];
  /** Pages that go with this one, besides the other Umrah pages. */
  links: { label: string; href: string }[];
  preset: { nights?: string; month?: string; city?: string };
  faqs: { q: string; a: string }[];
};

const list = (...items: string[]) => items.map((x) => `- ${x}`).join("\n");
const text = (...parts: string[]) => parts.join("\n\n");

export const umrahPages: UmrahPage[] = [
  {
    slug: "7-nights", kind: "nights", preset: { nights: "7" },
    title: "7 Nights Umrah Package from Pakistan",
    link: "7 nights Umrah package",
    metaTitle: "7 Nights Umrah Package from Pakistan (8 Days)",
    description: "7 nights Umrah package from Lahore, Karachi or Islamabad: four nights in Makkah, three in Madinah, a walking-distance hotel and direct flights. Get your price.",
    sub: "Four nights in Makkah and three in Madinah, for travellers who can take only a week away from work.",
    facts: [["Makkah", "4 nights"], ["Madinah", "3 nights"], ["Door to door", "About 8 days"], ["Good for", "Short leave, or a second Umrah"]],
    intro: [
      "A one-week Umrah works when you cannot take long leave, or when you have been before and want to go again. Four nights in Makkah and three in Madinah leave time for your Umrah, prayers in the Haram, one ziyarat trip in each city and a visit to Masjid an-Nabawi.",
      "On a short trip every hour counts. Spend on two things, a non-stop flight and a hotel you can walk from, and save on the rest.",
    ],
    sections: [
      { title: "A sample plan for 7 nights", text: text(
        list(
          "Day 1: fly to Jeddah, travel to Makkah by road in about an hour and a half, rest, then perform Umrah",
          "Days 2 to 4: prayers in Masjid al-Haram, with a morning ziyarat of Mina, Arafat and Jabal al-Nour",
          "Day 5: travel to Madinah by the Haramain train or by road",
          "Days 6 and 7: Masjid an-Nabawi, Quba Mosque and Uhud, and the Rawdah at the time booked in the Nusuk app",
          "Day 8: fly home, from Madinah if your airline has a flight that day",
        ),
        "Prefer to start in Madinah? Land there, rest from the flight, then enter ihram at Dhul Hulayfah on the way to Makkah.",
      ) },
      { title: "Where to spend and where to save on a short Umrah", text: text(
        "The flight and the visa cost almost the same for one week or three, so a 7-night Umrah has a higher cost per night but the lowest total. The hotel is the part you control. Within a 10-minute walk of the Haram you save a shuttle ride before and after every prayer, which on a week's trip adds up to most of a day.",
        "Save on the room instead: triple or quad sharing, breakfast only, and a simpler hotel in Madinah, where the central area is compact.",
      ) },
      { title: "Flights that fit a one-week trip", text: text(
        "Leave on a night or early-morning flight and you gain almost a full day in Makkah. Fly into Jeddah and home from Madinah, and you avoid a five-hour road trip back to Jeddah on your last day.",
        "One-stop flights through the Gulf can be cheaper, but on a week's trip a long layover each way costs you a night in the holy cities. Ask us to show both prices.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Hotels near the Haram", href: "/hotels" }],
    faqs: [
      { q: "Is 7 nights enough for Umrah?", a: "Yes. The rites of Umrah themselves take a few hours. Seven nights gives you several days of prayers in Masjid al-Haram and Masjid an-Nabawi, but only one ziyarat trip in each city." },
      { q: "How many days is a 7 nights Umrah package?", a: "About eight days, counting the day you fly out and the day you come home. If you need to be back by a certain morning, tell us and we choose the flights around it." },
      { q: "Can I book a 10-day Umrah package instead?", a: "Yes. We price your trip night by night, so 9 or 10 nights is no problem. Choose 7 nights in the form and write your exact dates in the message." },
    ],
  },
  {
    slug: "14-nights", kind: "nights", preset: { nights: "14" },
    title: "15 Days Umrah Package from Pakistan (14 Nights)",
    link: "14 nights (15 days) Umrah package",
    metaTitle: "15 Days Umrah Package from Pakistan (14 Nights)",
    description: "15 days Umrah package from Pakistan with 14 nights in Makkah and Madinah: how families split the nights, share rooms and keep the price per person down.",
    sub: "Eight nights in Makkah and six in Madinah: the length most families choose, usually advertised as a 15-day Umrah package.",
    facts: [["Makkah", "8 nights"], ["Madinah", "6 nights"], ["Door to door", "15 days"], ["Good for", "Families on their first Umrah"]],
    intro: [
      "Two weeks is the usual choice for Pakistani families. It is long enough to recover from the flight, pray most prayers in congregation and see the ziyarat places in both cities, and short enough for one block of leave.",
      "Eight nights in Makkah and six in Madinah is a good starting point. Many pilgrims want to offer forty prayers in Masjid an-Nabawi. That takes eight full days, so if it matters to you, turn the split around.",
    ],
    sections: [
      { title: "Three ways to split 14 nights", text: text(
        list(
          "8 in Makkah and 6 in Madinah: the standard plan, with a rest day after your Umrah",
          "6 in Makkah and 8 in Madinah: for forty prayers in Masjid an-Nabawi",
          "Madinah first: gentle on children and parents, because you rest before the Umrah and enter ihram at Dhul Hulayfah on the road to Makkah",
        ),
      ) },
      { title: "Rooms and sharing for a family of four to six", text: text(
        "On a 14-night trip the hotels are the biggest part of the bill. For a couple with two children, one quad room is the cheapest. With grandparents or teenagers, two rooms on the same floor work better, and we ask the hotel to connect them.",
        "The walk matters as much as the room. Moving from a 5-minute to a 12-minute walk in Makkah often lowers the total more than changing the airline.",
      ) },
      { title: "What to do with the extra days", text: text(
        "In Makkah: Mina, Arafat, Muzdalifah, Jabal al-Nour and the Exhibition of the Two Holy Mosques. In Madinah: Quba Mosque on foot or by cart, Uhud, Masjid al-Qiblatayn and the date market. Leave one day with nothing planned in each city, above all with small children.",
        "The Rawdah needs a time slot from the Nusuk app. Slots go quickly, so book yours as soon as your Madinah dates are fixed.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Karachi to Jeddah flights", href: "/flights/karachi-to-jeddah" }, { label: "Makkah and Madinah hotels", href: "/hotels" }],
    faqs: [
      { q: "Is a 15-day Umrah package the same as 14 nights?", a: "Yes. Travel agents count the days and hotels count the nights: 14 nights in hotels is 15 days from departure to return." },
      { q: "How many nights should a family spend in Madinah?", a: "Six is comfortable. Choose eight if you want to offer forty prayers in Masjid an-Nabawi." },
      { q: "Is a 3-star hotel good enough for two weeks?", a: "It can be, if everyone can walk and the shuttle runs around the clock. With small children or elderly parents, we suggest spending on a closer hotel in Makkah and saving in Madinah." },
      { q: "How much is a 15-day Umrah package from Pakistan?", a: "It depends on the month, the hotels, the room sharing and the airline, so we don't publish a single figure. Send your dates and family size and you get one written price per person." },
    ],
  },
  {
    slug: "21-nights", kind: "nights", preset: { nights: "21" },
    title: "21 Days Umrah Package from Pakistan (3 Weeks)",
    link: "21 nights (3 weeks) Umrah package",
    metaTitle: "21 Days Umrah Package from Pakistan (3 Weeks)",
    description: "21 days Umrah package from Pakistan for parents and families: a slower three-week plan for Makkah and Madinah, wheelchair help and a lower cost per night.",
    sub: "Three weeks at a slower pace: the length we suggest for elderly parents and families with small children.",
    facts: [["Makkah", "12 nights"], ["Madinah", "9 nights"], ["Door to door", "About 22 days"], ["Good for", "Elderly parents, small children"]],
    intro: [
      "Three weeks takes the pressure off. Parents can skip a morning without missing anything, children can sleep after Isha, and nobody has to choose between rest and the Haram.",
      "Twelve nights in Makkah and nine in Madinah suits most families. It leaves time for forty prayers in Masjid an-Nabawi and for a rest day every few days in Makkah.",
    ],
    sections: [
      { title: "Planning 21 nights with elderly parents", text: text(
        list(
          "Ask for wheelchair help when you book the ticket, not at the counter. Airlines need notice, usually 48 hours",
          "Choose a flat route to the gates: some streets in Ajyad are steep",
          "Ask for a room near the lift, and find out how long the lifts take after Fajr and Isha",
          "Wheelchairs and electric carts for tawaf and sa'i can be hired inside the Haram",
          "Carry medicines for the whole stay in hand baggage, with the prescription",
        ),
      ) },
      { title: "Keeping a three-week Umrah affordable", text: text(
        "The flight, visa and transfers are paid once, so each extra night costs less than the one before. What makes three weeks expensive is paying a first-week room rate for 21 nights.",
        "Mix the hotels instead. Stay close to the Haram in Makkah and choose a simpler hotel in Madinah, or begin in an economy hotel and move beside the Haram for the last week. We price the mixes next to each other, so you can see what each one saves.",
      ) },
      { title: "Is three weeks too long for children?", text: text(
        "Not if you keep the afternoons free. The Haram is easiest with children in the late morning, and hottest and fullest between Asr and Isha. A room with a fridge and a kettle, and a supermarket nearby, matters more to them than a buffet breakfast.",
      ) },
    ],
    links: [{ label: "Travel insurance for Saudi Arabia", href: "/travel-insurance/saudi-arabia" }, { label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Hotels near the Haram", href: "/hotels" }],
    faqs: [
      { q: "What is the best split for a 21-day Umrah?", a: "Twelve nights in Makkah and nine in Madinah for most families. For more time in Masjid an-Nabawi, eleven and ten works just as well." },
      { q: "Do my parents need travel insurance for Umrah?", a: "The Umrah visa includes basic health cover with low limits. For parents on a three-week stay we suggest an extra plan. Above 65 an individual plan costs more, and a family plan does not include parents." },
      { q: "Can we visit Madinah first?", a: "Yes. Land in Madinah if a flight suits your dates, stay there first, then enter ihram at Dhul Hulayfah on the way to Makkah." },
    ],
  },
  {
    slug: "28-nights", kind: "nights", preset: { nights: "28" },
    title: "28 Days Umrah Package from Pakistan (4 Weeks)",
    link: "28 nights (4 weeks) Umrah package",
    metaTitle: "28 Days Umrah Package from Pakistan (4 Weeks)",
    description: "28 days Umrah package from Pakistan: a month in Makkah and Madinah with monthly hotel rates, rooms with a kitchenette and a day plan made for a long stay.",
    sub: "Four weeks in Makkah and Madinah, for retired pilgrims and anyone who wants a month of worship.",
    facts: [["Makkah", "16 nights"], ["Madinah", "12 nights"], ["Door to door", "About 29 days"], ["Good for", "Retired couples, a month of worship"]],
    intro: [
      "Twenty-eight days is the longest Umrah stay we arrange, and it changes what matters. The flight becomes a small part of the bill, and daily life becomes the big one: meals, laundry, lifts and the walk to the Haram, five times a day for a month.",
      "Sixteen nights in Makkah and twelve in Madinah is a balanced split. Some pilgrims start and finish in Makkah, with Madinah in the middle.",
    ],
    sections: [
      { title: "Hotels for a month in Makkah and Madinah", text: text(
        "Ask for a monthly rate. Outside Ramadan and the school holidays, many hotels charge less for 28 nights than for 28 single nights, and we compare the two.",
        "Check these before you agree to a long stay:",
        list("A fridge, a kettle and, if possible, a kitchenette", "A washing machine in the building or a laundry on the same street", "At least one lift per wing that works at prayer times", "Room cleaning and fresh towels included, and how often"),
      ) },
      { title: "A gentle rhythm for four weeks", text: text(
        list(
          "Week 1: your Umrah, then settle in. No ziyarat for the first three days",
          "Week 2: ziyarat of Mina, Arafat and Jabal al-Nour, one morning at a time",
          "Week 3: Madinah, with the Rawdah, Quba and Uhud",
          "Week 4: the rest of Madinah or a return to Makkah, and shopping only at the end",
        ),
      ) },
      { title: "Money, medicines and phone for a month away", text: text(
        "Take a month's medicines in their boxes with the prescription. Buy a Saudi SIM or eSIM on the first day, because the Nusuk app and most taxis need one. Cards work in hotels and supermarkets; keep some riyals for small shops and carts.",
        "If someone in Pakistan may need to reach you, leave them your hotel names and our number. We have your whole booking on file while you are away.",
      ) },
    ],
    links: [{ label: "Travel insurance for Saudi Arabia", href: "/travel-insurance/saudi-arabia" }, { label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Hotels in Makkah and Madinah", href: "/hotels" }],
    faqs: [
      { q: "Can I stay longer than 28 days on an Umrah visa?", a: "Ask us before you book. The visa sets how long you may stay, and overstaying brings fines and can block future visas, so we confirm the limit for your dates first." },
      { q: "Do hotels in Makkah give monthly rates?", a: "Many do outside Ramadan and the school holidays. We ask for the monthly rate and compare it with the nightly total before you decide." },
      { q: "Can I spend part of a 28-day Umrah in Ramadan?", a: "Yes, but the Ramadan nights cost far more than the others, and hotels close to the Haram often sell the last ten nights as one block. Tell us which weeks matter most to you." },
    ],
  },
  {
    slug: "ramadan", kind: "month", preset: { month: "Ramadan" },
    title: "Ramadan Umrah Packages from Pakistan",
    link: "Ramadan Umrah packages",
    metaTitle: `Ramadan Umrah Packages ${seasonYear()} from Pakistan`,
    description: "Ramadan Umrah packages from Pakistan: first two weeks or last ten nights, expected 2027 dates, how early to book hotels near the Haram and what moves the price.",
    sub: "First fortnight or last ten nights: what changes in price, crowds and hotels, and how early you need to book.",
    facts: [["Ramadan 1448", "From about 8 February 2027"], ["Eid ul Fitr", "About 9 or 10 March 2027"], ["Last day visas are issued", "9 March 2027"], ["Book", "2 to 3 months ahead"]],
    intro: [
      "The Prophet ﷺ said that Umrah in Ramadan is equal to Hajj in reward (Sahih al-Bukhari and Sahih Muslim). That is why the Haram is at its fullest in this month, and why rooms close to it sell out first.",
      "Ramadan 1448 is expected to begin around 8 February 2027 and end around 9 March, depending on the moon. The Umrah season closes soon after Eid, so visas, seats and rooms for the last ten nights all come under pressure at the same time.",
    ],
    sections: [
      { title: "First, middle or last ten days of Ramadan?", text: text(
        list(
          "First ten days: the lowest prices of the month and the best choice of flights",
          "Middle ten days: fuller hotels, and rates that climb week by week",
          "Last ten nights: the highest prices of the year. Hotels near the Haram often sell them as one block, not night by night",
        ),
        "If your budget is fixed, go in the first fortnight and stay closer to the Haram. You will pray more in the mosque than from a distant hotel in the last ten nights.",
      ) },
      { title: "How early to book a Ramadan Umrah from Pakistan", text: text(
        "Three months ahead for the last ten nights, and two for the first half. Fix the hotel first, because it is the scarce part. Then the flights, then the visa, which now needs your hotel and transport booked on the Nusuk system.",
        "For 2027 there is one more deadline: Saudi Arabia stops issuing Umrah visas on 9 March and the last day to enter is 23 March. A file sent in the last week of Ramadan may be too late.",
      ) },
      { title: "Meals, taraweeh and choosing a hotel in Ramadan", text: text(
        "Ask what the room rate includes. Many hotels switch to suhoor and iftar in Ramadan, and a room without meals means queues at both. Iftar in the courtyards of both mosques is free and generous, but you need to be in your place well before Maghrib.",
        "After taraweeh the streets stay full until Fajr, and shuttles move slowly. A hotel within a short walk is worth more in Ramadan than in any other month.",
      ) },
      { title: "Itikaf in the Haram", text: text(
        "Itikaf in Masjid al-Haram and Masjid an-Nabawi needs registration with the Saudi authorities. It opens during Ramadan and the places are limited. We cannot reserve one for you, but we can plan your hotel and flights so you are free for those ten days.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Hotels near the Haram", href: "/hotels" }, { label: "Travel insurance for Saudi Arabia", href: "/travel-insurance/saudi-arabia" }],
    faqs: [
      { q: "When is Ramadan in 2027?", a: "It is expected to begin around 8 February 2027 and end around 9 March, with Eid ul Fitr on 9 or 10 March. The exact days depend on the moon." },
      { q: "How much more does Umrah cost in Ramadan?", a: "Hotels near the Haram rise the most, and the last ten nights cost far more than the first ten. Tell us your dates and hotel level and we price two parts of the month side by side." },
      { q: "Is it hard to perform Umrah in Ramadan with children?", a: "It is busier but possible. The fullest hours are from iftar to Fajr, so go for tawaf in the late morning and choose a hotel close enough to go back and rest." },
      { q: "Can I go only for the last ten nights of Ramadan?", a: "Yes. Fly on the 18th or 19th of Ramadan, spend the ten nights in Makkah and add Madinah after Eid if your visa and the end of the season allow it. Book three months ahead." },
    ],
  },
  {
    slug: "december", kind: "month", preset: { month: "December" },
    title: "December Umrah Packages from Pakistan",
    link: "December Umrah packages",
    metaTitle: "December Umrah Packages for the Winter Holidays",
    description: "December Umrah packages from Pakistan for the winter school holidays: weather in Makkah and Madinah, early or late December, family rooms and when to book.",
    sub: "Winter school holidays, mild weather and busy flights: how to plan a family Umrah in December.",
    facts: [["Makkah", "About 20 to 30°C"], ["Madinah", "About 12 to 25°C"], ["Cheapest weeks", "1 to 18 December"], ["Book", "2 to 3 months ahead for late December"]],
    intro: [
      "December is the family month for Umrah from Pakistan. The summer heat has gone, schools close for the winter break, and two weeks of leave are easier to arrange around the new year.",
      "Everyone has the same idea in the same fortnight. The first half of the month is a different trip from the second, in price and in crowds.",
    ],
    sections: [
      { title: "Early December or the school holidays?", text: text(
        list(
          "1 to 18 December: school term. Lower fares, and rooms near the Haram are still available a few weeks before",
          "19 December to 5 January: school and year-end holidays in Pakistan, the Gulf and Europe at once. The most expensive fortnight of the winter",
        ),
        "If your children are small and not yet at school, travel in the first half. You get the same weather with a closer hotel for the same money.",
      ) },
      { title: "What to pack for Makkah and Madinah in December", text: text(
        "Makkah stays warm: around 30°C by day and 20°C at night, which is comfortable for tawaf at any hour. Madinah is cooler, with days in the mid-twenties and nights near 12°C. Take one warm layer each and socks for Fajr in Madinah, and keep the suitcase light.",
      ) },
      { title: "Umrah with children in the winter holidays", text: text(
        "Every child needs a passport and a visa, babies included. On most airlines children aged 2 to 11 pay a reduced fare and infants a small part of the adult fare. Take the B-Form with you.",
        "Strollers are kept off the main tawaf floor, so bring a carrier for a small child or use the upper floors. Write your phone number on a wristband for each child before you enter the Haram.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Flights from Pakistan", href: "/flights" }, { label: "Family hotels in Makkah and Madinah", href: "/hotels" }],
    faqs: [
      { q: "When should I book an Umrah for the December holidays?", a: "Two to three months ahead for travel between 19 December and 5 January. For the first half of December, four to six weeks is usually enough." },
      { q: "Is Umrah cheaper in December or in Ramadan?", a: "December, by a wide margin for hotels near the Haram. The last ten days of December are still the second most expensive period of the season." },
      { q: "Is it cold in Madinah in December?", a: "Evenings and Fajr are cool, near 12°C, while the days are pleasant. A light jacket or shawl is enough." },
    ],
  },
  {
    slug: "from-lahore", kind: "city", preset: { city: "Lahore" },
    title: "Umrah Packages from Lahore",
    link: "Umrah packages from Lahore",
    metaTitle: `Umrah Packages from Lahore ${seasonYear()}: Flights & Hotels`,
    description: "Customized Umrah packages from Lahore: direct flights from Allama Iqbal Airport, hotels near the Haram and an adviser you can meet in DHA Phase 1. Get a price.",
    sub: "Direct flights from Allama Iqbal International Airport, and an adviser you can sit down with in DHA Lahore.",
    facts: [["Airport", "Allama Iqbal International (LHE)"], ["Flight to Jeddah", "About 5 hours, non-stop"], ["Usual airlines", "PIA, Saudia, airblue"], ["Our office", "{street}, {city}"]],
    intro: [
      "Our office is in DHA Phase 1, so for Umrah from Lahore you can do everything face to face. Bring the family's passports, compare the hotels with an adviser and leave with a written quote. Or send the request above and do it all on WhatsApp.",
      "PIA, Saudia and airblue usually fly non-stop from Lahore to Jeddah in about five hours. On some days there are flights to Madinah as well, which lets you land in one city and come home from the other.",
    ],
    sections: [
      { title: "Choosing a flight from Lahore for Umrah", text: text(
        "Night departures suit working families: you leave after work and reach Makkah by morning. Day flights are easier for parents and children, because you can rest at the hotel before your Umrah.",
        "In the weeks before Ramadan, seats from Lahore go first on the non-stop flights. One-stop flights through Dubai, Doha or Sharjah stay available for longer. They add three to six hours, so we show you both.",
      ) },
      { title: "Travelling from Gujranwala, Sialkot, Kasur or Sahiwal", text: text(
        "Lahore has the widest choice of Umrah flights in Punjab, so most families in the region start here. If you live nearer to Sialkot or Faisalabad, ask us to price that airport too: a small saving in Lahore can disappear in fuel, tolls and a hotel before an early flight.",
      ) },
      { title: "What to bring to our DHA Lahore office", text: text(
        list(
          "Passports of everyone travelling, valid for at least 6 months from the travel date",
          "CNICs, and B-Forms for children",
          "Passport-size photos on a white background",
          "Meningitis and polio vaccination certificates, if you already have them",
          "Your preferred dates, and a second choice",
        ),
        "We are open {hours}. Call {phone} before you come, so the right adviser is at the desk.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Flights from Lahore", href: "/flights/from-lahore" }, { label: "Visit our DHA Lahore office", href: "/contact" }],
    faqs: [
      { q: "Which airlines fly direct from Lahore to Jeddah?", a: "PIA, Saudia and airblue usually do, in about five hours. The days change with each timetable, so we confirm them for your dates." },
      { q: "How much is an Umrah package from Lahore?", a: "The month, the number of nights, the hotel's distance from the Haram and the room sharing decide it. Send your dates, or visit us in DHA, and you get one written price per person." },
      { q: "Where is your Umrah office in Lahore?", a: "{address}. Opening hours: {hours}. Call {phone} before you visit." },
    ],
  },
  {
    slug: "from-karachi", kind: "city", preset: { city: "Karachi" },
    title: "Umrah Packages from Karachi",
    link: "Umrah packages from Karachi",
    metaTitle: `Umrah Packages from Karachi ${seasonYear()}: 4-Hour Flights`,
    description: "Customized Umrah packages from Karachi: the shortest flight to Jeddah from Pakistan, ihram on board, hotels near the Haram and booking on WhatsApp. Get a price.",
    sub: "The shortest flight to Jeddah from Pakistan: about four hours from Jinnah International Airport.",
    facts: [["Airport", "Jinnah International (KHI)"], ["Flight to Jeddah", "About 4 hours, non-stop"], ["Usual airlines", "PIA, Saudia, airblue"], ["Booking", "On WhatsApp and by bank transfer"]],
    intro: [
      "Karachi is the closest large airport in Pakistan to Saudi Arabia. The flight to Jeddah takes about four hours, an hour less than from Lahore or Islamabad, and that hour matters with small children or elderly parents. PIA, Saudia and airblue usually fly it non-stop.",
      "Our office is in Lahore, and you never need to visit it. The quote, the documents and the visa all go through WhatsApp, and you pay by bank transfer to the company account.",
    ],
    sections: [
      { title: "How booking from Karachi works", text: text(
        list(
          "Send the request above with your nights, month and hotel level",
          "Your adviser sends the quote on WhatsApp: named hotels, flights, transport and the price per person",
          "You send clear scans of the passports, CNICs or B-Forms, photos and vaccination certificates",
          "You transfer the deposit to the company account and get a receipt",
          "Visa, tickets and hotel vouchers reach you on WhatsApp and email",
        ),
      ) },
      { title: "Putting on ihram for a four-hour flight", text: text(
        "On the way to Jeddah the aircraft passes the miqat before landing, usually in the last hour, and the crew announces it. Because the flight is short, most men put on ihram at home or at the airport and make their intention on board. Keep your ihram, slippers and unscented toiletries in hand baggage, never in the suitcase.",
        "If you go to Madinah first, travel in normal clothes and enter ihram later, at Dhul Hulayfah on the road to Makkah.",
      ) },
      { title: "Umrah from Hyderabad, Sukkur and Quetta", text: text(
        "Families from interior Sindh and Balochistan usually fly from Karachi. If you come from Sukkur or Quetta, we can add the domestic flight to the same booking and leave enough time between the two, because a missed connection on separate tickets is not the airline's problem.",
      ) },
    ],
    links: [{ label: "Karachi to Jeddah flights", href: "/flights/karachi-to-jeddah" }, { label: "Flights from Karachi", href: "/flights/from-karachi" }],
    faqs: [
      { q: "How long is the flight from Karachi to Jeddah?", a: "About four hours non-stop, the shortest from Pakistan's large airports." },
      { q: "Are Umrah packages from Karachi cheaper than from Lahore?", a: "The hotels, visa and transport cost the same. The flight can be a little cheaper because it is shorter, but the travel date matters more than the city." },
      { q: "Do you have an office in Karachi?", a: "No, our office is in DHA Lahore. For Karachi we handle the whole booking by phone, WhatsApp and bank transfer to the company account." },
    ],
  },
  {
    slug: "from-islamabad", kind: "city", preset: { city: "Islamabad" },
    title: "Umrah Packages from Islamabad & Rawalpindi",
    link: "Umrah packages from Islamabad",
    metaTitle: `Umrah Packages from Islamabad & Rawalpindi ${seasonYear()}`,
    description: "Customized Umrah packages from Islamabad and Rawalpindi: direct flights to Jeddah, hotels near the Haram, and help when relatives join you from the UK.",
    sub: "For Islamabad, Rawalpindi, Hazara and Azad Kashmir: direct flights to Jeddah from Islamabad International Airport.",
    facts: [["Airport", "Islamabad International (ISB)"], ["Flight to Jeddah", "About 5 hours, non-stop"], ["Usual airlines", "PIA, Saudia, airblue"], ["Booking", "On WhatsApp and by bank transfer"]],
    intro: [
      "Islamabad International Airport serves the twin cities, the Potohar region, Hazara and Azad Kashmir. PIA, Saudia and airblue usually fly non-stop to Jeddah in about five hours.",
      "The airport is about 30 km from the city centre, and further from Rawalpindi's old neighbourhoods at rush hour. For a night flight, plan to leave home four to five hours before departure.",
    ],
    sections: [
      { title: "When relatives join you from the UK or the Gulf", text: text(
        "Many families in Mirpur, Kotli, Gujar Khan and Rawalpindi meet relatives from Britain in Makkah. We time your arrival in Jeddah to theirs and book the rooms together, on the same floor where the hotel allows it.",
        "Your relatives need their own visa and flights from where they live. Send us their dates and passport nationality in the message, and we tell you what we can arrange from Pakistan and what they should book at their end.",
      ) },
      { title: "Coming from Peshawar, Abbottabad or Muzaffarabad", text: text(
        "Peshawar has its own flights to Saudi Arabia on some days, so if you live there we compare both airports. From Abbottabad, Mansehra and Muzaffarabad, Islamabad is the natural choice. After rain or snow the mountain roads are slow, so travel the day before a morning flight.",
      ) },
      { title: "Choosing hotels for an Umrah from Islamabad", text: text(
        "Groups from the north often travel as an extended family of eight to twelve. For ten people, two quad rooms and a double on one floor usually cost less than five doubles, and keep the grandparents near everyone. Tell us who should share with whom, and the quote is priced that way.",
      ) },
    ],
    links: [{ label: "Islamabad to Jeddah flights", href: "/flights/islamabad-to-jeddah" }, { label: "Flights from Islamabad", href: "/flights/from-islamabad" }],
    faqs: [
      { q: "Which airlines fly from Islamabad to Jeddah?", a: "PIA, Saudia and airblue usually fly non-stop in about five hours. Gulf airlines connect with one stop." },
      { q: "Can my relatives from the UK join our Umrah?", a: "Yes. They need their own visa and flights from the UK, and we match your hotels and arrival time to theirs." },
      { q: "Do you have an office in Islamabad?", a: "No, our office is in DHA Lahore. Everything for Islamabad and Rawalpindi is handled on WhatsApp, by phone and by bank transfer to the company account." },
    ],
  },
  {
    slug: "from-multan", kind: "city", preset: { city: "Multan" },
    title: "Umrah Packages from Multan",
    link: "Umrah packages from Multan",
    metaTitle: `Umrah Packages from Multan ${seasonYear()}: South Punjab`,
    description: "Umrah packages from Multan for South Punjab: direct flights to Jeddah on some days, when Lahore airport is worth the drive, and hotels near the Haram.",
    sub: "Umrah for South Punjab: from Multan airport when the flights fit, or from Lahore when it saves money.",
    facts: [["Airport", "Multan International (MUX)"], ["Flight to Jeddah", "About 4.5 hours, non-stop on some days"], ["Usual airlines", "Saudia, PIA"], ["Second choice", "Lahore, about 4 hours by motorway"]],
    intro: [
      "Multan has non-stop flights to Jeddah, usually on Saudia and PIA, in about four and a half hours. There are fewer of them each week than from Lahore, so from Multan you fix the date first and build the package around it.",
      "When the Multan seats for your dates are full or expensive, the alternative is Lahore, about four hours away by motorway. We price both, so you can weigh the saving against the drive.",
    ],
    sections: [
      { title: "Multan or Lahore airport: how to decide", text: text(
        list(
          "Fly from Multan with elderly parents or small children: there is no long drive before a night flight",
          "Fly from Lahore if you need one particular date, or a flight that lands in Madinah",
          "Fly from Lahore in the weeks before Ramadan, when Multan's few seats go first",
          "Mix them: out from Multan and home to Lahore can cost less than a return from either",
        ),
      ) },
      { title: "Umrah from Bahawalpur, Dera Ghazi Khan and Khanewal", text: text(
        "For most of South Punjab, Multan is the nearest international airport. Be there at least three hours before departure, and allow extra time on the road from Dera Ghazi Khan and Rahim Yar Khan. Fog slows the motorways on winter mornings, so an afternoon flight is safer in December and January.",
      ) },
      { title: "Keeping the cost down for a large family", text: text(
        "Families from South Punjab often travel ten or more together. On one booking we can ask the airline for seats at a single fare, and put everyone in quad rooms at one hotel. The more people share, the lower the price per person, for rooms and for transport between Makkah and Madinah.",
      ) },
    ],
    links: [{ label: "Multan to Jeddah flights", href: "/flights/multan-to-jeddah" }, { label: "Flights from Multan", href: "/flights/from-multan" }],
    faqs: [
      { q: "Are there direct flights from Multan to Jeddah?", a: "Yes, usually on Saudia and PIA, in about four and a half hours, but not every day. We confirm the days for your month." },
      { q: "Is it cheaper to go for Umrah from Multan or Lahore?", a: "It changes with the date. Lahore has more seats, so it is often cheaper at busy times. We send both prices and you decide whether the drive is worth it." },
      { q: "Can I book from Multan without coming to Lahore?", a: "Yes. You send scans on WhatsApp and pay by bank transfer to the company account, and we send your visa, tickets and vouchers to your phone." },
    ],
  },
  {
    slug: "from-faisalabad", kind: "city", preset: { city: "Faisalabad" },
    title: "Umrah Packages from Faisalabad",
    link: "Umrah packages from Faisalabad",
    metaTitle: `Umrah Packages from Faisalabad ${seasonYear()}`,
    description: "Umrah packages from Faisalabad: a one-stop flight from Faisalabad airport or a direct one from Lahore, two hours away. We compare both and price your hotels.",
    sub: "One stop from Faisalabad airport, or a direct flight from Lahore: we compare both for your Umrah dates.",
    facts: [["Airport", "Faisalabad International (LYP)"], ["From Faisalabad", "Mostly one stop, through the Gulf"], ["From Lahore", "Non-stop, about 5 hours"], ["Drive to Lahore airport", "About 2 to 2.5 hours"]],
    intro: [
      "Faisalabad has its own international airport, with a small number of flights a week. For Umrah the usual choice is between a one-stop ticket from Faisalabad through the Gulf and a non-stop flight from Lahore, about two hours away on the motorway.",
      "Neither is always better. It depends on your date, on who is travelling and on what the non-stop seats cost that week.",
    ],
    sections: [
      { title: "One stop from Faisalabad or direct from Lahore?", text: text(
        list(
          "From Faisalabad: ten minutes from home to check-in, but a change of plane in the Gulf and a longer total journey",
          "From Lahore: about five hours in the air with no change, plus the drive and a return trip when you are tired",
          "With wheelchairs or small children, the direct flight is usually easier, even with the drive",
          "With light baggage and flexible dates, the one-stop ticket is often the cheaper one",
        ),
      ) },
      { title: "Ihram when your flight has a stop", text: text(
        "If you change planes in the Gulf, you can put on ihram during the stopover, where there are prayer rooms and washrooms. The miqat comes on the second flight, before Jeddah. Pack your ihram in hand baggage, because your suitcase goes straight through.",
      ) },
      { title: "Umrah from Jhang, Chiniot, Toba Tek Singh and Sargodha", text: text(
        "Tell us your town with the request. From Sargodha and Chiniot the motorway makes Lahore and Islamabad almost equal, and we check both. In December and January fog can close the motorway in the morning, so we avoid early departures from Lahore for anyone who has to drive.",
      ) },
    ],
    links: [{ label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }, { label: "Flights from Pakistan", href: "/flights" }],
    faqs: [
      { q: "Can I fly for Umrah from Faisalabad?", a: "Yes, usually with one stop in the Gulf. Direct flights are easier to find from Lahore, about two hours away, and we price both for your dates." },
      { q: "How do I book an Umrah package from Faisalabad?", a: "Send the request on this page. Your adviser sends the quote on WhatsApp, you pay by bank transfer to the company account, and the visa, tickets and vouchers come to your phone. You can also visit our DHA Lahore office." },
      { q: "Is transport to Lahore airport included?", a: "Not in the standard quote. If you need a car from Faisalabad, say so in your request and we tell you what it would cost." },
    ],
  },
];

/**
 * Rates for the Umrah cost calculator (/tools/umrah-cost-calculator), in PKR.
 * Staff: update these when prices change. While any value is null, the calculator
 * shows "rates not set" and asks for a quote instead of showing a made-up total.
 */
export const calculatorRates = {
  checked: null as string | null,
  flightPerPerson: null as number | null, // return ticket, economy
  visaPerPerson: null as number | null,
  transportPerPerson: null as number | null, // airport + Makkah–Madinah
  /** Room rate per night (whole room) by hotel level */
  roomPerNight: {
    makkah: { 3: null, 4: null, 5: null } as Record<3 | 4 | 5, number | null>,
    madinah: { 3: null, 4: null, 5: null } as Record<3 | 4 | 5, number | null>,
  },
};

export const umrahPageBySlug = (slug: string) => umrahPages.find((p) => p.slug === slug);

/** Shown on /umrah-packages (Admin → Page Content → FAQs → Umrah). Season dates: Saudi Ministry of Hajj and Umrah, 1448 AH; update them each year. */
export const umrahFaqs = [
  { q: "What is a customized Umrah package?", a: "A package built for your trip instead of a fixed one. You choose the nights, travel month, departure city, hotel level in Makkah and Madinah, and the airline. We price exactly that and send a written quote with the price per person." },
  { q: "How much money is needed for Umrah from Pakistan?", a: "There is no single price. The month matters most: Ramadan and the school holidays cost the most. After that come the number of nights, the hotel's distance from the Haram, the room sharing (quad is the lowest per person) and the airline. Send your dates and we price your exact trip." },
  { q: "What is included in the package?", a: "The Umrah visa, return flights, hotels in Makkah and Madinah, airport transfers and the journey between the two cities. Your written quote lists each part, and you can leave out what you don't need." },
  { q: "Should I book 7, 14, 21 or 28 nights?", a: "Seven nights is enough for Umrah and a visit to Madinah when your leave is short. Fourteen nights, often called a 15-day package, suits most families. With parents or small children, 21 nights leaves rest days, and 28 nights is close to a month in the two cities." },
  { q: "How long does the Umrah visa take?", a: "Usually a few working days once your documents are complete and your hotels and transport are booked on Saudi Arabia's Nusuk system, which the visa now depends on. It takes longer in the weeks before Ramadan, so start early." },
  { q: "When does the Umrah season close in 2027?", a: "For the 1448 AH season, Saudi Arabia issues Umrah visas until 9 March 2027, lets pilgrims in until 23 March and asks them to leave by 7 April 2027. Umrah visas open again after Hajj." },
  { q: "Which vaccinations are compulsory for Umrah from Pakistan?", a: "Meningitis (ACWY), given at least 10 days before you arrive in Saudi Arabia, and polio, given between 4 weeks and 12 months before you travel. Keep both certificates with your passport. We confirm the current health rules when you book." },
  { q: "Can a woman perform Umrah without a mahram?", a: "Saudi Arabia no longer requires a mahram for Umrah, so women can travel alone or with a group. Some Umrah operators still set their own conditions, for example by age, and we tell you these before you book." },
  { q: "How do I travel between Makkah and Madinah?", a: "By road, about 450 km, or on the Haramain high-speed train in a little over two hours. Tell us which you prefer and we add it to your quote." },
  { q: "How do I pay for my Umrah package?", a: "A deposit at our DHA Lahore office or by bank transfer to the company account secures your booking. You pay the balance before we issue the tickets." },
];
