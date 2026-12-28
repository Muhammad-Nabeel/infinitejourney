import { countrySlug, regionForCountry, type InsuranceRegion } from "./insurance";

/*
 * The starting list for Admin → Insurance Countries → "Add missing countries": EasyTrip's list of destinations a
 * traveller from Pakistan is likely to pick (travel-app/src/lib/insurance.ts), less Israel (Pakistani passports are
 * not valid there). supabase/insurance-seed.sql loads the same list. Names come from Intl.DisplayNames, except where
 * people search with another name.
 */

const CODES = (
  "AE AF AL AM AO AR AT AU AZ BA BB BD BE BG BH BN BO BR BS BT BW BY BZ CA CD CH CI CL CM CN CO CR " +
  "CU CY CZ DE DJ DK DO DZ EC EE EG ER ES ET FI FJ FR GA GB GE GH GM GR GT GY HK HN HR HT HU ID IE " +
  "IN IQ IR IS IT JM JO JP KE KG KH KR KW KZ LA LB LI LK LT LU LV LY MA MC MD ME MG MK ML MM MN " +
  "MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PL PR PT PY QA RO RS RU RW SA " +
  "SC SD SE SG SI SK SL SN SO SR SS SV SY TG TH TJ TM TN TR TT TW TZ UA UG US UY UZ VE VN YE ZA ZM ZW"
).split(" ");

const NAMES: Record<string, string> = {
  TR: "Turkey",
  CZ: "Czech Republic",
  MM: "Myanmar",
  HK: "Hong Kong",
  MO: "Macau",
  CD: "DR Congo",
  CI: "Ivory Coast",
  KR: "South Korea",
  US: "USA",
  GB: "United Kingdom",
  AE: "UAE",
  BA: "Bosnia and Herzegovina",
};

const POPULAR = new Set("GB US CA AU SA AE TR FR DE IT ES MY".split(" "));

const display = new Intl.DisplayNames(["en"], { type: "region" });

/** English name for an ISO code, or null when the code isn't a known country. */
export function countryNameFor(code: string): string | null {
  const c = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return null;
  if (NAMES[c]) return NAMES[c];
  try {
    const name = display.of(c);
    return name && name !== c ? name : null;
  } catch {
    return null;
  }
}

export type DefaultCountry = { code: string; name: string; slug: string; region: InsuranceRegion; is_popular: boolean };

export function defaultCountries(): DefaultCountry[] {
  return CODES.map((code) => {
    const name = countryNameFor(code) ?? code;
    return { code, name, slug: countrySlug(name), region: regionForCountry(code), is_popular: POPULAR.has(code) };
  });
}
