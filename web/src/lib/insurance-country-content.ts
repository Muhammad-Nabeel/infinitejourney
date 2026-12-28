import { isSchengenMember, type InsuranceCountry, type InsuranceRegion } from "./insurance";
import { seoLimits } from "./seo-copy";

/*
 * Default copy for the /travel-insurance/<country> pages, from EasyTrip (travel-app/src/lib/insurance-country-content.ts)
 * in our words. A country's intro, requirements and FAQs are stored per country in Admin → Insurance Countries; when
 * one is left empty the page uses the text here. Region rules come first; COUNTRY_NOTES adds what is specific to a
 * few common destinations. Keep every claim to rules that are stable and well documented.
 *
 * The price region is not the visa rule (Turkey is priced with Schengen), so text about Schengen visa rules follows
 * real Schengen membership.
 */

type Rules = "schengen" | "usa" | "world";

const COUNTRY_NOTES: Record<string, string[]> = {
  US: ["A US visitor visa (B1/B2) does not require travel insurance, but a plan is strongly recommended because of the cost of treatment."],
  GB: [
    "A UK visit visa does not require travel insurance. Short-term visitors are charged for most NHS hospital treatment, so medical cover is the main reason to buy a plan.",
    "Students and workers on visas longer than six months pay the Immigration Health Surcharge with their visa application, which gives NHS access. A travel plan still covers the journey and the days before you arrive.",
  ],
  CA: [
    "A Canadian visitor visa does not require insurance, but visitors pay in full for hospital care.",
    "Parents and grandparents applying for the Super Visa must show medical insurance of at least CAD 100,000 for a year, from a Canadian insurer or a foreign one authorised by the Canadian regulator OSFI. Our travel plans are not made for the Super Visa.",
  ],
  AU: [
    "Pakistan has no reciprocal health agreement with Australia, so visitors pay for medical treatment in full.",
    "Student visa holders must keep Overseas Student Health Cover (OSHC) for their whole stay. A travel plan can cover the trip itself, but it does not replace OSHC.",
  ],
  SA: [
    "Saudi tourist and Umrah visas include compulsory health insurance, but its limits are low.",
    "Extra travel insurance is worth it for elderly pilgrims and families, who face the highest medical risk during Umrah and Hajj.",
  ],
  TR: [
    "For a sticker visa the Turkish missions in Pakistan accept only the travel health insurance sold at the visa application centre, so don't buy another policy for that file.",
    "The e-visa does not ask for insurance, but Turkish hospitals charge visitors in full, so a plan is recommended for every trip.",
  ],
};

const REGION_RULES: Record<Rules, (country: string) => string[]> = {
  schengen: (country) => [
    `${country} is in the Schengen area, so travel medical insurance is compulsory for a ${country} visa. The embassy or VFS checks the policy in your visa file.`,
    "The policy must give at least EUR 30,000 of medical cover, be valid in every Schengen country and last for your whole stay. It must cover emergency treatment, hospital stays and repatriation for medical reasons.",
    "Buy the policy before your visa appointment and set it to start on your travel date. If your dates change, ask your adviser to amend the policy before you fly.",
  ],
  usa: (country) => [
    `Healthcare in ${country} is among the most expensive in the world, and visitors pay hospital bills in full. Only worldwide plans cover ${country}.`,
    "Choose a plan with a high medical limit and check that it covers emergency treatment, hospital stays and medical evacuation.",
  ],
  world: (country) => [
    `Whether insurance is compulsory for ${country} depends on your visa type, so check the visa requirements before you apply. Even when it is not required, a plan protects you from medical bills abroad.`,
    "Plans cover emergency medical treatment and hospital stays abroad, and repatriation to Pakistan when a doctor says it is needed.",
  ],
};

function rulesFor(code: string, region: InsuranceRegion): Rules {
  if (isSchengenMember(code)) return "schengen";
  return region === "usa" ? "usa" : "world";
}

/** Default "Insurance requirements" text: one paragraph per rule, in the plain format. */
export function defaultRequirements(code: string, name: string, region: InsuranceRegion) {
  return [...REGION_RULES[rulesFor(code, region)](name), ...(COUNTRY_NOTES[code] ?? [])].join("\n\n");
}

export function defaultIntro(code: string, name: string, region: InsuranceRegion) {
  if (rulesFor(code, region) === "schengen") {
    return `Travel insurance for your ${name} Schengen visa: medical cover above the EUR 30,000 the embassy asks for, valid across the Schengen area, for individuals and families. Compare plans and prices, then book yours online.`;
  }
  return `Travel insurance for ${name} from Pakistan, for individuals and families, for short trips and long stays. Compare plans and prices, then book yours online.`;
}

