/*
 * The fields of the insurance booking (/travel-insurance/book), as EasyTrip's: what the insurer needs to issue a policy.
 * The form and the API check them with the same rules and messages. No "server-only": the form imports it.
 */

export type InsuranceTraveller = {
  /** As in the passport. */
  name: string;
  /** Date of birth, YYYY-MM-DD. */
  born: string;
  passport: string;
  /** CNIC or B-Form number; optional (children). */
  cnic: string;
};

export type PolicyDetails = { address: string; nominee: string; relation: string };

export const nomineeRelations = ["Spouse", "Father", "Mother", "Son", "Daughter", "Brother", "Sister", "Other"];

/** Passport numbers are stored in capitals, without spaces. */
export const passportNumber = (v: string) => v.toUpperCase().replace(/\s+/g, "");

export function travellerErrors(t: InsuranceTraveller, today: string) {
  const errors: Partial<Record<keyof InsuranceTraveller, string>> = {};
  if (t.name.trim().length < 3) errors.name = "Enter the full name as in the passport.";
  if (!t.born) errors.born = "Enter the date of birth.";
  else if (t.born >= today) errors.born = "The date of birth must be in the past.";
  if (!/^[A-Z0-9]{5,20}$/.test(passportNumber(t.passport))) errors.passport = "Enter a valid passport number.";
  if (t.cnic.trim() && !/^\d{5}-?\d{7}-?\d$/.test(t.cnic.trim())) errors.cnic = "A CNIC has 13 digits, e.g. 35202-1234567-1.";
  return errors;
}

export function policyErrors(p: PolicyDetails) {
  const errors: Partial<Record<keyof PolicyDetails, string>> = {};
  if (p.address.trim().length < 5) errors.address = "Enter your residential address in Pakistan.";
  if (p.nominee.trim().length < 3) errors.nominee = "Enter the nominee's full name.";
  if (!nomineeRelations.includes(p.relation)) errors.relation = "Choose the nominee's relationship.";
  return errors;
}

export const familyError = "A family plan covers a husband, wife and up to 3 children under 18. Book other adults on an individual plan.";
export const uncoveredError = "This plan can't cover a traveller of this age. Choose another plan or ask our adviser.";
