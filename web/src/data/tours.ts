/**
 * Tour packages: /tours/{slug} (international) and /tours/pakistan/{slug} (domestic).
 *
 * Staff rules (from the plan):
 * - fromPKR: a REAL current price only, per person on the stated `priceBasis`, with
 *   the date in `checked`. While null, pages show "From PKR — price on request".
 * - departures: real group dates (YYYY-MM-DD). Empty = "choose your own dates".
 * - images: real trip photos where possible. The first image is the cover.
 * - itinerary: a sample plan; every trip is tailored, and the page says so.
 */
export type Day = { title: string; text: string };
export type HotelStay = { city: string; nights: number; level: string };

export type Tour = {
  slug: string;
  name: string;
  domestic: boolean;
  islamic?: boolean;
  images: string[];
  summary: string;
  highlights: string[];
  bestTime: string;
  nights: number;
  fromPKR: number | null;
  priceBasis: string;
  checked: string | null;
  visaSlug?: string;
  hotels?: HotelStay[];
  includes?: string[];
  excludes?: string[];
  itinerary?: Day[];
  departures?: string[];
  faqs?: { q: string; a: string }[];
};

const intlIncludes = (extra: string[] = []) => [
  "Hotels with breakfast",
  "Airport pick-up and drop-off",
  "Sightseeing and transfers as in the plan",
  ...extra,
  "A named adviser on WhatsApp before and during the trip",
];
const intlExcludes = (extra: string[] = []) => [
  "Return flights from Pakistan (we quote them separately or as a bundle)",
  ...extra,
  "Lunches and dinners unless stated",
  "Entry tickets not listed in the plan",
  "Travel insurance (available on request)",
  "Personal expenses and tips",
];
const tripFaqs = (name: string, visaNote: string) => [
  { q: `Can the ${name} plan be changed?`, a: "Yes. The day-by-day plan is a sample. We change the length, hotels, cities and pace to suit your family and budget." },
  { q: "Are flights included in the price?", a: "Tour prices are for the land part of the trip. We quote flights from Lahore, Karachi or Islamabad separately, or as a bundle, so you can compare." },
  { q: "Do I need a visa?", a: visaNote },
  { q: "How do I pay?", a: "A deposit at our DHA Lahore office or by bank transfer confirms your booking. The balance is due before we issue tickets and vouchers." },
];

