import { Ban, CalendarDays, Clock, FileText, Landmark, Laptop, MapPin, Smartphone, Stamp, UserRound, Wallet } from "lucide-react";
import type { Fact } from "@/components/ij/DetailKit";

/**
 * The long text of each visa page (/visa/<slug>): its H1, key facts and sections. What staff change often (documents,
 * steps, prices, FAQs, SEO title) is in the database: Admin → Visa Settings. A visa without an entry here still has
 * its page, with the database text only.
 *
 * Every rule here was checked in December 2026 against the government's own page or several current sources. Visa rules
 * change: check them again before you edit, and never state a processing time or an approval as certain.
 * Sections are in the plain format (plain-text.ts): "- item" is a list item, a blank line starts a new paragraph.
 */
export type VisaGuide = {
  h1: string;
  /** Shown as cards under the title. */
  facts: Fact[];
  sections: { title: string; text: string }[];
  /** Pages that go with this visa. Text says where the link goes. */
  links: { label: string; href: string }[];
};

const text = (...parts: string[]) => parts.join("\n\n");
const list = (...items: string[]) => items.map((x) => `- ${x}`).join("\n");

export const visaGuides: Record<string, VisaGuide> = {
  "dubai-visit-visa": {
    h1: "Dubai Visit Visa from Pakistan (UAE 30 and 60 Days)",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Online, through a UAE sponsor" },
      { icon: CalendarDays, label: "Usual stay", value: "30 or 60 days" },
      { icon: Clock, label: "When to start", value: "2 to 3 weeks before you fly" },
    ],
    sections: [
      { title: "30-day or 60-day UAE visit visa?", text: text(
        "Both lengths come as single entry or multiple entry. A single-entry visa ends the day you leave the UAE, so if you plan to visit Oman or perform Umrah and return to Dubai, ask for multiple entry.",
        "Your days are counted from the day you enter. Leave before the last one: every day of overstay is fined, and an unpaid fine can block your next visa.",
      ) },
      { title: "Is Dubai issuing visit visas to Pakistanis now?", text: text(
        "The approval rules for Pakistani passports have changed several times, and in 2026 many travellers reported refusals and extra checks. The position can differ by age, profession and travel history. Ask us what is being approved at the moment before you pay for anything.",
        "These make an application stronger:",
        list("A confirmed return ticket and a hotel booking, or your host's Emirates ID and address", "A bank statement that covers the trip", "Earlier visas and travel stamps, if you have them", "The same spelling of your name on the passport, CNIC and ticket"),
      ) },
      { title: "Flights and hotels with your Dubai visa", text: text(
        "Airlines check the visa at the counter in Lahore, Karachi or Islamabad, so do not buy a non-refundable ticket before the visa is approved. We can price the flight, the hotel and the visa together and issue the ticket the day the visa arrives.",
        "Staying with family? You still need an address in the UAE on the application. Deira and Bur Dubai are the cheapest areas for a hotel, and close to the metro.",
      ) },
    ],
    links: [{ label: "Lahore to Dubai flights", href: "/flights/lahore-to-dubai" }, { label: "Dubai tour from Pakistan", href: "/tours/dubai" }, { label: "UAE travel insurance", href: "/travel-insurance/uae" }],
  },
  "umrah-visa": {
    h1: "Umrah Visa from Pakistan: Fee by Length of Stay",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Through an approved operator, on Nusuk" },
      { icon: CalendarDays, label: "Lengths of stay", value: "5, 10, 15, 21 or 28 days" },
      { icon: Clock, label: "Season 1448 AH", value: "Visas issued until 9 March 2027" },
    ],
    sections: [
      { title: "How the Umrah visa works now", text: text(
        "Umrah visas are filed on Saudi Arabia's Nusuk Masar system by operators attested by Pakistan's Ministry of Religious Affairs. Your hotels in Makkah and Madinah and your ground transport have to be booked on the system first; without them the visa is not issued.",
        "Once the visa is issued you have to enter Saudi Arabia within 30 days, so fix your flights before the application goes in.",
      ) },
      { title: "Last dates for Umrah in 2027", text: text(
        list("9 March 2027: last day Umrah visas are issued", "23 March 2027: last day to enter Saudi Arabia", "7 April 2027: everyone on an Umrah visa must have left"),
        "Umrah visas open again after Hajj. Ramadan is expected from about 8 February 2027, so for the last ten nights apply weeks before the closing date.",
      ) },
      { title: "Vaccination certificates for the Umrah visa", text: text(
        "Meningitis (ACWY) is compulsory and must be given at least 10 days before you arrive. Travellers leaving Pakistan also need a polio certificate, with the dose given between 4 weeks and 12 months before travel. The polio certificate is digital and comes from NADRA's immunization portal.",
      ) },
    ],
    links: [{ label: "Customized Umrah packages", href: "/umrah-packages" }, { label: "Saudi Arabia travel insurance", href: "/travel-insurance/saudi-arabia" }, { label: "Lahore to Jeddah flights", href: "/flights/lahore-to-jeddah" }],
  },
  "saudi-visit-visa": {
    h1: "Saudi Arabia Visit Visa from Pakistan: Family and Personal Visits",
    facts: [
      { icon: UserRound, label: "Started by", value: "Your relative or host in Saudi Arabia" },
      { icon: MapPin, label: "In Pakistan", value: "Application, fingerprints and passport" },
      { icon: Ban, label: "Not valid for", value: "Hajj" },
    ],
    sections: [
      { title: "Which Saudi visa do you need?", text: text(
        list(
          "Visiting your husband, wife, parents or children who live there: family visit visa",
          "Visiting another relative or a friend: personal visit visa, on their invitation",
          "Meetings with a Saudi company: business visit visa, on the company's invitation",
          "Umrah: the Umrah visa, with hotels and transport booked in advance",
          "Hajj: only a Hajj visa. Saudi Arabia fines and deports people who try to perform Hajj on a visit visa",
        ),
      ) },
      { title: "How the family visit visa works", text: text(
        "Your relative applies on the Saudi Ministry of Foreign Affairs website with their iqama and gets an approval for each visitor. The approval comes first; nothing can be filed in Pakistan without it.",
        "Send us a copy of the approval with the passports. We complete the application, book the visa centre appointment for fingerprints and tell you which papers prove the relationship, usually the marriage certificate or the family registration certificate (FRC).",
      ) },
      { title: "Can you perform Umrah on a Saudi visit visa?", text: text(
        "Yes, outside the Hajj season. Saudi Arabia allows visitors on a visit visa to perform Umrah with a permit from the Nusuk app. If Umrah is the only reason for your trip, the Umrah visa is simpler, because you do not need a host.",
        "Check single or multiple entry before you pay. The rule for Pakistani passports has changed more than once, and it decides whether you can leave for Dubai or Bahrain and come back.",
      ) },
    ],
    links: [{ label: "Umrah visa fees by length of stay", href: "/visa/umrah-visa" }, { label: "Lahore to Riyadh flights", href: "/flights/lahore-to-riyadh" }, { label: "Saudi Arabia travel insurance", href: "/travel-insurance/saudi-arabia" }],
  },
  "uk-visit-visa": {
    h1: "UK Visit Visa from Pakistan: Fee, Bank Statement and Documents",
    facts: [
      { icon: Wallet, label: "Visa fee", value: "£135 for up to 6 months" },
      { icon: CalendarDays, label: "Earliest you can apply", value: "3 months before travel" },
      { icon: Clock, label: "Decision", value: "Usually about 3 weeks after fingerprints" },
    ],
    sections: [
      { title: "UK visit visa fee from Pakistan", text: text(
        "The Standard Visitor visa costs £135 for a stay of up to 6 months, paid online to UK Visas and Immigration. Every person applies and pays separately, babies included. The visa centre's extra services are optional.",
        "Visitor visas for 2, 5 or 10 years cost more and still limit each visit to 6 months. They make sense for parents who visit every year and have used a UK visa properly before.",
      ) },
      { title: "How much bank statement is needed for a UK visit visa?", text: text(
        "UK rules set no minimum balance. The officer checks that you can pay for the trip without working, and that the money is yours. Six months of statements should show your salary or business income arriving, normal spending, and enough left for the trip.",
        "A large deposit a week before you apply does more harm than a modest balance. If there is one, explain it in the cover letter and attach the proof: a property sale, a committee payout or a gift letter.",
      ) },
      { title: "Documents for visiting family in the UK", text: text(
        list(
          "Invitation letter with your host's address, the dates and who pays for what",
          "Host's British passport, or their eVisa share code",
          "Proof of how you are related: birth, marriage or family registration certificate",
          "If the host is paying: their last six months of bank statements and payslips",
          "Your own ties to Pakistan: job letter with approved leave, business papers, property, and the family staying behind",
        ),
      ) },
      { title: "UK eVisa for Pakistani visitors: no more sticker", text: text(
        "Since 25 February 2026 visitors from Pakistan get an electronic visa instead of a sticker. You keep your passport after the fingerprint appointment, and the decision comes by email.",
        "Before you fly, sign in to your UKVI account and check your name, your passport number and the dates. The passport in the account must be the one you travel on. A sticker visa issued earlier stays valid until its last date.",
      ) },
      { title: "Why UK visit visas from Pakistan are refused", text: text(
        "Most refusal letters quote paragraph V 4.2 of the UK Immigration Rules: the officer is not satisfied that you are a genuine visitor who will leave at the end of the visit, or that you have enough money. The usual causes are income that does not match the statement, a vague travel plan, and family ties in the UK that look stronger than the ones in Pakistan.",
        "We go through each of these before you submit. If you have been refused before, bring the letter: every refusal must be declared in the new application.",
      ) },
    ],
    links: [{ label: "Lahore to London flights", href: "/flights/lahore-to-london" }, { label: "Islamabad to Manchester flights", href: "/flights/islamabad-to-manchester" }, { label: "UK travel insurance", href: "/travel-insurance/united-kingdom" }, { label: "United Kingdom tour from Pakistan", href: "/tours/uk" }],
  },
  "schengen-visa": {
    h1: "Schengen Visa from Pakistan: Embassy, Fee and Documents",
    facts: [
      { icon: Wallet, label: "Visa fee", value: "€90 adults, €45 ages 6 to 11" },
      { icon: CalendarDays, label: "Longest stay", value: "90 days in any 180 days" },
      { icon: Clock, label: "Apply", value: "6 months to 15 days before travel" },
    ],
    sections: [
      { title: "Which Schengen embassy should you apply to?", text: text(
        "The country where you will spend the most nights. If two are equal, the one you enter first. Germany for six nights and France for four means the German embassy, even if you land in Paris.",
        "Do not choose an embassy because someone calls it easy and then book a trip that goes elsewhere. The officer compares your hotel nights with the country you applied to, and a mismatch is a reason for refusal. Some countries take files at a visa centre in Lahore, Karachi or Islamabad, others only in Islamabad, and we tell you which applies to your trip.",
      ) },
      { title: "Schengen visa fee and other costs", text: text(
        list(
          "Embassy fee: €90 for adults and €45 for children aged 6 to 11. Under 6 there is no fee",
          "Visa centre service charge, where a centre collects the file",
          "Travel insurance with at least €30,000 of medical cover for the whole stay",
          "Translations and bank letters, if your papers need them",
        ),
        "The fee is not returned if the visa is refused, so it pays to check the file first.",
      ) },
      { title: "Travel insurance, hotels and flights for the file", text: text(
        "The insurance has to cover every Schengen country, emergency treatment and repatriation, from the day you enter to the day you leave. You can compare plans above the €30,000 minimum on our travel insurance page and get the policy letter for the file.",
        "Use reservations, not paid tickets, until the visa is approved. The hotel nights, the flight dates, the insurance dates and the leave letter from your employer should all match to the day.",
      ) },
      { title: "How long does a Schengen visa take from Pakistan?", text: text(
        "The rule is a decision within 15 days of your appointment, and up to 45 days when the embassy wants a closer look. In practice the appointment is the slow part: for June to August, look for one in February or March.",
        "Your fingerprints are kept for 59 months. If you gave them for an earlier Schengen visa in that time, some embassies reuse them.",
      ) },
    ],
    links: [{ label: "Schengen travel insurance prices", href: "/travel-insurance" }, { label: "Germany travel insurance", href: "/travel-insurance/germany" }, { label: "France travel insurance", href: "/travel-insurance/france" }, { label: "Italy travel insurance", href: "/travel-insurance/italy" }, { label: "Spain travel insurance", href: "/travel-insurance/spain" }],
  },
  "turkey-visit-visa": {
    h1: "Turkey Visa for Pakistanis: E-Visa or Sticker Visa",
    facts: [
      { icon: Laptop, label: "E-visa", value: "Only with a valid Schengen, UK, US or Irish visa" },
      { icon: Stamp, label: "Everyone else", value: "Sticker visa, before travel" },
      { icon: CalendarDays, label: "Best months", value: "April to June, September to November" },
    ],
    sections: [
      { title: "Who can get the Turkey e-visa from Pakistan?", text: text(
        "Pakistani passport holders can use Turkey's e-visa website only if they hold a valid visa or residence permit from a Schengen country, the UK, the USA or Ireland. It must still be valid on the day you land, and an electronic visa is usually not accepted as the supporting one. UK visit visas are electronic now, so ask us before you rely on one.",
        "The e-visa gives one entry and a stay of up to 30 days. Carry the visa or permit you used to get it: the airline and the border officer will ask for it.",
      ) },
      { title: "Turkey sticker visa from Lahore, Karachi or Islamabad", text: text(
        "Without one of those visas you apply for a sticker visa through a Turkish visa application centre. Lahore has one, so you do not need to travel to Islamabad. The file is close to a Schengen one, with a bank statement, job or business papers, hotel bookings and a return ticket.",
        "Travel health insurance is compulsory for the sticker visa, and only the policy sold at the visa centre is accepted. You choose 3 months, 6 months or 1 year there, so do not buy another policy for this file.",
        "We fill in the form, prepare the file and book the appointment. Start four to six weeks before a summer trip, and earlier if your passport is new and has no travel history.",
      ) },
      { title: "Planning Istanbul and Cappadocia around the visa", text: text(
        "The visa officer wants a hotel for every night, so decide your route first. A common first trip is four nights in Istanbul, two in Cappadocia and one in Bursa. Our Turkey tour gives you that plan with hotel names, which you can use in the file.",
      ) },
    ],
    links: [{ label: "Turkey tour package from Pakistan", href: "/tours/turkey" }, { label: "Lahore to Istanbul flights", href: "/flights/lahore-to-istanbul" }, { label: "Turkey travel insurance", href: "/travel-insurance/turkey" }],
  },
  "malaysia-visit-visa": {
    h1: "Malaysia Visa for Pakistanis: eVISA Documents and Steps",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Online (eVISA), before travel" },
      { icon: Smartphone, label: "Before you land", value: "Free digital arrival card (MDAC)" },
      { icon: Clock, label: "When to start", value: "2 to 3 weeks before you fly" },
    ],
    sections: [
      { title: "Malaysia eVISA from Pakistan, step by step", text: text(
        "Malaysia gives Pakistani visitors an electronic visa, so your passport stays with you. The application asks for a clear passport scan, a photo on a white background, a return ticket, a hotel booking and a bank statement.",
        "Scans cause most delays. The passport page has to show all four corners and both lines of code at the bottom, with no flash or shadow. We check every file before we upload it.",
      ) },
      { title: "The Malaysia digital arrival card (MDAC)", text: text(
        "The visa alone is not enough. Every visitor fills in the free Malaysia Digital Arrival Card online in the three days before landing. Airlines ask for it at check-in. It is free on the official immigration website, so do not pay anyone for it.",
      ) },
      { title: "Malaysia and Singapore on one trip", text: text(
        "Kuala Lumpur to Singapore is a short flight or about five hours by bus, and many families visit both. You need a separate visa for each country. Apply for Singapore first, because its papers take longer. The Malaysian eVISA normally allows one entry, so fly into one city and home from the other instead of going back.",
      ) },
    ],
    links: [{ label: "Malaysia tour package from Pakistan", href: "/tours/malaysia" }, { label: "Lahore to Kuala Lumpur flights", href: "/flights/lahore-to-kuala-lumpur" }, { label: "Singapore visit visa", href: "/visa/singapore-visit-visa" }, { label: "Malaysia travel insurance", href: "/travel-insurance/malaysia" }],
  },
  "thailand-visit-visa": {
    h1: "Thailand Visa for Pakistanis: E-Visa, Funds and Arrival Card",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Online (Thai e-visa), before travel" },
      { icon: CalendarDays, label: "Usual stay", value: "Up to 60 days" },
      { icon: Clock, label: "When to start", value: "About 4 weeks before you fly" },
    ],
    sections: [
      { title: "Thailand e-visa from Pakistan", text: text(
        "Since January 2025 the Thai embassy in Islamabad takes tourist visa applications online. You upload the papers, pay the fee, and the visa comes by email with no sticker in the passport. Pakistan is not on Thailand's visa-free or visa-on-arrival lists, so apply before you travel.",
        "The embassy quotes about 14 working days after it receives the fee. Leave four weeks to be safe, and more before Eid and December.",
      ) },
      { title: "How much money do you need to show?", text: text(
        "Thailand asks tourists for proof of funds, usually given as 20,000 baht per person, with a recent bank statement. If someone else is paying, add a sponsor letter with their statement and proof of the relationship.",
        "The hotel booking has to cover the first part of your stay and match the flight. For Bangkok, Pattaya and Phuket on one trip, book every night, not only the first city.",
      ) },
      { title: "Thailand Digital Arrival Card (TDAC)", text: text(
        "Every visitor fills in the free Thailand Digital Arrival Card online in the three days before landing. Keep the QR code on your phone with the e-visa. It costs nothing on the official website.",
      ) },
    ],
    links: [{ label: "Thailand tour package from Pakistan", href: "/tours/thailand" }, { label: "Lahore to Bangkok flights", href: "/flights/lahore-to-bangkok" }, { label: "Thailand travel insurance", href: "/travel-insurance/thailand" }],
  },
  "azerbaijan-visit-visa": {
    h1: "Baku Visa for Pakistanis: Azerbaijan E-Visa",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Online (ASAN e-visa)" },
      { icon: Clock, label: "Usual time", value: "About 3 working days; urgent available" },
      { icon: CalendarDays, label: "Longest stay", value: "Up to 30 days" },
    ],
    sections: [
      { title: "Azerbaijan e-visa from Pakistan", text: text(
        "Baku is one of the quickest visas for Pakistani travellers. The ASAN e-visa needs a passport scan, your travel dates and an address in Azerbaijan. The standard one usually takes about three working days, and an urgent one is available when your flight is close.",
        "It gives one entry and a stay of up to 30 days. Print it, and check every letter against your passport: a spelling mistake means a new application and a new fee.",
      ) },
      { title: "Staying longer than 15 days?", text: text(
        "Visitors who stay more than 15 days have to be registered with the migration service. Hotels usually do it for you. If you rent an apartment, ask the owner to register you, and keep the confirmation for the airport.",
      ) },
      { title: "Best time for a Baku trip", text: text(
        "May to October is warm and dry in Baku and green in Gabala. December to February brings snow to Shahdag and Tufandag, which is why winter tours sell well in Pakistan. In both seasons the wind in Baku is strong, so pack a jacket.",
      ) },
    ],
    links: [{ label: "Baku tour package from Pakistan", href: "/tours/baku" }, { label: "Lahore to Baku flights", href: "/flights/lahore-to-baku" }, { label: "Azerbaijan travel insurance", href: "/travel-insurance/azerbaijan" }],
  },
  "singapore-visit-visa": {
    h1: "Singapore Visa for Pakistanis: E-Visa Through an Agent",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Through an authorised agent" },
      { icon: Smartphone, label: "Before you land", value: "Free SG Arrival Card" },
      { icon: Clock, label: "When to start", value: "3 to 4 weeks before you fly" },
    ],
    sections: [
      { title: "How the Singapore visa works for Pakistanis", text: text(
        "Pakistani citizens cannot file the Singapore visa themselves from Pakistan; an authorised agent submits it to the immigration authority (ICA). The visa is electronic, so the passport stays with you.",
        "ICA may ask for a contact in Singapore or a letter of introduction. If you know someone there, tell us their details at the start, because it can shorten the process.",
      ) },
      { title: "What makes a Singapore application stronger", text: text(
        list("A job letter or business papers that match your bank statement", "Hotel bookings for every night, and a return ticket", "Earlier travel to Malaysia, Dubai or Europe with a clean record", "One clear reason for the trip, written in two or three lines"),
        "Singapore checks applications closely, and a refusal makes the next one harder. Send a complete file once rather than a thin one twice.",
      ) },
      { title: "The SG Arrival Card", text: text(
        "In the three days before you land, fill in the SG Arrival Card with its health declaration on the ICA website. It is free. The visa and the arrival card are two separate things, and you need both.",
      ) },
    ],
    links: [{ label: "Singapore tour package from Pakistan", href: "/tours/singapore" }, { label: "Malaysia visa for Pakistanis", href: "/visa/malaysia-visit-visa" }, { label: "Singapore travel insurance", href: "/travel-insurance/singapore" }],
  },
  "uzbekistan-visit-visa": {
    h1: "Uzbekistan Visa for Pakistanis: Samarkand and Bukhara Trips",
    facts: [
      { icon: Stamp, label: "Visa", value: "Needed before you travel" },
      { icon: CalendarDays, label: "Best months", value: "April to June, September to October" },
      { icon: Clock, label: "When to start", value: "3 to 4 weeks before you fly" },
    ],
    sections: [
      { title: "Uzbekistan visa from Pakistan: embassy or online?", text: text(
        "Pakistani visitors need a visa before they fly. Uzbekistan has been moving more nationalities to its online visa, and the route open to Pakistani passports has changed, so we confirm which one applies to your dates before you pay. For the sticker visa, your passport goes to the embassy in Islamabad.",
        "Either way you need a passport valid for at least six months, a photo, hotel bookings and a return ticket.",
      ) },
      { title: "An Islamic heritage trip to Samarkand and Bukhara", text: text(
        "Most Pakistani visitors go for the history: the mausoleum of Imam al-Bukhari near Samarkand, the shrine of Bahauddin Naqshband outside Bukhara, and the Hazrati Imam complex in Tashkent with its early copy of the Quran.",
        "A week is enough for all three cities. The high-speed train takes about two hours from Tashkent to Samarkand. Seats sell out in spring, so we book them with the hotels.",
      ) },
      { title: "Hotel registration in Uzbekistan", text: text(
        "Hotels register foreign guests and give you a slip or record it online. Keep every slip until you leave. If you stay with friends, your host has to register you.",
      ) },
    ],
    links: [{ label: "Uzbekistan tour package from Pakistan", href: "/tours/uzbekistan" }, { label: "Uzbekistan travel insurance", href: "/travel-insurance/uzbekistan" }],
  },
  "canada-visit-visa": {
    h1: "Canada Visit Visa from Pakistan: Documents, Funds and Refusals",
    facts: [
      { icon: Laptop, label: "How you apply", value: "Online, then fingerprints" },
      { icon: CalendarDays, label: "Usual stay", value: "Up to 6 months per visit" },
      { icon: Clock, label: "When to start", value: "At least 2 to 3 months before travel" },
    ],
    sections: [
      { title: "What a Canadian visa officer looks for", text: text(
        "Officers read the file quickly and ask one question: will this person leave Canada at the end of the visit? Your papers have to answer it without a long letter.",
        list("A job with approved leave, or a business that needs you back", "Six months of bank statements that match your income", "Family, property or studies in Pakistan", "Earlier travel to the UK, Schengen or the USA, with visas you respected", "A clear purpose, with dates, places and who pays"),
      ) },
      { title: "Refused under R179(b)? What it means", text: text(
        "Most Canadian refusals from Pakistan quote section R179(b): the officer is not satisfied that you will leave at the end of your stay. The letter then ticks reasons such as family ties, purpose of visit or finances.",
        "You can apply again at any time, but the new file has to answer those reasons with new evidence. We compare your old file with the refusal letter and tell you honestly whether anything has changed enough to try again.",
      ) },
      { title: "Visiting children in Canada: visitor visa or Super Visa?", text: text(
        "Parents and grandparents of Canadian citizens and permanent residents have two choices. The visitor visa usually allows up to 6 months per visit. The Super Visa allows much longer stays, but your child has to meet an income level, and you need medical insurance from an approved insurer with at least CAD 100,000 of cover for a year.",
        "For a single visit of a few months, the visitor visa is simpler. For long stays with grandchildren, ask us to check whether your child meets the Super Visa income level.",
      ) },
    ],
    links: [{ label: "Canada tour from Pakistan", href: "/tours/canada" }, { label: "Canada travel insurance", href: "/travel-insurance/canada" }],
  },
  "australia-visit-visa": {
    h1: "Australia Visit Visa from Pakistan (Subclass 600)",
    facts: [
      { icon: Stamp, label: "Visa type", value: "Visitor visa, subclass 600" },
      { icon: CalendarDays, label: "Usual stay", value: "3, 6 or 12 months, as granted" },
      { icon: Clock, label: "When to start", value: "At least 2 to 3 months before travel" },
    ],
    sections: [
      { title: "Australia visitor visa subclass 600 explained", text: text(
        "Pakistani visitors apply for the Visitor visa (subclass 600) online. The Tourist stream covers holidays and family visits. In the Sponsored Family stream, a relative who is an Australian citizen or permanent resident sponsors you and may be asked to pay a security bond that is returned when you leave on time.",
        "The visa is electronic and linked to your passport number. If you renew your passport after the visa is granted, the details have to be updated before you fly.",
      ) },
      { title: "Proving that you are a genuine visitor", text: text(
        list("Leave approval from your employer, or proof that your business runs while you are away", "Bank statements and tax returns for the last year", "Family members who stay in Pakistan", "A travel plan with cities and dates, not only \"to visit relatives\"", "Earlier visas and travel history"),
        "Some visas come with condition 8503, \"No further stay\", which means you cannot apply for most other visas while you are there. Read the grant letter before you plan to extend.",
      ) },
      { title: "Fingerprints and health checks", text: text(
        "After you apply, the department may ask for fingerprints and a photo at a collection centre in Pakistan. Older travellers and anyone staying longer may also be sent for a medical check. Wait for the request letter before you book either one, because the centre and the clinic need the number on it.",
      ) },
    ],
    links: [{ label: "Australia tour from Pakistan", href: "/tours/australia" }, { label: "Australia travel insurance", href: "/travel-insurance/australia" }],
  },
  "japan-visit-visa": {
    h1: "Japan Visit Visa from Pakistan: Itinerary and Documents",
    facts: [
      { icon: Landmark, label: "Decided by", value: "The Embassy of Japan" },
      { icon: FileText, label: "Key paper", value: "Day-by-day schedule of stay" },
      { icon: Clock, label: "When to start", value: "6 to 8 weeks before travel" },
    ],
    sections: [
      { title: "The schedule of stay: the paper that decides most files", text: text(
        "Japan asks for a schedule that says where you will be on every day of the trip, with the hotel for every night. It has to match the flight reservation and the hotel bookings exactly.",
        "Tokyo for four nights, Kyoto for two and Osaka for two is a plan an officer can check. \"Tokyo and other cities\" is not. We write the schedule with you and book reservations to match it.",
      ) },
      { title: "Where to apply: Islamabad or Karachi", text: text(
        "Japan takes visa files at two centres in Pakistan, by where you live. Punjab, Khyber Pakhtunkhwa, Islamabad, Azad Kashmir and Gilgit-Baltistan use Islamabad; Sindh and Balochistan use Karachi. From Lahore, plan a day trip to Islamabad.",
        "We check the file in our DHA Lahore office first, so you make the trip once.",
      ) },
      { title: "Tourist visit, or an invitation from Japan?", text: text(
        "For tourism you show your own money, job and plan. If a friend, relative or company in Japan invites you, the file also needs papers from their side: an invitation letter with the reason, a letter of guarantee if they are paying, and proof of their status and address in Japan. Ask them to send the originals early.",
      ) },
      { title: "When to travel to Japan", text: text(
        "Cherry blossom in late March and early April and autumn colours in November are the two peaks, and hotels in Kyoto fill months ahead. For either one, start planning three to four months before. June is rainy, and August is hot and humid.",
      ) },
    ],
    links: [{ label: "Japan travel insurance", href: "/travel-insurance/japan" }, { label: "Visa consultants in Lahore", href: "/consultancy" }],
  },
};
