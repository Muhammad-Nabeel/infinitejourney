export type Airline = {
  slug: string;
  name: string;
  iata: string;
  logo: string;
  hub: string;
  /** The airline's own website: the source of truth for baggage allowances. */
  baggageUrl: string;
};

export const airlines: Airline[] = [
  { slug: "pia", name: "PIA (Pakistan International Airlines)", iata: "PK", logo: "/images/airlines/pia.png", hub: "Pakistan", baggageUrl: "https://www.piac.com.pk" },
  { slug: "airblue", name: "Airblue", iata: "PA", logo: "/images/airlines/airblue.png", hub: "Pakistan", baggageUrl: "https://www.airblue.com" },
  { slug: "airsial", name: "AirSial", iata: "PF", logo: "/images/airlines/airsial.png", hub: "Pakistan", baggageUrl: "https://www.airsial.com" },
  { slug: "serene-air", name: "Serene Air", iata: "ER", logo: "/images/airlines/sereneair.png", hub: "Pakistan", baggageUrl: "https://www.sereneair.com" },
  { slug: "fly-jinnah", name: "Fly Jinnah", iata: "9P", logo: "/images/airlines/flyjinnah.png", hub: "Pakistan", baggageUrl: "https://www.flyjinnah.com" },
  { slug: "emirates", name: "Emirates", iata: "EK", logo: "/images/airlines/emirates.png", hub: "Dubai", baggageUrl: "https://www.emirates.com" },
  { slug: "flydubai", name: "flydubai", iata: "FZ", logo: "/images/airlines/flydubai.png", hub: "Dubai", baggageUrl: "https://www.flydubai.com" },
  { slug: "etihad", name: "Etihad Airways", iata: "EY", logo: "/images/airlines/etihad.png", hub: "Abu Dhabi", baggageUrl: "https://www.etihad.com" },
  { slug: "qatar-airways", name: "Qatar Airways", iata: "QR", logo: "/images/airlines/qatar.png", hub: "Doha", baggageUrl: "https://www.qatarairways.com" },
  { slug: "saudia", name: "Saudia", iata: "SV", logo: "/images/airlines/saudia.png", hub: "Jeddah and Riyadh", baggageUrl: "https://www.saudia.com" },
  { slug: "turkish-airlines", name: "Turkish Airlines", iata: "TK", logo: "/images/airlines/turkish.png", hub: "Istanbul", baggageUrl: "https://www.turkishairlines.com" },
  { slug: "oman-air", name: "Oman Air", iata: "WY", logo: "/images/airlines/oman.png", hub: "Muscat", baggageUrl: "https://www.omanair.com" },
  { slug: "kuwait-airways", name: "Kuwait Airways", iata: "KU", logo: "/images/airlines/kuwait.png", hub: "Kuwait City", baggageUrl: "https://www.kuwaitairways.com" },
  { slug: "thai-airways", name: "Thai Airways", iata: "TG", logo: "/images/airlines/thai.png", hub: "Bangkok", baggageUrl: "https://www.thaiairways.com" },
  { slug: "malindo-air", name: "Batik Air Malaysia (Malindo)", iata: "OD", logo: "/images/airlines/malindo.png", hub: "Kuala Lumpur", baggageUrl: "https://www.batikair.com.my" },
  { slug: "british-airways", name: "British Airways", iata: "BA", logo: "/images/airlines/british.png", hub: "London", baggageUrl: "https://www.britishairways.com" },
  { slug: "virgin-atlantic", name: "Virgin Atlantic", iata: "VS", logo: "/images/airlines/virgin.png", hub: "London", baggageUrl: "https://www.virginatlantic.com" },
  { slug: "china-southern", name: "China Southern", iata: "CZ", logo: "/images/airlines/china-southern.png", hub: "Guangzhou", baggageUrl: "https://www.csair.com" },
  { slug: "air-france", name: "Air France", iata: "AF", logo: "/images/airlines/air-france.png", hub: "Paris", baggageUrl: "https://www.airfrance.com" },
  { slug: "air-arabia", name: "Air Arabia", iata: "G9", logo: "", hub: "Sharjah", baggageUrl: "https://www.airarabia.com" },
];

export const airlineBySlug = (slug: string) => airlines.find((a) => a.slug === slug);
export const airlineByIata = (iata: string) => airlines.find((a) => a.iata === iata.toUpperCase());
