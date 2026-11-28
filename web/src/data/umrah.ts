/**
 * Umrah packages and landing pages.
 *
 * Prices: fill fromPKR only with a real current price, plus `sharing` and
 * `checked`. One pricing rule site-wide: price is PER PERSON for the stated
 * room sharing. While null, cards show "Price on request".
 */
export type UmrahTier = {
  id: "economy" | "standard" | "premium";
  name: string;
  stars: 3 | 4 | 5;
  distance: string;
  includes: string[];
  fromPKR: number | null;
  sharing: "double" | "triple" | "quad";
  nights: number;
  checked: string | null;
};

const included = ["Umrah visa", "Return flights", "Hotels in Makkah and Madinah", "Airport and Makkah–Madinah transport"];

export const umrahTiers: UmrahTier[] = [
  { id: "economy", name: "Economy", stars: 3, distance: "Further from the Haram; some hotels run a shuttle", includes: included, fromPKR: null, sharing: "quad", nights: 14, checked: null },
  { id: "standard", name: "Standard", stars: 4, distance: "Within walking distance of the Haram", includes: included, fromPKR: null, sharing: "quad", nights: 14, checked: null },
  { id: "premium", name: "Premium", stars: 5, distance: "Closest to the Haram, many with Haram views", includes: [...included, "Breakfast"], fromPKR: null, sharing: "double", nights: 14, checked: null },
];

export type UmrahPage = {
  slug: string;
  kind: "nights" | "month" | "city";
  title: string; // H1
  metaTitle: string;
  description: string;
  intro: string[];
  preset: { nights?: string; month?: string; city?: string };
  faqs?: { q: string; a: string }[];
};

const nightsPage = (n: number, intro: string[]): UmrahPage => ({
  slug: `${n}-nights`, kind: "nights", title: `${n} Nights Umrah Package`,
  metaTitle: `${n} Nights Umrah Package from Pakistan`,
  description: `${n}-night Umrah packages from Lahore, Karachi and Islamabad with 3, 4 and 5-star hotels in Makkah and Madinah. Get a quote on WhatsApp.`,
  intro, preset: { nights: `${n}` },
});

const cityPage = (slug: string, name: string, intro: string[]): UmrahPage => ({
  slug: `from-${slug}`, kind: "city", title: `Umrah Packages from ${name}`,
  metaTitle: `Umrah Packages from ${name} 2027`,
  description: `Umrah packages departing from ${name}: flights, visa, hotels near the Haram and transport. Quote on WhatsApp from Infinite Journey.`,
  intro, preset: { city: name },
});

