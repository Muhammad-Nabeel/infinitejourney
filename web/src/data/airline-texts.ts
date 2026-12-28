/**
 * The hand-written text of each airline page, by address (/airlines/<slug>). An airline WITHOUT an entry here, or with
 * no route in routes.ts, stays live for visitors but is noindex: write what is only true for that airline.
 *
 * Routes and baggage checked in December 2026, baggage on each airline's own website where it publishes one. Airlines
 * change both without notice, so the page tells visitors to confirm before they pay. No fares here: they go in routes.ts.
 * Sections are in the plain format (plain-text.ts): "- item" is a list item, a blank line starts a new paragraph.
 */
export type AirlineText = {
  /** Google title and description (60 and 120 to 160 characters). */
  title: string;
  description: string;
  intro: string[];
  /** Pakistani cities it flies from, in one line. */
  from: string;
  /** Economy baggage: [fare, allowance]. Also in the baggage tool (/tools/baggage-allowance). */
  baggage: [string, string][];
  sections: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
};

const text = (...parts: string[]) => parts.join("\n\n");

export const airlineTexts: Record<string, AirlineText> = {
  /* ---------------- Pakistani airlines ---------------- */
  pia: {
    title: "PIA Tickets: Domestic, UK & Umrah Flights from Pakistan",
    description: "Book PIA tickets for Karachi, Lahore, Islamabad, Skardu, Gilgit, Jeddah, Madinah, London and Manchester. See PIA baggage and get today's fare.",
    from: "Karachi, Lahore, Islamabad, Multan, Peshawar, Quetta, Faisalabad, Sukkur, Skardu, Gilgit, Chitral, Turbat",
    intro: [
      "PIA, the national airline, lands in more Pakistani cities than any other carrier. It is often the only choice for Gilgit and Chitral, and it is again the only airline with non-stop flights from Lahore to London and Manchester.",
    ],
    baggage: [
      ["Domestic economy", "20 kg"],
      ["Jeddah and Madinah, economy", "40 kg"],
      ["Abu Dhabi, economy", "30 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Where PIA is the best choice", text: text(
        "- UK without a stop: Islamabad to London, Manchester and Birmingham; Lahore to London and Manchester\n- Northern areas: Islamabad to Skardu and Gilgit, and flights to Skardu from Lahore and Karachi in some seasons\n- Umrah with heavy bags: the economy allowance to Jeddah and Madinah is higher than on most rivals\n- Toronto and Paris non-stop from Islamabad",
      ) },
      { title: "What to check before you buy", text: text(
        "Some UK and Canada flights do not go every day, so fix the return date at the same time as the outbound. Mountain flights depend on the weather: keep a spare day after Skardu and Gilgit. Put a phone number in the booking that you use every day, so a change of time reaches you.",
      ) },
    ],
    faqs: [
      { q: "Does PIA fly direct to the UK?", a: "Yes. PIA flies non-stop from Islamabad to London Heathrow, Manchester and Birmingham, and from Lahore to London Heathrow and Manchester. Not every flight is daily, so ask us which days run in your week." },
      { q: "How much baggage does PIA allow on domestic flights?", a: "PIA's domestic rules list 20 kg in economy, 25 kg in executive economy and 30 kg in business class, with 7 kg of hand baggage in economy. Promotional fares can differ, so we check your ticket before you pay." },
      { q: "Can I fly PIA to Skardu?", a: "Yes, from Islamabad through the year when the weather allows, and at times from Lahore and Karachi. Summer seats sell out weeks ahead." },
    ],
  },
  airblue: {
    title: "Airblue Tickets: Fares, Baggage & Routes from Pakistan",
    description: "Airblue tickets from Lahore, Karachi, Islamabad and Multan to Dubai, Sharjah, Jeddah, Riyadh and Baku. Compare Value, Flexi and Xtra fares.",
    from: "Lahore, Karachi, Islamabad, Multan, Quetta",
    intro: [
      "Airblue is one of Pakistan's oldest private airlines. It links Karachi, Lahore, Islamabad and Quetta, and flies from Pakistan to Dubai, Sharjah, Abu Dhabi, Jeddah, Riyadh, Dammam and, since 2026, from Lahore to Baku.",
    ],
    baggage: [
      ["Economy Value", "No checked bag"],
      ["Economy Flexi", "20 kg, one bag"],
      ["Economy Xtra", "30 kg, one bag"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Value, Flexi or Xtra: which Airblue fare to buy", text: text(
        "The price you see first is usually the Value fare, which has no checked bag. It suits a day trip from Karachi to Lahore with a small bag. For a week in Dubai, Flexi with 20 kg is normally cheaper than Value plus a bag bought later. For Umrah or a family visit, look at Xtra with 30 kg.",
        "The fares also differ in change and refund fees. If your date may move, tell us before we issue the ticket.",
      ) },
      { title: "Good to know on Airblue flights", text: text(
        "The allowance is one bag, not several small ones, and one bag may not weigh more than 30 kg. Buy extra weight before you reach the airport, because the counter rate is usually higher.",
      ) },
    ],
    faqs: [
      { q: "Does the cheapest Airblue ticket include baggage?", a: "No. Economy Value includes only 7 kg of hand baggage. Flexi includes one 20 kg bag and Xtra one 30 kg bag." },
      { q: "From which cities does Airblue fly to Jeddah?", a: "Airblue flies to Jeddah from Lahore, Islamabad and Multan. From Karachi, look at Saudia, PIA, Fly Jinnah or AirSial instead." },
      { q: "Does Airblue fly from Lahore to Baku?", a: "Yes, it started the route in May 2026, on some days of the week. You need an Azerbaijan e-visa before you fly." },
    ],
  },
  airsial: {
    title: "AirSial Tickets: Karachi, Lahore, Islamabad & Jeddah",
    description: "AirSial tickets for Karachi, Lahore, Islamabad, Peshawar and Quetta, and from Pakistan to Jeddah, Riyadh, Dubai and Muscat. Get today's fare.",
    from: "Karachi, Lahore, Islamabad, Sialkot, Multan, Peshawar, Quetta",
    intro: [
      "AirSial was started by the business community of Sialkot and flew its first passengers in December 2020. Today it competes on the main domestic routes and flies to Jeddah, Riyadh, Dammam, Dubai, Abu Dhabi and Muscat.",
    ],
    baggage: [
      ["Economy", "20 kg, one bag"],
      ["Lowest fares", "May be hand baggage only"],
      ["Hand baggage", "7 kg, one piece"],
    ],
    sections: [
      { title: "AirSial for domestic flights", text: text(
        "From Karachi it flies to Lahore, Islamabad, Peshawar, Quetta and Sialkot. On Karachi to Lahore and Karachi to Islamabad it is one of four airlines, which keeps fares moderate, so compare the departure time as well as the price. Traders from Sialkot, Gujrat and Gujranwala can reach Karachi without driving to Lahore first.",
      ) },
      { title: "AirSial for Umrah and Gulf travel", text: text(
        "AirSial flies to Jeddah from Karachi, Islamabad, Multan and Peshawar. The bag allowance is one piece, so two people sharing a ticket reference still need two separate bags, each within the limit. Tell us if you will bring Zamzam home, and we ask what the airline accepts on your date.",
      ) },
    ],
    faqs: [
      { q: "How much luggage can I take on AirSial?", a: "AirSial publishes 20 kg in one checked piece and 7 kg of hand baggage. The free allowance depends on the fare, and the lowest fares can be without a checked bag, so read the baggage line on the ticket." },
      { q: "Does AirSial fly to Jeddah?", a: "Yes, from Karachi, Islamabad, Multan and Peshawar. Days and times change by season." },
      { q: "Does AirSial fly from Sialkot?", a: "Yes, Sialkot is its home. The main domestic flight from there is to Karachi." },
    ],
  },
  "fly-jinnah": {
    title: "Fly Jinnah Tickets: Cheap Domestic & Gulf Flights",
    description: "Fly Jinnah tickets for Karachi, Lahore, Islamabad, Peshawar and Quetta, plus Dubai, Sharjah, Jeddah and Riyadh. Compare Basic, Value and Ultimate.",
    from: "Karachi, Lahore, Islamabad, Peshawar, Quetta, Multan, Sialkot, Faisalabad",
    intro: [
      "Fly Jinnah is a low-cost airline owned by Pakistan's Lakson Group and Air Arabia. It flew its first domestic route in October 2022 and has added Gulf and Saudi flights quickly since then: Jeddah, Riyadh, Dammam, Dubai, Abu Dhabi, Al Ain, Sharjah and Bahrain.",
    ],
    baggage: [
      ["Basic", "No checked bag"],
      ["Value", "23 kg on domestic, 20 or 30 kg on international flights"],
      ["Ultimate", "46 kg in two bags on domestic, 40 kg on international flights"],
      ["Hand baggage", "10 kg"],
    ],
    sections: [
      { title: "Is the Basic fare really the cheapest?", text: text(
        "For one night in Karachi with a small bag, yes: Fly Jinnah allows 10 kg in the cabin, which is more than most airlines on the same route. With one suitcase, compare the Value fare first. Bags bought at the counter cost the most, and seats, meals and changes are extra on Basic.",
      ) },
      { title: "Fly Jinnah to the Gulf and Saudi Arabia", text: text(
        "The routes grow every few months. From Lahore it flies to Dubai, Abu Dhabi, Al Ain, Bahrain, Dammam and Riyadh, from Islamabad also to Sharjah and Jeddah, and from Karachi to Jeddah, Riyadh and Abu Dhabi. New routes often open with low fares for the first weeks, so ask us what has just started.",
      ) },
    ],
    faqs: [
      { q: "How much hand baggage does Fly Jinnah allow?", a: "Fly Jinnah's fare table lists 10 kg of hand baggage on every fare. The bag still has to fit the airline's size limit." },
      { q: "Does Fly Jinnah's Basic fare include a checked bag?", a: "No. A checked bag is an extra charge on Basic. Value and Ultimate include one, with a weight that depends on whether the flight is domestic or international." },
      { q: "Is Fly Jinnah part of Air Arabia?", a: "It is a joint venture between the Lakson Group of Pakistan and the Air Arabia Group of the UAE, so the fare names and rules are close to Air Arabia's." },
    ],
  },

  /* ---------------- UAE and Qatar ---------------- */
  emirates: {
    title: "Emirates Tickets from Pakistan: Dubai, UK, USA & Canada",
    description: "Emirates tickets from Karachi, Lahore, Islamabad, Peshawar and Sialkot to Dubai, London, New York and Toronto. See baggage by fare type.",
    from: "Karachi, Lahore, Islamabad, Peshawar, Sialkot",
    intro: [
      "Emirates has several flights a day between Pakistan and Dubai, and one ticket takes you on to more than a hundred cities. For the UK, Europe, North America and Africa that matters: on a single ticket, a missed connection is the airline's problem and not yours.",
    ],
    baggage: [
      ["Economy Special", "20 kg"],
      ["Economy Saver", "25 kg"],
      ["Economy Flex", "30 kg"],
      ["Economy Flex Plus", "35 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Special, Saver, Flex or Flex Plus", text: text(
        "The aircraft and the seat are the same; the baggage, the change fee and the refund differ. From Special to Flex Plus the allowance goes from 20 to 35 kg. A family of four on Saver fares has 100 kg in total, which is often enough without paying for the next fare.",
        "Flights to the Americas and to or from Africa count pieces instead of kilos, usually bags of 23 kg each. Ask us for the exact line before you pack for Toronto or New York.",
      ) },
      { title: "Changing planes in Dubai", text: text(
        "Emirates uses Terminal 3 for all its flights, so most connections need no change of building. A layover of two to four hours is comfortable. You need a UAE visa only if you leave the airport, for example for a stopover in the city.",
      ) },
    ],
    faqs: [
      { q: "How many kilos can I take on Emirates from Pakistan?", a: "In economy, Emirates lists 20 kg on Special, 25 kg on Saver, 30 kg on Flex and 35 kg on Flex Plus fares, plus 7 kg in the cabin. Flights to the Americas and Africa use pieces instead of weight." },
      { q: "Do I need a UAE visa to change planes in Dubai?", a: "Not if you stay inside the airport and both flights are on one ticket. To leave the airport, Pakistani passport holders need a UAE visa." },
      { q: "Which Pakistani cities does Emirates fly from?", a: "Karachi, Lahore, Islamabad, Peshawar and Sialkot. Karachi has the most flights a day." },
    ],
  },
  flydubai: {
    title: "flydubai Tickets from Pakistan: Lite, Value & Flex Fares",
    description: "flydubai tickets to Dubai from Lahore, Karachi, Islamabad, Multan, Peshawar and Quetta. Compare Lite, Value and Flex fares with baggage.",
    from: "Karachi, Lahore, Islamabad, Multan, Peshawar, Quetta, Sialkot, Faisalabad",
    intro: [
      "flydubai reaches Pakistani cities that the big Gulf airlines skip, such as Multan and Quetta. That makes it useful for families outside Lahore, Karachi and Islamabad who do not want a long road journey before the flight.",
    ],
    baggage: [
      ["Lite", "Hand baggage only"],
      ["Value", "20 kg"],
      ["Flex", "30 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Which flydubai fare fits your trip?", text: text(
        "Lite is for a short visit without a suitcase. Value with 20 kg suits a holiday. Flex with 30 kg is worth a look if you may change the date, because its change rules are softer. A Lite ticket with a bag added at the airport is usually the most expensive way to travel.",
      ) },
      { title: "One ticket with Emirates", text: text(
        "flydubai and Emirates sell joint journeys. You can start in Multan or Quetta with flydubai, change in Dubai and continue to London, Manchester or Toronto with Emirates, with your bags checked through. Most flydubai flights use Terminal 2 and Emirates Terminal 3, so leave at least three hours and ask us how the transfer works on your date.",
      ) },
    ],
    faqs: [
      { q: "Does flydubai Lite include checked baggage?", a: "No. Lite includes hand baggage only. Value includes 20 kg and Flex 30 kg of checked baggage, according to flydubai's own fare page." },
      { q: "Which terminal does flydubai use in Dubai?", a: "Mostly Terminal 2, and Terminal 3 for some flights that connect with Emirates. Your ticket shows the terminal, and the two are far apart by road." },
      { q: "Does flydubai fly from Multan and Quetta?", a: "Yes, it flies to Dubai from both. The flights are not daily in every season." },
    ],
  },
  etihad: {
    title: "Etihad Tickets from Pakistan: Abu Dhabi, UK & USA",
    description: "Etihad Airways tickets from Lahore, Karachi, Islamabad and Peshawar to Abu Dhabi, London, Manchester, New York and Toronto. Get today's fare.",
    from: "Karachi, Lahore, Islamabad, Peshawar",
    intro: [
      "Etihad flies from Pakistan to Zayed International Airport in Abu Dhabi, a new terminal where connections are quick. From there it continues to London, Manchester, Paris, New York, Chicago and Toronto.",
    ],
    baggage: [
      ["Economy Basic", "No checked bag"],
      ["Other economy fares", "Checked weight depends on the fare and route"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Why travellers to the USA choose Etihad", text: text(
        "Abu Dhabi has a United States immigration office inside the airport. You pass the US checks there, before the flight, and land in America like a passenger from a domestic flight. After a long journey this saves the queue at New York or Chicago. Allow at least three hours between the flights for it.",
      ) },
      { title: "Avoid a surprise with the Basic fare", text: text(
        "Etihad's lowest economy fare has no checked bag. That is fine for a short trip to Abu Dhabi and wrong for a family visit to Manchester. When you compare our quotes, look at the baggage line first and the price second.",
      ) },
    ],
    faqs: [
      { q: "Does Etihad's Basic fare include a suitcase?", a: "No. Etihad says its Basic economy fare has no checked baggage allowance. Higher fares include it, and the weight depends on the route." },
      { q: "Can I clear US immigration in Abu Dhabi?", a: "Yes. Passengers on Etihad flights to the USA pass US immigration and customs at Abu Dhabi airport before boarding. You still need a valid US visa." },
      { q: "Which Pakistani cities does Etihad serve?", a: "Karachi, Lahore, Islamabad and Peshawar, all to Abu Dhabi." },
    ],
  },
  "qatar-airways": {
    title: "Qatar Airways Tickets from Pakistan: Fares & Baggage",
    description: "Qatar Airways tickets from Lahore, Karachi, Islamabad, Multan, Peshawar and Sialkot to the UK, USA, Canada and Australia, with baggage by fare.",
    from: "Karachi, Lahore, Islamabad, Multan, Peshawar, Sialkot",
    intro: [
      "Qatar Airways serves six Pakistani cities, so you can often start close to home and change planes once, in Doha. It reaches many places that other airlines leave out, such as Birmingham, Edinburgh and several cities in Australia, the USA and Canada.",
    ],
    baggage: [
      ["Economy Lite", "20 kg"],
      ["Economy Classic", "25 kg"],
      ["Economy Convenience", "30 kg"],
      ["Economy Comfort", "35 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Baggage by fare, and when pieces count", text: text(
        "On most routes from Pakistan the allowance is by weight, from 20 kg on Lite to 35 kg on Comfort. Flights to the Americas and Africa count pieces. Qatar Airways also runs baggage offers from time to time, for example extra kilos to the UK. They end on a fixed date, so ask us whether one covers yours.",
      ) },
      { title: "The connection in Doha", text: text(
        "All flights use Hamad International Airport, and transfers stay inside one terminal. Night departures from Pakistan usually meet the morning flights to Europe. With children or parents, we look for a layover of two to four hours, and we ask for wheelchair help with the booking.",
      ) },
    ],
    faqs: [
      { q: "What is Qatar Airways' economy baggage allowance?", a: "Qatar Airways lists 20 kg on Lite, 25 kg on Classic, 30 kg on Convenience and 35 kg on Comfort for most routes, plus 7 kg in the cabin. Flights to the Americas and Africa use the piece system." },
      { q: "Does Qatar Airways fly from Multan and Sialkot?", a: "Yes, both cities have flights to Doha, as do Peshawar, Karachi, Lahore and Islamabad." },
      { q: "Is it safe to book a short layover in Doha?", a: "The airline only sells connections it considers possible, and on one ticket it moves you to the next flight if you miss yours. We still prefer at least 90 minutes." },
    ],
  },
  "air-arabia": {
    title: "Air Arabia Tickets from Pakistan to Sharjah",
    description: "Air Arabia tickets from Lahore, Karachi, Multan, Peshawar and Quetta to Sharjah, and on to Istanbul, Baku and Cairo. Fares with baggage.",
    from: "Karachi, Lahore, Multan, Peshawar, Quetta, Sialkot, Faisalabad, Islamabad",
    intro: [
      "Air Arabia is the low-cost airline of Sharjah, half an hour from Dubai. From Pakistan it carries workers and families to the northern Emirates, and it connects through Sharjah to Istanbul, Baku, Tbilisi, Cairo and Jeddah.",
    ],
    baggage: [
      ["Basic", "No checked bag"],
      ["Value", "20 to 30 kg, by route"],
      ["Ultimate", "30 to 40 kg, by route"],
      ["Hand baggage", "10 kg"],
    ],
    sections: [
      { title: "Sharjah, Abu Dhabi or Ras Al Khaimah", text: text(
        "Most Air Arabia flights from Pakistan land in Sharjah. There is also a flight from Multan to Abu Dhabi, and flights from Islamabad and Peshawar to Ras Al Khaimah. If your work or family is in Ajman, Umm Al Quwain or the far north, these airports save an hour or more on the road compared with Dubai.",
      ) },
      { title: "How to keep an Air Arabia ticket cheap", text: text(
        "Choose the bag with the ticket, not at the counter. Weigh it at home: two bags together must stay within the total you bought. Take food or order the meal in advance. And be early, because the check-in counter closes one hour before departure.",
      ) },
    ],
    faqs: [
      { q: "How much hand baggage does Air Arabia allow?", a: "Up to 10 kg on all fares. Checked bags are included with Value and Ultimate, or can be added to Basic for a fee." },
      { q: "Is Sharjah airport far from Dubai?", a: "Deira is about 30 minutes by taxi when the road is clear. In the morning and evening rush the same trip can take more than an hour." },
      { q: "Does Air Arabia fly from Islamabad?", a: "It flies from Islamabad to Ras Al Khaimah. For Sharjah from Islamabad, look at Fly Jinnah and Airblue." },
    ],
  },

  /* ---------------- Saudi Arabia ---------------- */
  saudia: {
    title: "Saudia Tickets from Pakistan: Jeddah, Riyadh & Umrah",
    description: "Saudia tickets from Lahore, Karachi, Islamabad, Multan and Peshawar to Jeddah and Riyadh. Baggage by fare, Umrah flights and today's price.",
    from: "Karachi, Lahore, Islamabad, Multan, Peshawar",
    intro: [
      "Saudia is the national airline of Saudi Arabia and a natural choice for Umrah: it flies non-stop from five Pakistani cities to Jeddah and from most of them to Riyadh, and it has the domestic flights to Madinah, Dammam, Abha and Tabuk if you need one more leg.",
    ],
    baggage: [
      ["Guest Saver", "No checked bag"],
      ["Guest Basic", "One bag of 23 kg"],
      ["Guest Flex", "One bag of 23 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Saudia for Umrah: ihram, miqat and bags", text: text(
        "On the way to Jeddah the crew announces the miqat before the plane passes it. Put your ihram in the cabin bag, or wear it from home. The allowance is counted in bags of 23 kg, so two light suitcases can cost more than one full one. Rules for Zamzam change, and we check them for your return date.",
      ) },
      { title: "Into Jeddah, home from Madinah", text: text(
        "A ticket into Jeddah and home from Madinah saves the road back to Jeddah airport at the end of Umrah. With Saudia it can mean a short domestic flight from Madinah first. PIA flies from Madinah to several Pakistani cities without a stop, so we price both ways next to a normal return.",
      ) },
    ],
    faqs: [
      { q: "How many kilos does Saudia allow from Pakistan?", a: "Saudia's baggage page lists one checked bag of 23 kg on Guest Basic and Flex fares and none on Saver, with 7 kg of hand baggage. Some offers add a second bag, so check the line on your ticket." },
      { q: "Can I wear ihram on a Saudia flight?", a: "Yes, many passengers do. You can also change on board before the miqat, which the crew announces, but the toilets are small and busy." },
      { q: "Which Pakistani cities does Saudia fly from?", a: "Karachi, Lahore, Islamabad, Multan and Peshawar." },
    ],
  },
  flynas: {
    title: "flynas Tickets from Pakistan: Jeddah, Riyadh & Madinah",
    description: "flynas tickets from Karachi, Islamabad, Sialkot and Faisalabad to Jeddah, Riyadh, Madinah and Dammam. Fares with and without baggage.",
    from: "Karachi, Islamabad, Sialkot, Faisalabad",
    intro: [
      "flynas is a Saudi low-cost airline that has grown fast in Pakistan. It flies from Karachi to Jeddah, Madinah, Riyadh and Dammam and from Islamabad to Riyadh, and at the end of November 2026 it started Jeddah flights to Sialkot and Faisalabad.",
    ],
    baggage: [
      ["Light", "No checked bag"],
      ["Value, Plus and Premium", "Checked weight depends on the route"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Umrah from Sialkot and Faisalabad", text: text(
        "The new Jeddah flights save pilgrims from Sialkot, Gujrat, Narowal, Faisalabad, Jhang and Toba Tek Singh the road to Lahore. They go on two or three days a week, so the hotel nights in Makkah and Madinah have to fit the flight days. We plan both together.",
      ) },
      { title: "Light fare or a fare with a bag", text: text(
        "Workers and pilgrims rarely travel without a suitcase, so the Light price is only the starting point. Compare the total of flynas Value or Plus with a Saudia or PIA ticket that already includes the bag. Paying for extra weight online costs much less than at the counter.",
      ) },
    ],
    faqs: [
      { q: "Does flynas fly from Karachi to Madinah?", a: "Yes, flynas flies from Karachi to Madinah as well as to Jeddah, Riyadh and Dammam. The number of flights changes by season." },
      { q: "Is baggage included in a flynas ticket?", a: "Not on the Light fare. Value, Plus and Premium fares include checked baggage, and the weight depends on the route." },
      { q: "Which city should I choose for Umrah with flynas?", a: "Jeddah is closest to Makkah. Karachi to Madinah is better if you want to begin with a few days near the Prophet's Mosque." },
    ],
  },
  flyadeal: {
    title: "flyadeal Tickets: Cheap Pakistan to Saudi Arabia Flights",
    description: "flyadeal tickets from Lahore, Karachi, Islamabad, Peshawar and Sialkot to Riyadh, Jeddah and Madinah. Compare fly, fly+ and flyMax fares.",
    from: "Karachi, Lahore, Islamabad, Peshawar, Sialkot",
    intro: [
      "flyadeal is the low-cost sister of Saudia. It came to Pakistan in 2025 and now flies to Riyadh from Lahore, Islamabad, Peshawar, Sialkot and Karachi, and from Karachi to Jeddah, Madinah and Dammam too. All seats are economy class.",
    ],
    baggage: [
      ["fly", "No checked bag"],
      ["fly+", "One checked bag of 20 to 25 kg"],
      ["flyMax", "One checked bag of up to 32 kg"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Who should fly with flyadeal", text: text(
        "It is made for people who know exactly what they need: workers going back to Riyadh with one suitcase, or a visitor with a cabin bag. The basic fare is low, and everything else has a price. If your date might change, ask for the change fee before you buy.",
      ) },
      { title: "Days and connections", text: text(
        "Most flyadeal routes from Pakistan go on two or three days a week, not daily. In Riyadh you can continue to Jeddah, Dammam, Abha or Tabuk on the same airline. If you miss a flight on a separate ticket, you pay again, so keep long gaps or put everything on one booking.",
      ) },
    ],
    faqs: [
      { q: "Which Pakistani cities does flyadeal fly to?", a: "Karachi, Lahore, Islamabad, Peshawar and Sialkot. From Karachi you can reach Riyadh, Jeddah, Madinah and Dammam; from the other cities, Riyadh." },
      { q: "Does a flyadeal ticket include baggage?", a: "The basic fly fare does not. fly+ and flyMax include one checked bag. Check the weight on your booking, because the airline has changed it before." },
      { q: "Is flyadeal the same as Saudia?", a: "Both belong to the Saudia Group, but they are separate airlines with their own tickets, counters and baggage rules." },
    ],
  },
  "riyadh-air": {
    title: "Riyadh Air Tickets: Lahore & Islamabad to Riyadh",
    description: "Riyadh Air tickets from Islamabad and Lahore to Riyadh on Boeing 787 aircraft. New since August 2026: ask for flight days, baggage and fares.",
    from: "Islamabad, Lahore",
    intro: [
      "Riyadh Air is Saudi Arabia's new full-service airline. It landed in Islamabad for the first time in August 2026 and in Lahore a few days later, and it uses the Boeing 787, a wide aircraft that is unusual on flights of four hours.",
    ],
    baggage: [
      ["Economy Lite, Smart and Flex", "Checked weight depends on the fare"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "What is different on Riyadh Air", text: text(
        "Two aisles, more room for cabin bags and a screen at every seat make the flight easier for parents and children than a narrow low-cost plane. New routes sometimes open with offers, so ask us what is on sale. The Lahore flights began with three a week and Islamabad with more; ask us for the days in your month.",
      ) },
      { title: "Riyadh as a stop on the way", text: text(
        "King Khalid International is the home of Riyadh Air, and its network is growing. For now we would book it for Riyadh itself, for family visits, work and Riyadh Season, and compare Emirates, Qatar Airways or Turkish Airlines for Europe.",
      ) },
    ],
    faqs: [
      { q: "Does Riyadh Air fly from Lahore?", a: "Yes, since August 2026, non-stop to Riyadh. It started with three flights a week." },
      { q: "Do I need a Saudi visa for Riyadh Air flights?", a: "Yes. Pakistani passport holders need a visit, Umrah, work or residence visa for Saudi Arabia with every airline." },
      { q: "How long is the flight from Islamabad to Riyadh?", a: "About four hours non-stop." },
    ],
  },

  /* ---------------- Europe and Asia ---------------- */
  "turkish-airlines": {
    title: "Turkish Airlines Tickets from Pakistan to Istanbul",
    description: "Turkish Airlines tickets from Lahore, Karachi and Islamabad to Istanbul, Europe, the UK, USA and Canada. Baggage, stopovers and today's fare.",
    from: "Lahore, Islamabad, Karachi",
    intro: [
      "Turkish Airlines flies non-stop to Istanbul from Lahore, Islamabad and Karachi. Few airlines reach as many European cities, so it is a good first look for Germany, Italy, Spain, France and the Nordic countries.",
    ],
    baggage: [
      ["Economy", "Checked weight depends on the fare and route"],
      ["Cabin bag", "8 kg, plus a small personal item up to 4 kg"],
    ],
    sections: [
      { title: "Europe with one change", text: text(
        "The flight to Istanbul takes about six hours, and the next one to most of Europe two to four. That is a shorter way than through the Gulf, because you never fly in the wrong direction. For the Schengen area, check that your visa covers the first country you enter.",
      ) },
      { title: "Stop in Istanbul for a day or two", text: text(
        "A stopover is easy to add to the ticket, but Pakistani passport holders need a Turkish visa to leave the airport. If you hold a valid Schengen, UK, US or Irish visa, ask us whether the e-visa is open to you. Without it, stay in the terminal: it is large, open all night and has a hotel inside.",
      ) },
    ],
    faqs: [
      { q: "From which Pakistani cities does Turkish Airlines fly?", a: "Lahore, Islamabad and Karachi, all non-stop to Istanbul Airport." },
      { q: "Do I need a Turkish visa for a connection in Istanbul?", a: "Not if you stay in the international transit area with both flights on one ticket. You need a visa to go into the city." },
      { q: "What cabin bag can I take on Turkish Airlines?", a: "One bag of up to 8 kg and 55 x 40 x 23 cm, and a small personal item of up to 4 kg." },
    ],
  },
  "british-airways": {
    title: "British Airways Tickets: Islamabad to London Direct",
    description: "British Airways tickets from Islamabad to London without a stop, and on to the USA, Canada and Europe. Ask for flight days, baggage and fares.",
    from: "Islamabad",
    intro: [
      "British Airways flies non-stop between Islamabad and London on some days of the week. The flight suits travellers from Rawalpindi, Mirpur and Jhelum who want no change of planes, and business travellers with an onward flight to Europe or America.",
    ],
    baggage: [
      ["Economy Basic", "Hand baggage only"],
      ["Standard economy", "One bag of 23 kg"],
      ["Cabin", "One bag and one small personal item"],
    ],
    sections: [
      { title: "Check which London airport you land at", text: text(
        "British Airways has been using London Gatwick for the Islamabad flights, while PIA lands at Heathrow. Gatwick is south of the city, with a direct train to Victoria and London Bridge. For Birmingham, Manchester or Bradford, think about the road from there, or compare the direct flights to those cities.",
      ) },
      { title: "Connecting to America or Europe", text: text(
        "If your next flight leaves from Heathrow, you have to cross London between the two airports, and that needs a UK visa and at least four to five hours. We only offer such a connection when there is no better one.",
      ) },
    ],
    faqs: [
      { q: "Does British Airways fly direct from Pakistan?", a: "Yes, from Islamabad to London. There is no British Airways flight from Lahore or Karachi at present; use PIA, a Gulf airline or Turkish Airlines from there." },
      { q: "Does a British Airways ticket include a suitcase?", a: "The lowest economy fare is hand baggage only. Standard economy tickets include one bag of 23 kg." },
      { q: "Can I use my British passport and NICOP on this flight?", a: "Yes. British citizens of Pakistani origin enter Pakistan with a NICOP or a visa, and return to the UK with a valid British passport." },
    ],
  },
  "azerbaijan-airlines": {
    title: "Azerbaijan Airlines Tickets: Lahore & Islamabad to Baku",
    description: "Azerbaijan Airlines (AZAL) tickets from Lahore and Islamabad to Baku without a stop. Ask for flight days, baggage, e-visa and today's fare.",
    from: "Lahore, Islamabad",
    intro: [
      "Azerbaijan Airlines, or AZAL, flies non-stop to Baku from Lahore and Islamabad. The flight is about four hours, which makes Baku one of the closest foreign city breaks from Punjab.",
    ],
    baggage: [
      ["Checked bag", "23 to 32 kg, by fare"],
      ["Hand baggage", "Up to 10 kg"],
    ],
    sections: [
      { title: "Plan the trip around the flight days", text: text(
        "AZAL does not fly from Lahore every day, and PIA and Airblue fill some of the gaps. Going out with one airline and coming back with another is often the only way to get exactly four or five nights. We build the hotel nights in Baku, Gabala and Shahdag around the flights that exist.",
      ) },
      { title: "The e-visa first, then the ticket", text: text(
        "Pakistani passport holders apply online for the Azerbaijan e-visa, which normally takes about three working days. The passport must be valid for at least three months longer than the visa. We can apply for you and issue the ticket when the visa arrives.",
      ) },
    ],
    faqs: [
      { q: "How long is the flight from Lahore to Baku?", a: "Just under four hours non-stop. With a change in Dubai, Sharjah or Istanbul it takes most of a day." },
      { q: "Do Pakistanis need a visa for Baku?", a: "Yes, an e-visa that you apply for online before the trip. Our Azerbaijan visa page lists the documents." },
      { q: "How much baggage does Azerbaijan Airlines allow?", a: "Its Lahore to Baku page lists hand baggage of up to 10 kg and a checked bag of 23 to 32 kg. The exact weight depends on the fare." },
    ],
  },
  "thai-airways": {
    title: "Thai Airways Tickets from Pakistan to Bangkok",
    description: "Thai Airways tickets from Lahore, Karachi and Islamabad to Bangkok, Phuket, Krabi, Tokyo and Sydney. Baggage, connections and today's fare.",
    from: "Lahore, Karachi, Islamabad",
    intro: [
      "Thai Airways flies non-stop from Lahore, Karachi and Islamabad to Bangkok Suvarnabhumi. It is the simplest way to Thailand, and a good one to Japan, Korea, Hong Kong and Australia with a single change.",
    ],
    baggage: [
      ["Economy", "One bag of 23 kg on most offers from Pakistan"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Phuket, Krabi and Koh Samui on one ticket", text: text(
        "Book the island flight together with the flight from Pakistan. Your bags go through, and a delay on the first leg does not cost you the second. You pass Thai immigration in Bangkok, so leave at least two hours between the flights.",
      ) },
      { title: "Food, prayer and small details", text: text(
        "Order the Muslim meal when you book, or at least a day before the flight. Suvarnabhumi has prayer rooms on several floors. For the visa you will show a return ticket, a hotel booking and money for the stay, so keep copies on your phone.",
      ) },
    ],
    faqs: [
      { q: "Does Thai Airways fly direct from Pakistan?", a: "Yes, from Lahore, Karachi and Islamabad to Bangkok. The flight takes about five hours from Lahore." },
      { q: "How much baggage is included?", a: "Thai Airways' offers from Pakistan list one checked bag of 23 kg in economy. Other fares can include more." },
      { q: "Can I get halal food on Thai Airways?", a: "Yes, ask for the Muslim meal with the booking. It is free, but it must be ordered in advance." },
    ],
  },
  "malindo-air": {
    title: "Batik Air Tickets: Lahore & Karachi to Kuala Lumpur",
    description: "Batik Air Malaysia (Malindo) tickets from Lahore and Karachi to Kuala Lumpur, Bali, Singapore and Bangkok. Fares with baggage explained.",
    from: "Lahore, Karachi",
    intro: [
      "Batik Air Malaysia is the new name of Malindo Air. It flies non-stop from Lahore and Karachi to Kuala Lumpur, and it is the direct way to Malaysia, with onward flights to Bali and Singapore.",
    ],
    baggage: [
      ["Super Saver", "No checked bag"],
      ["Value and Flexi", "Checked weight depends on the route"],
      ["Hand baggage", "7 kg"],
    ],
    sections: [
      { title: "Read the fare name before the price", text: text(
        "Super Saver has no checked bag, and a meal is not always part of it. For a family holiday of a week, Value or Flexi is nearly always the better total. Bags can be added after booking, but not at the last minute and not at the first price.",
      ) },
      { title: "Beyond Kuala Lumpur", text: text(
        "The airline continues to Penang, Langkawi, Bali, Jakarta, Singapore and Bangkok. A stop of two or three days in Kuala Lumpur on the way to Bali breaks the journey nicely, but it needs a Malaysian eVISA. For a simple change of planes on one ticket you stay in the airport.",
      ) },
    ],
    faqs: [
      { q: "Is Malindo Air the same as Batik Air?", a: "Yes. Malindo Air was renamed Batik Air Malaysia in 2022. The flight code is still OD." },
      { q: "Does Batik Air fly direct from Lahore to Kuala Lumpur?", a: "Yes, in about five hours and 45 minutes, usually overnight. Karachi has direct flights too, on fewer days." },
      { q: "Does the cheapest Batik Air ticket include a bag?", a: "No, the Super Saver fare has no checked baggage. Short offers sometimes add a small bag, and your ticket shows it." },
    ],
  },
};
