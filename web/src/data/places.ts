/** Cities used by flight routes and the search box. */
export type City = {
  slug: string;
  name: string;
  country: string;
  airport: string; // IATA code
  airportName: string;
  domestic: boolean;
  image?: string;
};

export const cities: City[] = [
  // Pakistan
  { slug: "lahore", name: "Lahore", country: "Pakistan", airport: "LHE", airportName: "Allama Iqbal International Airport", domestic: true },
  { slug: "karachi", name: "Karachi", country: "Pakistan", airport: "KHI", airportName: "Jinnah International Airport", domestic: true },
  { slug: "islamabad", name: "Islamabad", country: "Pakistan", airport: "ISB", airportName: "Islamabad International Airport", domestic: true },
  { slug: "multan", name: "Multan", country: "Pakistan", airport: "MUX", airportName: "Multan International Airport", domestic: true },
  { slug: "peshawar", name: "Peshawar", country: "Pakistan", airport: "PEW", airportName: "Bacha Khan International Airport", domestic: true },
  { slug: "quetta", name: "Quetta", country: "Pakistan", airport: "UET", airportName: "Quetta International Airport", domestic: true },
  { slug: "skardu", name: "Skardu", country: "Pakistan", airport: "KDU", airportName: "Skardu International Airport", domestic: true },
  { slug: "gilgit", name: "Gilgit", country: "Pakistan", airport: "GIL", airportName: "Gilgit Airport", domestic: true },
  { slug: "faisalabad", name: "Faisalabad", country: "Pakistan", airport: "LYP", airportName: "Faisalabad International Airport", domestic: true },
  { slug: "sialkot", name: "Sialkot", country: "Pakistan", airport: "SKT", airportName: "Sialkot International Airport", domestic: true },
  // Gulf and Saudi
  { slug: "dubai", name: "Dubai", country: "United Arab Emirates", airport: "DXB", airportName: "Dubai International Airport", domestic: false, image: "/images/dubai.jpg" },
  { slug: "sharjah", name: "Sharjah", country: "United Arab Emirates", airport: "SHJ", airportName: "Sharjah International Airport", domestic: false, image: "/images/dubai.jpg" },
  { slug: "jeddah", name: "Jeddah", country: "Saudi Arabia", airport: "JED", airportName: "King Abdulaziz International Airport", domestic: false, image: "/images/umrah.jpg" },
  { slug: "riyadh", name: "Riyadh", country: "Saudi Arabia", airport: "RUH", airportName: "King Khalid International Airport", domestic: false },
  // UK and Europe
  { slug: "london", name: "London", country: "United Kingdom", airport: "LHR", airportName: "London Heathrow Airport", domestic: false, image: "/images/london.jpg" },
  { slug: "manchester", name: "Manchester", country: "United Kingdom", airport: "MAN", airportName: "Manchester Airport", domestic: false, image: "/images/uk.jpg" },
  { slug: "birmingham", name: "Birmingham", country: "United Kingdom", airport: "BHX", airportName: "Birmingham Airport", domestic: false, image: "/images/uk.jpg" },
  { slug: "istanbul", name: "Istanbul", country: "Turkey", airport: "IST", airportName: "Istanbul Airport", domestic: false, image: "/images/turkey.jpg" },
  // Asia
  { slug: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", airport: "KUL", airportName: "Kuala Lumpur International Airport", domestic: false, image: "/images/malaysia.jpg" },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", airport: "BKK", airportName: "Suvarnabhumi Airport", domestic: false, image: "/images/thailand.jpg" },
  { slug: "baku", name: "Baku", country: "Azerbaijan", airport: "GYD", airportName: "Heydar Aliyev International Airport", domestic: false },
  { slug: "singapore", name: "Singapore", country: "Singapore", airport: "SIN", airportName: "Singapore Changi Airport", domestic: false, image: "/images/singapore.jpg" },
  { slug: "doha", name: "Doha", country: "Qatar", airport: "DOH", airportName: "Hamad International Airport", domestic: false },
  { slug: "toronto", name: "Toronto", country: "Canada", airport: "YYZ", airportName: "Toronto Pearson International Airport", domestic: false, image: "/images/canada.jpg" },
];

export const cityBySlug = (slug: string) => cities.find((c) => c.slug === slug);

/** Options for the search box: "Lahore (LHE)" */
export const airportOptions = cities.map((c) => `${c.name} (${c.airport})`);
