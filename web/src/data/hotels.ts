export type HotelCity = {
  slug: string;
  name: string;
  image: string;
  summary: string;
  tips: string[];
};

export const hotelCities: HotelCity[] = [
  { slug: "makkah", name: "Makkah", image: "/images/umrah.jpg",
    summary: "Hotels from economy options with a shuttle to 5-star towers overlooking the Haram.",
    tips: ["Distance to the Haram matters more than stars for older travellers", "Ask whether the hotel runs a shuttle and at what times", "Ramadan and Hajj rates are much higher; book early"] },
  { slug: "madinah", name: "Madinah", image: "/images/hajj.jpg",
    summary: "Hotels close to Masjid an-Nabawi, from simple rooms to 5-star hotels on the central area.",
    tips: ["Central-area hotels are walking distance to the Prophet's Mosque", "Many hotels include breakfast; check your quote", "Ask for a room on a lower floor if lifts are busy at prayer times"] },
  { slug: "dubai", name: "Dubai", image: "/images/dubai.jpg",
    summary: "City, beach and family hotels in Deira, Downtown, Marina and Jumeirah.",
    tips: ["Deira and Bur Dubai are budget-friendly and close to the old souks", "Downtown is best for the Burj Khalifa and Dubai Mall", "Most hotels charge a small tourism fee per night, paid at check-in"] },
  { slug: "istanbul", name: "Istanbul", image: "/images/turkey.jpg",
    summary: "Hotels in Sultanahmet, Taksim and along the Bosphorus.",
    tips: ["Sultanahmet is walking distance to the Blue Mosque and Hagia Sophia", "Taksim suits shopping and nightlife", "Ask about airport transfer: Istanbul Airport is far from the centre"] },
];
