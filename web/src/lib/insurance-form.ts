import { insuranceDurations, isSchengenMember, type CountrySummary, type InsuranceDuration, type InsurancePlan } from "./insurance";
import type { CountryOption } from "@/components/search/CountryField";

/** What the quote form's country box needs, popular countries flagged. */
export function formCountries(countries: CountrySummary[]): CountryOption[] {
  return countries.map((c) => ({ code: c.code, name: c.name, popular: c.is_popular, hint: isSchengenMember(c.code) ? "Schengen" : undefined }));
}

/** Trip lengths that at least one active plan sells; every length while there are no plans yet. */
export function formDurations(plans: InsurancePlan[]): InsuranceDuration[] {
  const sold = insuranceDurations.map((d) => d.code).filter((d) => plans.some((p) => p.is_active && p.prices.some((x) => x.duration === d)));
  return sold.length ? sold : insuranceDurations.map((d) => d.code);
}
