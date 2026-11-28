/**
 * Flight route pages: /flights/{from}-to-{to}
 *
 * One row = one page. Add a row and the page, the sitemap entry and the
 * internal links appear automatically. No code needed.
 *
 * Rules from the plan:
 * - fareFromPKR: a REAL fare you checked, with the date in fareChecked. Never guess.
 *   Leave null and the page shows "Ask for today's fare".
 * - intro: a unique 300 to 600 word introduction, written or edited by hand.
 *   Pages WITHOUT an intro are live for visitors but marked noindex, so Google
 *   never sees near-identical pages. Add the intro and the page gets indexed.
 * - airlines: IATA codes of airlines that usually serve the route. Staff should
 *   confirm each list; the page says "we confirm current options when we quote".
 */
export type Route = {
  from: string; // city slug
  to: string; // city slug
  group: "gulf" | "uk-europe" | "asia" | "domestic";
  airlines: string[];
  stops: "direct" | "one-stop" | "mixed";
  duration?: string; // e.g. "about 3 hours" (direct)
  fareFromPKR: number | null;
  fareChecked: string | null; // "2026-11-29"
  cheapestMonths?: string;
  intro?: string[]; // paragraphs
  extraFaqs?: { q: string; a: string }[];
};

const gulf = (from: string, to: string, airlines: string[], duration?: string): Route => ({
  from, to, group: "gulf", airlines, stops: "direct", duration, fareFromPKR: null, fareChecked: null,
});