export const tours: Tour[] = [
  // ---------------- International ----------------
  {
    slug: "turkey", name: "Turkey", domestic: false, islamic: true, images: ["/images/turkey.jpg"], visaSlug: "turkey-visit-visa",
    summary: "Istanbul's Ottoman mosques and bazaars, the balloons of Cappadocia and the green hills of Bursa, with an Islamic history focus if you wish.",
    highlights: ["Blue Mosque, Hagia Sophia and Topkapi Palace", "Bosphorus cruise", "Cappadocia's fairy chimneys and balloons", "Bursa and Uludağ", "Eyüp Sultan Mosque"],
    bestTime: "April to June and September to November", nights: 7, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Istanbul", nights: 4, level: "4-star in Sultanahmet or Taksim" }, { city: "Cappadocia", nights: 2, level: "Cave-style hotel" }, { city: "Bursa", nights: 1, level: "4-star city hotel" }],
    includes: intlIncludes(["Domestic flight Istanbul–Cappadocia", "Guided city tour in Istanbul"]),
    excludes: intlExcludes(["Turkey visa fee", "Hot-air balloon flight (optional extra)"]),
    itinerary: [
      { title: "Arrive in Istanbul", text: "Pick-up at Istanbul Airport and transfer to your hotel. Evening walk around Sultanahmet Square." },
      { title: "Old Istanbul", text: "Blue Mosque, Hagia Sophia, the Hippodrome and Topkapi Palace with a guide, then the Grand Bazaar." },
      { title: "Bosphorus and Eyüp", text: "Morning Bosphorus cruise between Europe and Asia. Afternoon at Eyüp Sultan Mosque and Pierre Loti hill." },
      { title: "Free day in Istanbul", text: "Shopping on Istiklal Street or a visit to the Princes' Islands." },
      { title: "Fly to Cappadocia", text: "Short flight to Kayseri or Nevşehir. Sunset at a valley viewpoint." },
      { title: "Cappadocia", text: "Optional sunrise balloon flight, then Göreme open-air museum, Uçhisar castle and an underground city." },
      { title: "Bursa", text: "Transfer to Bursa: the Grand Mosque, the silk bazaar and the cable car up Uludağ." },
      { title: "Fly home", text: "Transfer to Istanbul Airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Turkey", "Yes, most Pakistani travellers need a Turkey visa. We check whether you qualify for an e-visa or need a sticker visa, and apply for you."),
  },
  {
    slug: "uzbekistan", name: "Uzbekistan", domestic: false, islamic: true, images: ["/images/uzbekistan.jpg"], visaSlug: "uzbekistan-visit-visa",
    summary: "An Islamic heritage tour through Samarkand, Bukhara and Tashkent, including the mausoleum of Imam al-Bukhari.",
    highlights: ["Registan, Samarkand", "Mausoleum of Imam al-Bukhari", "Old city of Bukhara", "Hazrati Imam complex, Tashkent"],
    bestTime: "April to June and September to October", nights: 7, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Tashkent", nights: 2, level: "4-star city hotel" }, { city: "Samarkand", nights: 3, level: "Boutique hotel near the Registan" }, { city: "Bukhara", nights: 2, level: "Heritage hotel in the old city" }],
    includes: intlIncludes(["High-speed train between Tashkent, Samarkand and Bukhara", "English or Urdu-speaking guide"]),
    excludes: intlExcludes(["Uzbekistan visa fee"]),
    itinerary: [
      { title: "Arrive in Tashkent", text: "Pick-up and transfer to your hotel. Evening at Amir Timur Square." },
      { title: "Tashkent", text: "Hazrati Imam complex, which holds an early copy of the Quran, Chorsu Bazaar and the metro stations." },
      { title: "Train to Samarkand", text: "High-speed train to Samarkand. Afternoon at the Registan." },
      { title: "Samarkand", text: "Shah-i-Zinda necropolis, Bibi-Khanym Mosque and Gur-e-Amir, the tomb of Timur." },
      { title: "Imam al-Bukhari", text: "Day trip to the mausoleum of Imam al-Bukhari, compiler of Sahih al-Bukhari." },
      { title: "Train to Bukhara", text: "Train to Bukhara. Evening walk around Lyabi-Hauz." },
      { title: "Bukhara", text: "Po-i-Kalyan, the Ark fortress and the shrine of Bahauddin Naqshband." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Uzbekistan", "Yes. We apply for your Uzbekistan visa together with the tour."),
  },
  {
    slug: "dubai", name: "Dubai", domestic: false, images: ["/images/dubai.jpg"], visaSlug: "dubai-visit-visa",
    summary: "Short-haul and easy for families: desert safari, the Burj Khalifa, Dubai Mall and a day trip to Abu Dhabi's Sheikh Zayed Grand Mosque.",
    highlights: ["Burj Khalifa and Dubai Mall", "Desert safari with dinner", "Dhow cruise at Dubai Marina", "Sheikh Zayed Grand Mosque, Abu Dhabi"],
    bestTime: "November to March", nights: 4, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Dubai", nights: 4, level: "4-star in Deira, Bur Dubai or Downtown" }],
    includes: intlIncludes(["Desert safari with BBQ dinner", "Dhow cruise with dinner"]),
    excludes: intlExcludes(["UAE visa fee (we can add it)", "Burj Khalifa 'At the Top' tickets (optional extra)", "Dubai tourism fee paid at the hotel"]),
    itinerary: [
      { title: "Arrive in Dubai", text: "Pick-up at Dubai International and transfer to your hotel. Evening dhow cruise with dinner." },
      { title: "City tour", text: "Jumeirah Mosque (outside), the Burj Al Arab viewpoint, the old souks by abra, then Dubai Mall and the fountain show." },
      { title: "Abu Dhabi", text: "Day trip to the Sheikh Zayed Grand Mosque and the Abu Dhabi Corniche." },
      { title: "Desert safari", text: "Free morning. Afternoon dune drive, camel ride and BBQ dinner at a desert camp." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Dubai", "Yes. Pakistani passport holders need a UAE visa before they fly. We apply for it with your package."),
  },
  {
    slug: "thailand", name: "Thailand", domestic: false, images: ["/images/thailand.jpg"], visaSlug: "thailand-visit-visa",
    summary: "Bangkok's temples and markets, Pattaya's coast and the islands around Phuket.",
    highlights: ["Grand Palace and Wat Arun", "Floating market", "Pattaya and Coral Island", "Phuket and Phi Phi islands"],
    bestTime: "November to March", nights: 7, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Bangkok", nights: 3, level: "4-star near Sukhumvit" }, { city: "Pattaya", nights: 2, level: "4-star beach-side" }, { city: "Phuket", nights: 2, level: "4-star in Patong or Kata" }],
    includes: intlIncludes(["Coral Island speedboat trip", "Phi Phi islands day trip"]),
    excludes: intlExcludes(["Thailand visa fee", "Domestic flight Bangkok–Phuket (quoted with your flights)"]),
    itinerary: [
      { title: "Arrive in Bangkok", text: "Pick-up at Suvarnabhumi and transfer to your hotel." },
      { title: "Bangkok temples", text: "Grand Palace, Wat Pho and Wat Arun, then a river boat ride." },
      { title: "Floating market", text: "Damnoen Saduak floating market in the morning; evening at a night market." },
      { title: "To Pattaya", text: "Road transfer to Pattaya. Evening on the beach road." },
      { title: "Coral Island", text: "Speedboat to Coral Island for the beach and water sports." },
      { title: "Fly to Phuket", text: "Transfer to Phuket. Evening at Patong." },
      { title: "Phi Phi islands", text: "Full-day boat trip to the Phi Phi islands and Maya Bay." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Thailand", "Yes. Pakistani passport holders need a Thailand visa before travel. We prepare and submit it."),
  },
  {
    slug: "malaysia", name: "Malaysia", domestic: false, images: ["/images/malaysia.jpg"], visaSlug: "malaysia-visit-visa",
    summary: "Kuala Lumpur's towers and food, the cool Genting Highlands and the beaches of Langkawi: an easy halal-friendly holiday.",
    highlights: ["Petronas Twin Towers", "Batu Caves", "Genting Highlands", "Langkawi cable car and beaches", "Putrajaya"],
    bestTime: "December to February is driest on the west coast; good all year", nights: 6, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Kuala Lumpur", nights: 3, level: "4-star in Bukit Bintang" }, { city: "Langkawi", nights: 3, level: "4-star near Cenang beach" }],
    includes: intlIncludes(["Genting Highlands day trip with cable car", "Langkawi island-hopping"]),
    excludes: intlExcludes(["Malaysia visa fee", "Domestic flight to Langkawi (quoted with your flights)"]),
    itinerary: [
      { title: "Arrive in Kuala Lumpur", text: "Pick-up and transfer to Bukit Bintang. Evening at the Petronas Towers and KLCC park." },
      { title: "City and Putrajaya", text: "Batu Caves, Independence Square and the pink Putra Mosque in Putrajaya." },
      { title: "Genting Highlands", text: "Cable car up to the cool highlands; return in the evening." },
      { title: "Fly to Langkawi", text: "Short flight to Langkawi. Sunset at Cenang beach." },
      { title: "Island-hopping", text: "Boat tour to Pregnant Maiden Lake, eagle feeding and a beach stop." },
      { title: "Sky bridge", text: "Langkawi cable car and Sky Bridge, then free time." },
      { title: "Fly home", text: "Fly to Kuala Lumpur and on to Pakistan." },
    ],
    faqs: tripFaqs("Malaysia", "Yes. Pakistani passport holders apply for a Malaysia visa online before travel. We handle the application."),
  },
  {
    slug: "singapore", name: "Singapore", domestic: false, images: ["/images/singapore.jpg"], visaSlug: "singapore-visit-visa",
    summary: "A clean, safe city break with world-class attractions, easily combined with Malaysia.",
    highlights: ["Gardens by the Bay", "Marina Bay Sands", "Sentosa Island", "Universal Studios"],
    bestTime: "All year", nights: 4, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Singapore", nights: 4, level: "4-star near Bugis or Orchard Road" }],
    includes: intlIncludes(["Gardens by the Bay domes", "Sentosa transfer"]),
    excludes: intlExcludes(["Singapore visa fee", "Universal Studios tickets (optional extra)"]),
    itinerary: [
      { title: "Arrive in Singapore", text: "Pick-up at Changi and transfer to your hotel. Evening light show at Marina Bay." },
      { title: "City and Gardens", text: "City tour with the Merlion, Chinatown and Little India, then Gardens by the Bay." },
      { title: "Sentosa", text: "Full day on Sentosa Island: beaches, the cable car and the evening show." },
      { title: "Free day", text: "Universal Studios, or shopping on Orchard Road." },
      { title: "Fly home", text: "Transfer to Changi for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Singapore", "Yes. Singapore visas for Pakistani citizens go through an authorised agent. We prepare and submit yours."),
  },
  {
    slug: "uk", name: "United Kingdom", domestic: false, images: ["/images/london.jpg", "/images/london-tower.jpg", "/images/uk.jpg"], visaSlug: "uk-visit-visa",
    summary: "London's landmarks and museums, a day in Oxford, and the cities and countryside of the north.",
    highlights: ["Tower of London and Tower Bridge", "Westminster and Buckingham Palace", "Oxford colleges", "Manchester and the Lake District"],
    bestTime: "May to September", nights: 8, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "London", nights: 5, level: "4-star in central London" }, { city: "Manchester", nights: 3, level: "4-star city centre" }],
    includes: intlIncludes(["Train London–Manchester", "Oxford day trip", "Lake District day tour"]),
    excludes: intlExcludes(["UK visa fee and Immigration Health Surcharge if applicable", "London attraction tickets not listed"]),
    itinerary: [
      { title: "Arrive in London", text: "Pick-up at Heathrow and transfer to your hotel." },
      { title: "Westminster", text: "Big Ben, Westminster Abbey, Buckingham Palace and a walk through St James's Park." },
      { title: "Tower and river", text: "Tower of London, Tower Bridge and a Thames river cruise." },
      { title: "Museums and shopping", text: "British Museum or the Natural History Museum, then Oxford Street." },
      { title: "Oxford", text: "Day trip to Oxford's colleges and covered market." },
      { title: "Train to Manchester", text: "Train north to Manchester. Evening in the city centre." },
      { title: "Lake District", text: "Day tour to Windermere and the lakes." },
      { title: "Manchester", text: "Free day: football stadium tours, shopping or family visits." },
      { title: "Fly home", text: "Transfer to Manchester Airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("UK", "Yes. Pakistani passport holders need a UK Standard Visitor visa. Our consultancy team prepares your file; apply two to three months before travel."),
  },
  {
    slug: "canada", name: "Canada", domestic: false, images: ["/images/canada.jpg"], visaSlug: "canada-visit-visa",
    summary: "Toronto, Niagara Falls and Montreal: big cities, natural wonders and French-Canadian charm.",
    highlights: ["Niagara Falls", "CN Tower, Toronto", "Old Montreal", "Thousand Islands cruise"],
    bestTime: "June to September; late September to mid-October for autumn colours", nights: 8, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Toronto", nights: 4, level: "4-star downtown" }, { city: "Niagara Falls", nights: 1, level: "Falls-view hotel" }, { city: "Montreal", nights: 3, level: "4-star near Old Montreal" }],
    includes: intlIncludes(["Niagara boat cruise", "Thousand Islands cruise", "Intercity coach or train"]),
    excludes: intlExcludes(["Canada visa fee and biometrics"]),
    itinerary: [
      { title: "Arrive in Toronto", text: "Pick-up at Pearson Airport and transfer downtown." },
      { title: "Toronto", text: "CN Tower, the waterfront, St Lawrence Market and the Distillery District." },
      { title: "To Niagara Falls", text: "Drive to Niagara; boat cruise to the foot of the falls; evening illumination." },
      { title: "Back to Toronto", text: "Niagara-on-the-Lake in the morning, return to Toronto." },
      { title: "Free day", text: "Family visits, shopping or the Royal Ontario Museum." },
      { title: "Thousand Islands to Montreal", text: "Thousand Islands cruise on the way to Montreal." },
      { title: "Montreal", text: "Old Montreal, Notre-Dame Basilica and Mount Royal." },
      { title: "Free day", text: "Free day in Montreal, or a day trip to Quebec City." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Canada", "Yes. Canada visitor visas are applied for online with biometrics. Start early: processing times can be long."),
  },
  {
    slug: "australia", name: "Australia", domestic: false, images: ["/images/australia.jpg"], visaSlug: "australia-visit-visa",
    summary: "Sydney's harbour, the beaches of the Gold Coast and Melbourne's lanes and coastline.",
    highlights: ["Sydney Opera House and Harbour Bridge", "Blue Mountains", "Gold Coast beaches and theme parks", "Great Ocean Road"],
    bestTime: "September to November and March to May", nights: 9, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Sydney", nights: 4, level: "4-star near Darling Harbour" }, { city: "Gold Coast", nights: 2, level: "4-star in Surfers Paradise" }, { city: "Melbourne", nights: 3, level: "4-star in the CBD" }],
    includes: intlIncludes(["Sydney harbour cruise", "Blue Mountains day tour", "Great Ocean Road day tour"]),
    excludes: intlExcludes(["Australia visa fee", "Domestic flights within Australia (quoted with your flights)", "Theme park tickets"]),
    itinerary: [
      { title: "Arrive in Sydney", text: "Pick-up and transfer to your hotel. Evening at Circular Quay." },
      { title: "Sydney harbour", text: "Opera House, Harbour Bridge, The Rocks and a harbour cruise." },
      { title: "Blue Mountains", text: "Day tour to the Three Sisters and Scenic World." },
      { title: "Bondi", text: "Bondi Beach and the coastal walk to Coogee." },
      { title: "Fly to the Gold Coast", text: "Short flight north. Afternoon on Surfers Paradise beach." },
      { title: "Gold Coast", text: "Theme park day, or the hinterland rainforest." },
      { title: "Fly to Melbourne", text: "Fly south. Evening in Melbourne's laneways." },
      { title: "Great Ocean Road", text: "Day tour to the Twelve Apostles." },
      { title: "Melbourne", text: "Free day: Queen Victoria Market, St Kilda or family visits." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Australia", "Yes. Australia visitor visas are applied for online. We help you prepare a complete file."),
  },
  {
    slug: "baku", name: "Baku, Azerbaijan", domestic: false, images: [], visaSlug: "azerbaijan-visit-visa",
    summary: "A short e-visa trip to the Caspian: Baku's old city and Flame Towers, and the mountains of Gabala and Shahdag.",
    highlights: ["Icherisheher (Old City) and Maiden Tower", "Flame Towers and the Boulevard", "Gabala cable cars and lakes", "Shahdag mountain resort"],
    bestTime: "May to October; December to February for snow", nights: 5, fromPKR: null, priceBasis: "per person, twin sharing", checked: null,
    hotels: [{ city: "Baku", nights: 3, level: "4-star city centre" }, { city: "Gabala", nights: 2, level: "Mountain resort" }],
    includes: intlIncludes(["Gabala day trips with cable car"]),
    excludes: intlExcludes(["Azerbaijan e-visa fee"]),
    itinerary: [
      { title: "Arrive in Baku", text: "Pick-up and transfer to your hotel. Evening on the Boulevard." },
      { title: "Old Baku", text: "Old City, Maiden Tower, Shirvanshah's Palace and the Flame Towers." },
      { title: "To Gabala", text: "Drive to Gabala through the mountains; Nohur Lake." },
      { title: "Gabala", text: "Tufandag cable car and waterfalls." },
      { title: "Back to Baku", text: "Return to Baku; evening free." },
      { title: "Fly home", text: "Transfer to the airport for your flight to Pakistan." },
    ],
    faqs: tripFaqs("Baku", "Yes, Azerbaijan issues e-visas online. We apply for you."),
  },

  // ---------------- Northern Pakistan ----------------
  { slug: "hunza", name: "Hunza", domestic: true, images: [], nights: 6, priceBasis: "per person, twin sharing",
    summary: "Forts, apricot orchards and glacier views along the Karakoram Highway, up to the Khunjerab Pass on the China border.",
    highlights: ["Karimabad, Baltit and Altit forts", "Attabad Lake", "Passu Cones and the Hussaini suspension bridge", "Khunjerab Pass", "Eagle's Nest viewpoint"],
    bestTime: "April to October (cherry blossom in April, autumn colours in October)", fromPKR: null, checked: null },
  { slug: "skardu", name: "Skardu", domestic: true, images: [], nights: 5, priceBasis: "per person, twin sharing",
    summary: "Lakes, cold desert and the Deosai plains, with the option to fly from Islamabad and save two days on the road.",
    highlights: ["Shangrila and Upper Kachura lakes", "Shigar Fort", "Deosai National Park (summer)", "Khaplu Palace", "Sarfaranga cold desert"],
    bestTime: "May to September", fromPKR: null, checked: null },
  { slug: "swat", name: "Swat", domestic: true, images: [], nights: 4, priceBasis: "per person, twin sharing",
    summary: "The 'Switzerland of the East': river valleys, forests and the ski slopes of Malam Jabba, within a day's drive of Islamabad.",
    highlights: ["Kalam and Ushu forest", "Mahodand Lake", "Malam Jabba", "Mingora and the Swat Museum"],
    bestTime: "April to October; December to February for snow at Malam Jabba", fromPKR: null, checked: null },
  { slug: "naran-kaghan", name: "Naran & Kaghan", domestic: true, images: [], nights: 4, priceBasis: "per person, twin sharing",
    summary: "The classic summer trip: Lake Saif ul Malook, Babusar Top and the meadows of Lalazar.",
    highlights: ["Lake Saif ul Malook", "Babusar Top", "Lalazar meadows", "Shogran and Siri Paye"],
    bestTime: "June to September (Babusar Pass is closed in winter)", fromPKR: null, checked: null },
  { slug: "neelum-valley", name: "Neelum Valley", domestic: true, images: [], nights: 5, priceBasis: "per person, twin sharing",
    summary: "Green valleys and rivers in Azad Kashmir, from Keran to Sharda and the meadows of Arang Kel.",
    highlights: ["Keran and the Neelum river", "Sharda", "Arang Kel", "Taobat"],
    bestTime: "May to October", fromPKR: null, checked: null },
  { slug: "fairy-meadows", name: "Fairy Meadows", domestic: true, images: [], nights: 5, priceBasis: "per person, twin sharing",
    summary: "A jeep ride and a short trek to camp beneath Nanga Parbat, the world's ninth-highest mountain.",
    highlights: ["Jeep track from Raikot Bridge", "Fairy Meadows camp", "Nanga Parbat viewpoint and Beyal Camp", "Optional trek to base camp"],
    bestTime: "June to September", fromPKR: null, checked: null },
];

export const tourBySlug = (slug: string, domestic: boolean) => tours.find((t) => t.slug === slug && t.domestic === domestic);
export const tourHref = (t: Tour) => (t.domestic ? `/tours/pakistan/${t.slug}` : `/tours/${t.slug}`);
export const tourCover = (t: Tour) => t.images[0] ?? "";