export const umrahPages: UmrahPage[] = [
  nightsPage(7, [
    "A 7-night Umrah suits travellers who cannot take long leave from work. A common split is four nights in Makkah and three in Madinah, which leaves time for Umrah, several prayers in the Haram and a visit to the Prophet's Mosque.",
    "Because the trip is short, hotel location matters most: a hotel within walking distance of the Haram saves time every day. We usually recommend the Standard or Premium level for 7-night trips.",
  ]),
  nightsPage(14, [
    "Fourteen nights is the most popular Umrah length for Pakistani families. It gives a relaxed pace, typically seven or eight nights in Makkah and six or seven in Madinah, with time for ziyarat in both cities.",
    "With two weeks, an Economy hotel further from the Haram can work well if you are comfortable using the shuttle, and it keeps the total cost down for larger families.",
  ]),
  nightsPage(21, [
    "A 21-night Umrah is a good choice for older parents and anyone who wants to spend more time in worship without rushing. Many pilgrims split the time evenly between Makkah and Madinah.",
    "For longer stays, we look closely at hotel comfort, lifts and distance, and can mix levels: for example, a closer hotel in Makkah and a more economical one in Madinah.",
  ]),
  nightsPage(28, [
    "A 28-night Umrah is close to the longest stay most visas allow and is popular with retired pilgrims and those travelling in Ramadan.",
    "For a month-long trip, price per night matters. We compare monthly rates and apartment-style hotels, and plan ziyarat so the days have a gentle rhythm.",
  ]),
  {
    slug: "ramadan", kind: "month", title: "Ramadan Umrah Packages", metaTitle: "Ramadan Umrah Packages 2027 from Pakistan",
    description: "Ramadan Umrah packages from Pakistan, including the last ten nights. Book early: hotels near the Haram fill months ahead.",
    intro: [
      "Umrah in Ramadan carries great reward, and the last ten nights are the busiest time of the whole year in Makkah. Hotels close to the Haram sell out months ahead and prices are at their highest.",
      "If you want to be in Makkah for the last ten nights, contact us as early as possible. If budget matters more, the first two weeks of Ramadan are usually noticeably cheaper.",
    ],
    preset: { month: "Ramadan" },
  },
  {
    slug: "december", kind: "month", title: "December Umrah Packages", metaTitle: "December Umrah Packages from Pakistan",
    description: "December Umrah packages from Pakistan during the winter school holidays. Mild weather in Makkah and Madinah. Get a quote on WhatsApp.",
    intro: [
      "December is popular for family Umrah because of the winter school holidays in Pakistan, and the weather in Makkah and Madinah is mild compared with the summer months.",
      "Group departures in late December fill quickly. Send us your preferred dates early and we will hold options for your family.",
    ],
    preset: { month: "December" },
  },
  cityPage("lahore", "Lahore", [
    "Our office is in DHA Lahore, so most of our Umrah groups depart from Allama Iqbal International Airport. You can visit us to meet your adviser, check your documents and pay in person.",
    "Lahore has non-stop flights to Jeddah and, on some days, Madinah, which makes it easy to fly into one city and out of the other.",
  ]),
  cityPage("karachi", "Karachi", [
    "From Karachi, Jeddah is only about four hours away, making it the shortest flight to the Kingdom from Pakistan. We arrange Umrah packages departing from Jinnah International Airport.",
    "You can complete everything by WhatsApp and bank transfer without visiting Lahore: we send the quote, collect documents digitally and send your visa, tickets and vouchers.",
  ]),
  cityPage("islamabad", "Islamabad", [
    "We arrange Umrah packages from Islamabad International Airport for families across Islamabad, Rawalpindi and the north.",
    "Everything can be handled on WhatsApp and by bank transfer, with a named adviser who stays in touch throughout your trip.",
  ]),
  cityPage("multan", "Multan", [
    "Travelling from South Punjab? We arrange Umrah packages departing from Multan, with flights that avoid the drive to Lahore where available.",
    "Send us your dates and family size on WhatsApp and we will compare flights from Multan and Lahore so you can choose.",
  ]),
  cityPage("faisalabad", "Faisalabad", [
    "From Faisalabad, we compare flights from Faisalabad and Lahore airports to find the best timings and fares for your Umrah.",
    "Your adviser handles everything on WhatsApp, and you are welcome to visit our DHA Lahore office in person.",
  ]),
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

export const umrahPageBySlug =(slug: string) => umrahPages.find((p) => p.slug === slug);

export const umrahFaqs = [
  { q: "What is included in an Umrah package?", a: "Our standard packages include the Umrah visa, return flights, hotels in Makkah and Madinah, and airport and intercity transport. Your written quote lists exactly what is included." },
  { q: "How are prices shown?", a: "Every price is per person and states the room sharing (double, triple or quad). Quad sharing is the lowest price per person." },
  { q: "How long does the Umrah visa take?", a: "Usually a few working days once we have complete documents. We tell you the current processing time when you book." },
  { q: "How do I travel between Makkah and Madinah?", a: "By road (included in our packages) or by the Haramain high-speed train, which we can book for you at extra cost." },
  { q: "How do I pay?", a: "Pay a deposit at our DHA Lahore office or by bank transfer to secure your booking, and the balance before we issue tickets." },
  { q: "Can women travel without a mahram?", a: "Saudi rules have changed in recent years. We confirm the current rule for your age and group when you book." },
];
