/** Country flags in public/images/flags (from flag-icons, MIT). Keys are the country names used by the visas and data/places.ts. */
const FLAGS: Record<string, string> = {
  "United Arab Emirates": "ae",
  "Saudi Arabia": "sa",
  "United Kingdom": "gb",
  "Schengen area": "eu",
  Turkey: "tr",
  Malaysia: "my",
  Thailand: "th",
  Azerbaijan: "az",
  Singapore: "sg",
  Uzbekistan: "uz",
  Canada: "ca",
  Australia: "au",
  Japan: "jp",
  Pakistan: "pk",
};

/** The flag's path, or undefined for a country without one (the card is then shown without a flag). */
export const flagOf = (country: string) => (FLAGS[country] ? `/images/flags/${FLAGS[country]}.svg` : undefined);