export function defaultTitle(code: string, name: string, region: InsuranceRegion) {
  const candidates = rulesFor(code, region) === "schengen" ? [`${name} Travel Insurance for Schengen Visa`, `${name} Schengen Visa Insurance`] : [`${name} Travel Insurance from Pakistan`];
  return candidates.find((t) => t.length <= seoLimits.title) ?? `${name} Travel Insurance`;
}

export function defaultDescription(code: string, name: string, region: InsuranceRegion, fromPrice: string | null) {
  const price = fromPrice ? ` from ${fromPrice}` : "";
  const options =
    rulesFor(code, region) === "schengen"
      ? [
          `${name} travel insurance for your Schengen visa${price}: cover above EUR 30,000, individual and family plans, and the policy letter for your file. Compare and book online.`,
          `${name} Schengen visa insurance${price}: individual and family plans with the policy letter for your visa file. Compare and book online.`,
        ]
      : [
          `${name} travel insurance for travellers from Pakistan${price}: compare individual and family plans for short trips and long stays, then book yours online.`,
          `${name} travel insurance${price}: compare individual and family plans for short trips and long stays, then book yours online.`,
          `${name} travel insurance${price}: individual and family plans. Compare prices, then book yours online with our advisers in Lahore.`,
        ];
  return options.find((d) => d.length >= seoLimits.descriptionMin && d.length <= seoLimits.descriptionMax) ?? options.reduce((a, b) => (a.length <= b.length ? a : b)).slice(0, seoLimits.descriptionMax);
}

/**
 * The Google description of a country page: its own text from Admin, with {price} replaced by the current starting
 * price, or the standard one when it is empty or there is no price to fill in.
 */
export function countryDescription(c: Pick<InsuranceCountry, "code" | "name" | "region" | "seo_description">, fromPrice: string | null) {
  const own = c.seo_description;
  if (!own || (!fromPrice && own.includes("{price}"))) return defaultDescription(c.code, c.name, c.region, fromPrice);
  return own.replaceAll("{price}", fromPrice ?? "");
}

/** Default FAQs. They don't quote a price: the page's price table shows the live ones. */
export function defaultFaqs(code: string, name: string, region: InsuranceRegion): { q: string; a: string }[] {
  const rules = rulesFor(code, region);
  const required =
    rules === "schengen"
      ? `Yes. ${name} is a Schengen country, so you need travel medical insurance with at least EUR 30,000 of cover for the visa application.`
      : rules === "usa"
        ? `It is not required for a visitor visa, but it is strongly recommended because medical care in ${name} is very expensive.`
        : `It depends on your visa. Many visas for ${name} do not require it, but it is recommended because it covers medical bills abroad.`;
  return [
    { q: `Do I need travel insurance for ${name}?`, a: required },
    {
      q: `How much does ${name} travel insurance cost from Pakistan?`,
      a: "The price depends on the plan, how long you stay, and whether you choose individual or family cover. The table on this page shows the current starting prices; search your trip to see every plan.",
    },
    {
      q: "Is there an age limit?",
      a: "Travellers up to 65 pay the plan price. Older travellers pay more on individual plans, and the extra depends on age; the booking form shows the exact price when you enter the date of birth. Travellers over 85 can't be covered.",
    },
    {
      q: `Can I buy family travel insurance for ${name}?`,
      a: "Yes. A family plan covers a husband, wife and up to 3 children under 18 for one price. Choose Family on the results page to see family prices.",
    },
    {
      q: `When should I buy insurance for my ${name} trip?`,
      a:
        rules === "schengen"
          ? "Before your visa appointment, because the embassy wants the policy in your file. Set it to start on your travel date, not the date you buy it."
          : "As soon as your travel dates are fixed. Set the policy to start on your travel date.",
    },
    {
      q: `What do I need to book ${name} travel insurance online?`,
      a: "Each traveller's name, date of birth and passport number, your address in Pakistan, and a nominee with their relationship to you. You book on this website without uploading documents or paying online; your adviser confirms the payment and sends the policy by email and WhatsApp.",
    },
  ];
}

/** Admin → Insurance Countries field limits. introMin: the shortest own intro that lets a page into Google. */
export const countryLimits = { name: 60, intro: 600, introMin: 120, text: 6000, faqs: 12, question: 200, answer: 1200 } as const;