export const routes: Route[] = [
  // ---- Gulf and Saudi (16) ----
  {
    ...gulf("lahore", "dubai", ["EK", "FZ", "PK", "PA"], "about 3 hours"),
    cheapestMonths: "Late January to March, and after the summer holidays in September and October, are usually cheaper. Fares rise before both Eids and in the June–August holidays.",
    intro: [
      "Lahore to Dubai is one of the busiest routes out of Pakistan. Families visiting relatives, workers returning to jobs in the UAE, business travellers and holidaymakers all share it, so there are several daily non-stop flights and plenty of choice on price and timing.",
      "Flights leave from Allama Iqbal International Airport (LHE) and land at Dubai International (DXB) after about three hours. Emirates and flydubai fly non-stop, as do PIA and Airblue. At Dubai, Emirates uses Terminal 3, flydubai mostly Terminal 2 or 3, and most other airlines Terminal 1. Check your ticket, because the terminal decides which metro station or pick-up point you need.",
      "Price depends far more on the date than on the airline. Fares climb sharply in the weeks before Eid ul Fitr and Eid ul Adha and through the June to August school holidays, when many families travel. If your dates are flexible, tell us: moving your flight by two or three days can often save a noticeable amount.",
      "Baggage is the other big difference between fares. Full-service fares usually include checked bags, while the cheapest flydubai and Airblue fares can be hand-baggage only. When we quote, we write the baggage allowance next to every option so you compare like with like.",
      "Pakistani passport holders need a UAE visa before they fly. If you are travelling on an employment visa, you will also need the Protector of Emigrants stamp before departure. We can arrange a UAE visit visa alongside your ticket; see our Dubai visit visa page for documents.",
      "To get today's fare, use the search box above or WhatsApp us your dates. Your adviser will send options with the airline, timing, baggage and total price per person.",
    ],
  },
  gulf("karachi", "dubai", ["EK", "FZ", "PK", "PA"], "about 2 hours"),
  gulf("islamabad", "dubai", ["EK", "FZ", "PK", "PA"], "about 3 hours"),
  gulf("multan", "dubai", ["FZ", "PK"], "about 2.5 hours"),
  {
    ...gulf("lahore", "jeddah", ["SV", "PK", "PA"], "about 5 hours"),
    cheapestMonths: "Fares are highest in Ramadan (especially the last ten days) and around Hajj. Shoulder months away from school holidays are usually the cheapest time for Umrah.",
    intro: [
      "Most travellers on the Lahore to Jeddah route are going for Umrah, so demand follows the Islamic calendar more than school holidays. Jeddah's King Abdulaziz International Airport (JED) is the main gateway to Makkah, about an hour and a half away by road.",
      "Saudia, PIA and Airblue usually operate non-stop flights from Allama Iqbal International Airport, with a flying time of about five hours. One-stop options through Dubai, Doha or Abu Dhabi can sometimes be cheaper when non-stop seats are scarce, although the journey takes longer.",
      "The busiest and most expensive periods are Ramadan, especially the last ten nights, and the weeks around Hajj. If you can travel outside these windows, fares and hotel prices in Makkah and Madinah are usually much lower.",
      "If you are going for Umrah, think about whether to fly into Jeddah and out of Madinah. An open-jaw ticket saves the long road journey back to Jeddah at the end of your trip. We can price both options side by side.",
      "You will need a valid Saudi visa before you fly, and men going for Umrah usually change into ihram before the flight or before the miqat point announced on board. If you book a full Umrah package with us, the visa, hotels and transport between Makkah and Madinah are arranged together.",
      "Use the search box above or WhatsApp us your dates and number of travellers. We reply with airline options, baggage and the price per person, and can add an Umrah package quote if you need one.",
    ],
  },
  {
    ...gulf("karachi", "jeddah", ["SV", "PK", "PA"], "about 4 hours"),
    cheapestMonths: "Avoid Ramadan and the weeks around Hajj if price matters most. Quieter months usually have the lowest fares.",
    intro: [
      "Karachi to Jeddah is the shortest non-stop route from Pakistan to Saudi Arabia's Umrah gateway, at about four hours. Flights leave from Jinnah International Airport (KHI) and arrive at King Abdulaziz International Airport (JED).",
      "Saudia, PIA and Airblue usually serve the route non-stop. Because Karachi has a large number of pilgrims and workers travelling to the Kingdom, seats fill quickly in peak months, so it is worth booking early for Ramadan travel.",
      "The cheapest time to fly is usually outside Ramadan, the Hajj season and the school holidays. If your Umrah dates are flexible, ask us to compare several weeks: the difference in flights and hotels together can be large.",
      "Many pilgrims choose to fly into Jeddah and return from Madinah, or the other way round. This avoids an extra long road trip and gives you more time in the holy cities. We can quote both routings.",
      "You must have a valid Saudi visa before flying. Workers on employment visas also need the Protector of Emigrants stamp. For Umrah, our packages include the visa, hotels near the Haram and transport.",
      "WhatsApp us your dates or use the search box, and your adviser will send options with the airline, baggage allowance and price per person.",
    ],
  },
  gulf("islamabad", "jeddah", ["SV", "PK", "PA"], "about 5 hours"),
  gulf("multan", "jeddah", ["SV", "PK"], "about 4.5 hours"),
  gulf("lahore", "riyadh", ["SV", "PK"], "about 4 hours"),
  gulf("karachi", "riyadh", ["SV", "PK"], "about 3.5 hours"),
  gulf("islamabad", "riyadh", ["SV", "PK"], "about 4 hours"),
  gulf("multan", "riyadh", ["PK", "SV"]),
  gulf("lahore", "sharjah", ["G9"], "about 3 hours"),
  gulf("karachi", "sharjah", ["G9"], "about 2 hours"),
  gulf("islamabad", "sharjah", ["G9"], "about 3 hours"),
  gulf("multan", "sharjah", ["G9"], "about 2.5 hours"),

  // ---- UK and Europe (6) ----
  { from: "lahore", to: "london", group: "uk-europe", airlines: ["EK", "QR", "EY", "TK"], stops: "one-stop", fareFromPKR: null, fareChecked: null,
    cheapestMonths: "January to March and October to November are usually cheaper. Summer and December, when many families visit, are the most expensive." },
  { from: "lahore", to: "manchester", group: "uk-europe", airlines: ["EK", "QR", "EY", "TK"], stops: "one-stop", fareFromPKR: null, fareChecked: null },
  {
    from: "islamabad", to: "london", group: "uk-europe", airlines: ["EK", "QR", "EY", "TK"], stops: "one-stop", fareFromPKR: null, fareChecked: null,
    cheapestMonths: "January to March and October to November are usually cheaper. Summer and December are the most expensive.",
    intro: [
      "Islamabad to London links Pakistan's capital, and the large community from Potohar, Mirpur and northern Punjab, with the UK. Most travellers are visiting family, studying or travelling for work, so demand peaks in the summer holidays and around Christmas and New Year.",
      "Flights leave from Islamabad International Airport (ISB), about 30 km from the city centre. Most journeys go with one stop on a Gulf or Turkish carrier: Emirates via Dubai, Qatar Airways via Doha, Etihad via Abu Dhabi or Turkish Airlines via Istanbul. A good connection usually gets you to London Heathrow (LHR) in 11 to 15 hours in total.",
      "The connection matters as much as the price. A short layover saves time but leaves little margin if your first flight is late; a longer one is safer with children or elderly parents. When we quote, we list the layover time for each option.",
      "Pakistani passport holders need a UK visa before travel. Visitor visa applications are made online, with biometrics at the visa application centre. Apply well ahead of the summer peak, because appointment slots fill up. Our consultancy team can review your file before you submit it.",
      "Baggage allowances to the UK are generous on most full-service fares, but they differ between airlines and fare types. We write the allowance next to every option so you can compare fairly.",
      "Send us your dates on WhatsApp or use the search box. We reply with options, layovers, baggage and price per person.",
    ],
  },
  { from: "islamabad", to: "manchester", group: "uk-europe", airlines: ["EK", "QR", "EY", "TK"], stops: "one-stop", fareFromPKR: null, fareChecked: null },
  { from: "lahore", to: "istanbul", group: "uk-europe", airlines: ["TK"], stops: "mixed", fareFromPKR: null, fareChecked: null },
  { from: "islamabad", to: "birmingham", group: "uk-europe", airlines: ["EK", "QR", "EY", "TK"], stops: "one-stop", fareFromPKR: null, fareChecked: null },

  // ---- Asia holidays (4) ----
  { from: "lahore", to: "kuala-lumpur", group: "asia", airlines: ["OD"], stops: "mixed", fareFromPKR: null, fareChecked: null },
  { from: "lahore", to: "bangkok", group: "asia", airlines: ["TG"], stops: "mixed", fareFromPKR: null, fareChecked: null },
  { from: "lahore", to: "baku", group: "asia", airlines: [], stops: "mixed", fareFromPKR: null, fareChecked: null },
  { from: "karachi", to: "kuala-lumpur", group: "asia", airlines: ["OD"], stops: "mixed", fareFromPKR: null, fareChecked: null },

  // ---- Domestic (8) ----
  {
    from: "karachi", to: "lahore", group: "domestic", airlines: ["PK", "PA", "PF", "ER", "9P"], stops: "direct", duration: "about 1 hour 45 minutes", fareFromPKR: null, fareChecked: null,
    intro: [
      "Karachi to Lahore is Pakistan's busiest domestic route, with many non-stop flights a day between Jinnah International Airport (KHI) and Allama Iqbal International Airport (LHE). The flight takes about an hour and forty-five minutes, compared with around 18 hours by train or a long day and night by road.",
      "Five Pakistani airlines usually compete on this route: PIA, Airblue, AirSial, Serene Air and Fly Jinnah. That competition keeps fares reasonable outside the peak days, but prices rise quickly before Eid, long weekends and the start and end of school holidays.",
      "The cheapest fares are usually on early-morning and late-night flights, and on Tuesdays to Thursdays. Book a week or two ahead if you can; last-minute fares on this route can be several times higher.",
      "Check the baggage included before you compare prices. Some of the lowest fares include only a small checked bag or none at all, and adding a bag at the airport costs more than buying it with the ticket.",
      "For domestic flights you need your original CNIC (or B-Form for children, and the child's details on the booking). Arrive at least 90 minutes before departure; Karachi airport security queues can be long in the evening.",
      "WhatsApp us your date and preferred time of day, or use the search box. We compare all the airlines flying that day and send you the best options with baggage included.",
    ],
  },
  { from: "lahore", to: "karachi", group: "domestic", airlines: ["PK", "PA", "PF", "ER", "9P"], stops: "direct", duration: "about 1 hour 45 minutes", fareFromPKR: null, fareChecked: null },
  { from: "karachi", to: "islamabad", group: "domestic", airlines: ["PK", "PA", "PF", "ER", "9P"], stops: "direct", duration: "about 2 hours", fareFromPKR: null, fareChecked: null },
  { from: "islamabad", to: "karachi", group: "domestic", airlines: ["PK", "PA", "PF", "ER", "9P"], stops: "direct", duration: "about 2 hours", fareFromPKR: null, fareChecked: null },
  {
    from: "islamabad", to: "skardu", group: "domestic", airlines: ["PK"], stops: "direct", duration: "about 1 hour", fareFromPKR: null, fareChecked: null,
    extraFaqs: [{ q: "Are Skardu flights often cancelled?", a: "Flights into Skardu fly through the mountains and depend on clear weather, so delays and cancellations are more common than on other routes, especially outside summer. Keep a spare day in your plan and keep your phone on for airline updates." }],
    intro: [
      "Flying from Islamabad to Skardu turns a long, tiring road journey along the Karakoram Highway and Skardu Road into a flight of about an hour. The route passes close to Nanga Parbat and some of the world's highest peaks, and on a clear day it is one of the most beautiful flights anywhere.",
      "PIA operates the route from Islamabad International Airport (ISB) to Skardu International Airport (KDU). Seats are limited, so in the summer season from May to September, when most tourists visit Skardu, Shigar, Deosai and Khaplu, it is worth booking several weeks ahead.",
      "Mountain weather decides whether the flight operates. Flights need good visibility, so delays and cancellations are more common than on other domestic routes, particularly in spring and winter. Always keep a spare day before any onward connection, and avoid booking a non-refundable hotel for your first night if you can.",
      "Many travellers fly one way and drive the other, so they see the scenery from the road without spending two full days in a car. We can arrange the flight together with a jeep or car and driver for the road leg, and hotels in Skardu.",
      "Bring your original CNIC (or passport for foreign nationals) and warm layers, even in summer, as evenings in Skardu are cool.",
      "See our Skardu tour page for full trips, or WhatsApp us your dates for flight options.",
    ],
  },
  {
    from: "islamabad", to: "gilgit", group: "domestic", airlines: ["PK"], stops: "direct", duration: "about 1 hour", fareFromPKR: null, fareChecked: null,
    extraFaqs: [{ q: "Are Gilgit flights affected by weather?", a: "Yes. Gilgit flights need clear weather in the mountains, so delays and cancellations are common. Keep a spare day in your plan." }],
  },
  { from: "karachi", to: "quetta", group: "domestic", airlines: ["PK"], stops: "direct", fareFromPKR: null, fareChecked: null },
  { from: "lahore", to: "peshawar", group: "domestic", airlines: [], stops: "mixed", fareFromPKR: null, fareChecked: null },
];

export const routeSlug = (r: Pick<Route, "from" | "to">) => `${r.from}-to-${r.to}`;
export const routeBySlug = (slug: string) => routes.find((r) => routeSlug(r) === slug);
export const routesFrom = (city: string) => routes.filter((r) => r.from === city);
export const routesTo = (city: string) => routes.filter((r) => r.to === city);
export const reverseRoute = (r: Route) => routes.find((x) => x.from === r.to && x.to === r.from);
