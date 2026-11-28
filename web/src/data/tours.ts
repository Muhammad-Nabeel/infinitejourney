/**
 * Tour pages: /tours/{slug} (international) and /tours/pakistan/{slug} (domestic).
 * fromPKR: real price only, per person, with `checked` date. Null = price on request.
 */
export type Tour = {
  slug: string;
  name: string;
  domestic: boolean;
  islamic?: boolean;
  image: string;
  summary: string;
  highlights: string[];
  bestTime: string;
  suggestedDays: string;
  fromPKR: number | null;
  checked: string | null;
  visaSlug?: string;
};

export const tours: Tour[] = [
  // International
  { slug: "turkey", name: "Turkey", domestic: false, islamic: true, image: "/images/turkey.jpg", visaSlug: "turkey-visit-visa",
    summary: "Istanbul's Ottoman mosques and bazaars, the balloons of Cappadocia and the green hills of Bursa, with an Islamic history focus if you wish.",
    highlights: ["Blue Mosque, Hagia Sophia and Topkapi Palace in Istanbul", "Bosphorus cruise", "Cappadocia hot-air balloons and cave hotels", "Bursa and Uludağ", "Eyüp Sultan Mosque"],
    bestTime: "April to June and September to November", suggestedDays: "7 to 10 days", fromPKR: null, checked: null },
  { slug: "dubai", name: "Dubai", domestic: false, image: "/images/dubai.jpg", visaSlug: "dubai-visit-visa",
    summary: "Short-haul and easy for families: desert safari, the Burj Khalifa, Dubai Mall and a day trip to Abu Dhabi's Sheikh Zayed Grand Mosque.",
    highlights: ["Burj Khalifa and Dubai Mall", "Desert safari with dinner", "Dhow cruise at Dubai Marina", "Sheikh Zayed Grand Mosque, Abu Dhabi", "Miracle Garden (in season)"],
    bestTime: "November to March", suggestedDays: "4 to 6 days", fromPKR: null, checked: null },
  { slug: "baku", name: "Baku, Azerbaijan", domestic: false, image: "", visaSlug: "azerbaijan-visit-visa",
    summary: "A short e-visa trip to the Caspian: Baku's old city and Flame Towers, and the mountains of Gabala and Shahdag.",
    highlights: ["Icherisheher (Old City) and Maiden Tower", "Flame Towers and the Boulevard", "Gabala cable cars and lakes", "Shahdag mountain resort"],
    bestTime: "May to October; December to February for snow", suggestedDays: "5 to 7 days", fromPKR: null, checked: null },
  { slug: "malaysia", name: "Malaysia", domestic: false, image: "/images/malaysia.jpg", visaSlug: "malaysia-visit-visa",
    summary: "Kuala Lumpur's towers and food, the cool Genting Highlands and the beaches of Langkawi: an easy halal-friendly holiday.",
    highlights: ["Petronas Twin Towers", "Batu Caves", "Genting Highlands", "Langkawi beaches and cable car", "Putrajaya"],
    bestTime: "All year; drier from December to February on the west coast", suggestedDays: "6 to 9 days", fromPKR: null, checked: null },
  { slug: "thailand", name: "Thailand", domestic: false, image: "/images/thailand.jpg", visaSlug: "thailand-visit-visa",
    summary: "Bangkok's temples and markets, Pattaya's coast and the islands around Phuket.",
    highlights: ["Grand Palace and temples in Bangkok", "Floating markets", "Pattaya and Coral Island", "Phuket and Phi Phi islands"],
    bestTime: "November to March", suggestedDays: "6 to 9 days", fromPKR: null, checked: null },
  { slug: "uzbekistan", name: "Uzbekistan", domestic: false, islamic: true, image: "/images/uzbekistan.jpg", visaSlug: "uzbekistan-visit-visa",
    summary: "An Islamic heritage tour through Samarkand, Bukhara and Tashkent, including the mausoleum of Imam al-Bukhari.",
    highlights: ["Registan, Samarkand", "Mausoleum of Imam al-Bukhari", "Old city of Bukhara", "Tashkent and the Hazrati Imam complex"],
    bestTime: "April to June and September to October", suggestedDays: "7 to 9 days", fromPKR: null, checked: null },
  { slug: "singapore", name: "Singapore", domestic: false, image: "/images/singapore.jpg", visaSlug: "singapore-visit-visa",
    summary: "A clean, safe city break with world-class attractions, easily combined with Malaysia.",
    highlights: ["Gardens by the Bay", "Marina Bay Sands", "Sentosa Island", "Universal Studios"],
    bestTime: "All year", suggestedDays: "4 to 5 days", fromPKR: null, checked: null },
  // Northern Pakistan
  { slug: "hunza", name: "Hunza", domestic: true, image: "",
    summary: "Forts, apricot orchards and glacier views along the Karakoram Highway, up to the Khunjerab Pass on the China border.",
    highlights: ["Karimabad, Baltit and Altit forts", "Attabad Lake", "Passu Cones and the Hussaini suspension bridge", "Khunjerab Pass", "Eagle's Nest viewpoint"],
    bestTime: "April to October (cherry blossom in April, autumn colours in October)", suggestedDays: "6 to 8 days by road from Islamabad", fromPKR: null, checked: null },
  { slug: "skardu", name: "Skardu", domestic: true, image: "",
    summary: "Lakes, cold desert and the Deosai plains, with the option to fly from Islamabad and save two days on the road.",
    highlights: ["Shangrila and Upper Kachura lakes", "Shigar Fort", "Deosai National Park (summer)", "Khaplu Palace", "Sarfaranga cold desert"],
    bestTime: "May to September", suggestedDays: "5 to 7 days", fromPKR: null, checked: null },
  { slug: "swat", name: "Swat", domestic: true, image: "",
    summary: "The 'Switzerland of the East': river valleys, forests and the ski slopes of Malam Jabba, within a day's drive of Islamabad.",
    highlights: ["Kalam and Ushu forest", "Mahodand Lake", "Malam Jabba", "Mingora and the Swat Museum"],
    bestTime: "April to October; December to February for snow at Malam Jabba", suggestedDays: "3 to 5 days", fromPKR: null, checked: null },
  { slug: "naran-kaghan", name: "Naran & Kaghan", domestic: true, image: "",
    summary: "The classic summer trip: Lake Saif ul Malook, Babusar Top and the meadows of Lalazar.",
    highlights: ["Lake Saif ul Malook", "Babusar Top", "Lalazar meadows", "Shogran and Siri Paye"],
    bestTime: "June to September (Babusar Pass is closed in winter)", suggestedDays: "3 to 5 days", fromPKR: null, checked: null },
  { slug: "neelum-valley", name: "Neelum Valley", domestic: true, image: "",
    summary: "Green valleys and rivers in Azad Kashmir, from Keran to Sharda and the meadows of Arang Kel.",
    highlights: ["Keran and the Neelum river", "Sharda", "Arang Kel", "Taobat"],
    bestTime: "May to October", suggestedDays: "4 to 6 days", fromPKR: null, checked: null },
  { slug: "fairy-meadows", name: "Fairy Meadows", domestic: true, image: "",
    summary: "A jeep ride and a short trek to camp beneath Nanga Parbat, the world's ninth-highest mountain.",
    highlights: ["Jeep track from Raikot Bridge", "Fairy Meadows camp", "Nanga Parbat viewpoint and Beyal Camp", "Optional trek to base camp"],
    bestTime: "June to September", suggestedDays: "4 to 6 days", fromPKR: null, checked: null },
];

export const tourBySlug = (slug: string, domestic: boolean) => tours.find((t) => t.slug === slug && t.domestic === domestic);
export const tourHref = (t: Tour) => (t.domestic ? `/tours/pakistan/${t.slug}` : `/tours/${t.slug}`);
