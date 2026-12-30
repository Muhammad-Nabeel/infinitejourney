import { adClickDetails } from "@/lib/ad-click";
import { formatDay } from "@/lib/dates";
import { refuseSpam } from "@/lib/form-protection";
import { ageOn, durationLabel, isFamily, isIsoDate, money, parseInsuranceSearch, planPrice, priceTrip, travellerLimits } from "@/lib/insurance";
import { familyError, passportNumber, policyErrors, travellerErrors, uncoveredError, type InsuranceTraveller } from "@/lib/insurance-booking";
import { getActiveCountries, getActivePlans } from "@/lib/insurance-data";
import { leadRef, saveLead } from "@/lib/leads";

/*
 * Saves a travel insurance booking from /travel-insurance/book in Admin → Bookings, as EasyTrip's service requests: it is
 * pending until an adviser arranges payment. The price is worked out here from the plan in the database and the
 * travellers' ages, never taken from the browser. Passport, CNIC and nominee details stay out of the alert email.
 */

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const refuse = (error: string) => Response.json({ ok: false, error }, { status: 400 });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = obj(await request.json());
  } catch {
    return refuse("Please fill in the form again.");
  }
  // Honeypot: real visitors never fill this hidden field.
  if (str(body.website)) return Response.json({ ok: true });

  try {
    const [plans, countries] = await Promise.all([getActivePlans(), getActiveCountries()]);
    const search = parseInsuranceSearch({ country: str(body.country, 2), duration: str(body.duration, 4), type: str(body.type, 12), start: str(body.start, 10) }, countries);
    const plan = plans.find((p) => p.id === str(body.plan, 40));
    if (!search || !plan || !plan.regions.includes(search.country.region)) return refuse("This plan is no longer available for your trip. Please search again.");
    const { country, duration, type, start } = search;

    const travellers: InsuranceTraveller[] = (Array.isArray(body.travellers) ? body.travellers : []).map(obj).map((t) => ({
      name: str(t.name, 100),
      born: str(t.born, 10),
      passport: passportNumber(str(t.passport, 30)),
      cnic: str(t.cnic, 20),
    }));
    const { min, max } = travellerLimits(type);
    if (travellers.length < min || travellers.length > max) return refuse(type === "family" ? familyError : `Add 1 to ${max} travellers.`);
    const today = new Date().toISOString().slice(0, 10);
    for (const [i, t] of travellers.entries()) {
      const [error] = Object.values(travellerErrors({ ...t, born: isIsoDate(t.born) ? t.born : "" }, today));
      if (error) return refuse(`Traveller ${i + 1}: ${error}`);
    }
    const births = travellers.map((t) => t.born);
    if (type === "family" && !isFamily(births, start)) return refuse(familyError);

    const policy = { address: str(body.address, 300), nominee: str(body.nominee, 100), relation: str(body.relation, 20) };
    const [policyError] = Object.values(policyErrors(policy));
    if (policyError) return refuse(policyError);
    const contact = { name: str(body.name, 120), phone: str(body.phone, 40), email: str(body.email) };
    if (!contact.name || contact.phone.replace(/\D/g, "").length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) return refuse("Enter your name, phone number and email address.");

    const each = planPrice(plan, duration, type);
    const price = priceTrip(plan, duration, type, births, start);
    if (each === null || !price) return refuse("This plan is no longer sold for your trip length. Please search again.");
    if (price.increases.includes(null)) return refuse(uncoveredError);

    const older = travellers.flatMap((t, i) => (price.increases[i] ? [`${t.name} +${price.increases[i]}% (age ${ageOn(t.born, start)})`] : []));
    const message = str(body.message, 1000);
    const count = `${travellers.length} traveller${travellers.length === 1 ? "" : "s"}`;
    const shared = {
      Request: "Travel insurance booking, payment pending",
      Plan: `${plan.insurer} ${plan.name} (${plan.coverage} cover)`,
      Destination: country.name,
      "Trip length": durationLabel(duration),
      "Start date": formatDay(start),
      "Plan type": type === "family" ? "Family" : "Individual",
      Price: `${money(price.total, plan.currency)} for ${count} (${money(each, plan.currency)} per ${type === "family" ? "family" : "person"}${older.length ? `; ${older.join(", ")}` : ""})${price.confirm ? ". Someone is over 65: confirm the family price before payment." : ""}`,
      ...(message ? { Message: message } : {}),
    };
    const details: Record<string, string> = {
      ...shared,
      ...Object.fromEntries(travellers.map((t, i) => [`Traveller ${i + 1}`, [t.name, `Born ${formatDay(t.born)} (age ${ageOn(t.born, start)})`, `Passport ${t.passport}`, t.cnic && `CNIC ${t.cnic}`].filter(Boolean).join("\n")])),
      Address: policy.address,
      Nominee: `${policy.nominee} (${policy.relation})`,
      ...adClickDetails(request),
    };

    // After the checks above, so a booking they refuse does not use up the token or the limit
    const refused = await refuseSpam(request, "form", body.turnstile);
    if (refused) return refused;

    const lead = await saveLead(
      { kind: "insurance", page: "/travel-insurance/book", locale: str(body.locale, 5) || "en", ...contact, details },
      { emailDetails: { ...shared, Travellers: `${count}: passport, address and nominee details are in Admin → Bookings` } },
    );
    return Response.json({ ok: true, ref: leadRef(lead.id), total: price.total });
  } catch (e) {
    console.error("Saving an insurance booking failed", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
