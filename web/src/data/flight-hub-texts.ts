/**
 * The hand-written text of the "flights from / to <city>" pages, by address (/flights/from-lahore). A city hub is
 * indexed once it lists three routes (hubIndexable in route-helpers.ts); give each indexed one a text here, about 250
 * words that are only true for that airport. A hub without an entry shows its routes only.
 *
 * Airlines and destinations checked in December 2026. Sections are in the plain format (plain-text.ts). No fares here.
 */
export type FlightHubText = {
  /** Google title and description (60 and 120 to 160 characters). */
  title: string;
  description: string;
  h1: string;
  intro: string[];
  sections: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
};

const text = (...parts: string[]) => parts.join("\n\n");

export const flightHubTexts: Record<string, FlightHubText> = {
  "from-lahore": {
    title: "Flights from Lahore: Direct Routes to Dubai, Jeddah & UK",
    description: "Cheap flights from Lahore to Dubai, Jeddah, Riyadh, London, Istanbul, Bangkok, Baku and Karachi. See which are direct and get today's fare.",
    h1: "Flights from Lahore: direct routes and cheap tickets",
    intro: [
      "Allama Iqbal International Airport (LHE) has direct flights to the Gulf, Saudi Arabia, Britain, Turkey and South East Asia. Our office is in DHA Phase 1, so you can also come in, compare the options on screen and leave with the ticket.",
    ],
    sections: [
      { title: "Direct flights from Lahore", text: text(
        "- Gulf: Dubai, Sharjah, Abu Dhabi, Doha, Muscat and Bahrain\n- Saudi Arabia: Jeddah, Riyadh and Dammam\n- Europe: London and Manchester with PIA, Istanbul with Turkish Airlines\n- Asia: Kuala Lumpur, Bangkok, Colombo, Baku and Tashkent\n- Pakistan: Karachi, Quetta, Skardu and Peshawar",
        "For the USA, Canada, Australia and most of Europe you change planes once, usually in Dubai, Doha, Abu Dhabi or Istanbul.",
      ) },
      { title: "Fog in Lahore: December and January flights", text: text(
        "Lahore gets more winter fog than Karachi or Islamabad. From mid-December to late January it can stop flights for hours, mostly between midnight and 10 am. In those weeks choose a departure in the afternoon, leave a longer connection, and keep your phone on: the airline may move the flight to Islamabad or Sialkot.",
      ) },
      { title: "At Lahore airport", text: text(
        "Domestic and international flights use the same building with separate entrances. Reach it 90 minutes before a domestic flight and three hours before an international one. Late evening is the busiest time, when the flights to the Gulf and Jeddah leave close together.",
      ) },
    ],
    faqs: [
      { q: "Is there a direct flight from Lahore to London?", a: "Yes. PIA flies non-stop from Lahore to London Heathrow on some days of the week, in about eight and a half hours. On other days you change planes once, in the Gulf or Istanbul." },
      { q: "Which airlines fly from Lahore to Dubai?", a: "Emirates, flydubai, PIA, Airblue, Fly Jinnah and AirSial fly the route non-stop. Air Arabia flies to Sharjah, half an hour from Dubai." },
      { q: "Can I buy a flight ticket at your Lahore office?", a: "Yes. Visit us at {address}. Office hours: {hours} You can pay there or by bank transfer, and the e-ticket comes on WhatsApp and email." },
    ],
  },
  "from-karachi": {
    title: "Flights from Karachi: Dubai, Jeddah, Lahore & Islamabad",
    description: "Cheap flights from Karachi to Dubai, Jeddah, Riyadh, Kuala Lumpur, Lahore, Islamabad and Quetta. Compare airlines and get today's fare.",
    h1: "Flights from Karachi: domestic, Gulf and Umrah tickets",
    intro: [
      "Jinnah International Airport (KHI) is the closest of Pakistan's big airports to the Gulf, so its flights are shorter and often cheaper: about two hours to Dubai and four to Jeddah. It is also the hub for domestic flights, with ten Pakistani cities on the list.",
    ],
    sections: [
      { title: "Where you can fly direct from Karachi", text: text(
        "- Gulf: Dubai, Sharjah, Abu Dhabi, Doha, Muscat, Bahrain and Kuwait\n- Saudi Arabia: Jeddah, Madinah, Riyadh and Dammam\n- Asia: Kuala Lumpur, Bangkok, Colombo and Dhaka\n- Further away: Istanbul, Addis Ababa and Toronto\n- Pakistan: Lahore, Islamabad, Peshawar, Quetta, Multan, Faisalabad, Sialkot, Sukkur and Skardu",
      ) },
      { title: "Karachi to London and Europe", text: text(
        "There is no non-stop flight from Karachi to London at the moment. Most travellers change once in Dubai, Doha, Abu Dhabi or Istanbul. Another way is a domestic flight to Islamabad or Lahore and PIA's direct flight from there. We compare both, with the bag rules, because a domestic ticket often allows less weight than the long flight.",
      ) },
      { title: "Umrah flights from Karachi", text: text(
        "Karachi has more choice for pilgrims than any other Pakistani city: PIA, Saudia, Fly Jinnah, AirSial, flynas and flyadeal fly to Jeddah, and some of them to Madinah. Flying into one and home from the other saves a long road journey. If you need the visa and hotels as well, see our Umrah packages.",
      ) },
    ],
    faqs: [
      { q: "Is there a direct flight from Karachi to London?", a: "Not at present (December 2026). You change once, for example in Dubai, Doha or Istanbul, or you fly to Islamabad or Lahore first and take PIA's non-stop flight." },
      { q: "How long is the flight from Karachi to Lahore and Islamabad?", a: "About 1 hour 45 minutes to Lahore and about two hours to Islamabad. PIA, Airblue, AirSial and Fly Jinnah fly both routes." },
      { q: "How do I book from Karachi if your office is in Lahore?", a: "By phone, WhatsApp or the form on this website. You pay by bank transfer and receive the e-ticket on WhatsApp and email, so you do not need to visit us." },
    ],
  },
  "from-islamabad": {
    title: "Flights from Islamabad: UK, Dubai, Jeddah & Skardu",
    description: "Cheap flights from Islamabad to London, Manchester, Birmingham, Dubai, Jeddah, Riyadh, Skardu and Gilgit. Direct airlines and today's fare.",
    h1: "Flights from Islamabad: UK, Gulf and northern areas",
    intro: [
      "Islamabad International Airport (ISB) is Pakistan's gateway to Britain and to the mountains. It has direct flights to three English cities, and the short flights to Skardu and Gilgit start here.",
    ],
    sections: [
      { title: "Direct flights from Islamabad", text: text(
        "- United Kingdom: London, Manchester and Birmingham\n- Europe and Canada: Istanbul, Paris and Toronto\n- Gulf: Dubai, Abu Dhabi, Sharjah, Al Ain, Doha, Muscat, Bahrain and Kuwait\n- Saudi Arabia: Jeddah, Madinah, Riyadh and Dammam\n- Asia: Kuala Lumpur, Bangkok, Beijing, Baku and Tashkent\n- Pakistan: Karachi, Quetta, Skardu, Gilgit and Chitral",
      ) },
      { title: "Getting to the airport from Rawalpindi, Mirpur and Peshawar", text: text(
        "The airport is near Fateh Jang, about 30 km from the centres of Islamabad and Rawalpindi. A metro bus runs from the city; by car, allow an hour. From Peshawar and Abbottabad it is about an hour and a half by motorway, and from Mirpur about two and a half hours. In winter fog, leave earlier or choose an afternoon flight.",
      ) },
      { title: "Flying on to Skardu or Gilgit", text: text(
        "Mountain flights leave in the morning and only in clear weather. If you arrive from abroad or from Karachi, sleep one night in Islamabad instead of planning the same day. Ask us to plan the road journey as a backup, in case the flight is cancelled.",
      ) },
    ],
    faqs: [
      { q: "Which airlines fly direct from Islamabad to the UK?", a: "PIA to London Heathrow, Manchester and Birmingham, and British Airways to London. Emirates, Qatar Airways, Etihad and Turkish Airlines go with one stop." },
      { q: "Can I fly from Islamabad to Skardu every day?", a: "In summer PIA usually has at least one flight a day, but the weather decides. In winter there are fewer flights and more cancellations, so keep a spare day." },
      { q: "Is Islamabad or Lahore cheaper for flights to the UK?", a: "It changes with the week. Islamabad has more direct seats, Lahore sometimes has the lower fare. If you live between the two, for example in Gujrat or Jhelum, we quote both." },
    ],
  },
  "from-multan": {
    title: "Flights from Multan: Direct to Dubai, Jeddah & Sharjah",
    description: "Direct flights from Multan to Dubai, Sharjah, Jeddah, Madinah and Riyadh. No need to travel to Lahore: compare airlines and get today's fare.",
    h1: "Direct flights from Multan to the Gulf and Saudi Arabia",
    intro: [
      "Multan International Airport (MUX) saves southern Punjab the motorway trip to Lahore. It has direct flights to the Emirates, Saudi Arabia, Qatar and Oman, and one-stop tickets to Europe and Canada.",
    ],
    sections: [
      { title: "Direct flights from Multan", text: text(
        "- Dubai: flydubai, PIA and Airblue\n- Sharjah and Abu Dhabi: Air Arabia, and to Sharjah also Airblue and PIA\n- Jeddah: Saudia, PIA, Airblue and AirSial\n- Madinah, Riyadh, Dammam and Qassim: PIA\n- Doha: Qatar Airways, with connections to Europe and America\n- Muscat: PIA and SalamAir\n- Karachi: PIA and Fly Jinnah",
        "Most of these do not fly every day. Send us two or three possible dates, and we match them to the flight days.",
      ) },
      { title: "Is it cheaper to fly from Lahore?", text: text(
        "Sometimes the ticket is, but the journey is not. Add the car or coach to Lahore, a meal, perhaps a hotel night, and the same on the way back. For a family of four with bags, the direct flight from Multan is often better even at a higher fare. We put both totals side by side.",
      ) },
      { title: "Who uses Multan airport", text: text(
        "It serves Bahawalpur, Dera Ghazi Khan, Muzaffargarh, Rahim Yar Khan, Khanewal, Vehari, Layyah and Rajanpur. Check-in opens for one or two flights at a time, so there is little sense in coming five hours early: three hours before departure is right.",
      ) },
    ],
    faqs: [
      { q: "Can I fly to Dubai directly from Multan?", a: "Yes. flydubai, PIA and Airblue fly non-stop in about two and a half hours, on different days of the week." },
      { q: "Is there an Umrah flight from Multan?", a: "Yes. Saudia, PIA, Airblue and AirSial fly to Jeddah, and PIA also flies to Madinah. We can add the Umrah visa, hotels and transport." },
      { q: "How can I fly from Multan to London?", a: "With one change: through Doha with Qatar Airways, or through Dubai with flydubai and Emirates on a joint ticket. Your bags go through to London." },
    ],
  },
  "to-dubai": {
    title: "Flights to Dubai from Pakistan: Cheap Tickets & Airlines",
    description: "Cheap flights to Dubai from Lahore, Karachi, Islamabad and Multan. Compare Emirates, flydubai, PIA, Airblue and Fly Jinnah with baggage.",
    h1: "Flights to Dubai from Pakistan: compare cities and airlines",
    intro: [
      "Flights from Pakistan to Dubai leave from big and small airports, many times a day. Karachi is the closest, at about two hours; Lahore and Islamabad are about three. With so many seats, the price depends mostly on your dates and on how much you carry.",
    ],
    sections: [
      { title: "Which Pakistani city should you fly from?", text: text(
        "- Karachi: the shortest flight and the most departures a day\n- Lahore: the widest choice of airlines, from Emirates to Fly Jinnah\n- Islamabad: good for Rawalpindi, Mirpur and Khyber Pakhtunkhwa\n- Multan: direct flights for southern Punjab on some days\n- Peshawar, Quetta, Sialkot and Faisalabad also have direct flights to Dubai: ask us for the days",
      ) },
      { title: "How to compare a Dubai fare properly", text: text(
        "Look at four things: the bag, the terminal, the arrival time and the change fee. A seat without a bag that lands at 2 am at Terminal 2 may look cheaper and end up dearer after a taxi and an extra suitcase. We send the options in one list with these four points filled in.",
      ) },
      { title: "Visa, hotel and tour with the ticket", text: text(
        "Pakistani passport holders need a UAE visa before the flight. If you book flight, visa and hotel together, the names and dates match, and one person answers your questions. Our Dubai tour adds airport transfers, a desert safari and a city tour.",
      ) },
    ],
    faqs: [
      { q: "What is the cheapest month to fly to Dubai from Pakistan?", a: "Usually mid-January to March and September to October. The weeks before both Eids, the summer holidays and the last two weeks of December cost the most." },
      { q: "How long is the flight from Pakistan to Dubai?", a: "About two hours from Karachi, two and a half from Multan and three from Lahore and Islamabad." },
      { q: "Can I land in Sharjah instead of Dubai?", a: "Yes. Air Arabia and others fly to Sharjah, about 30 minutes from Deira without traffic. It suits visitors to Sharjah, Ajman and northern Dubai, and the same UAE visa is valid." },
    ],
  },
  "to-jeddah": {
    title: "Flights to Jeddah from Pakistan: Umrah Tickets & Airlines",
    description: "Flights to Jeddah from Lahore, Karachi, Islamabad and Multan for Umrah, work and family visits. Direct airlines, baggage and today's fare.",
    h1: "Flights to Jeddah from Pakistan for Umrah and work",
    intro: [
      "Jeddah is the airport for Makkah. Non-stop flights take about four hours from Karachi, four and a half from Multan and five from Lahore and Islamabad, and the drive from the airport to the Haram is about an hour and a half.",
    ],
    sections: [
      { title: "Direct airlines to Jeddah by city", text: text(
        "- Karachi: Saudia, PIA, Fly Jinnah, AirSial, flynas and flyadeal\n- Lahore: Saudia, PIA and Airblue\n- Islamabad: Saudia, PIA, Airblue, AirSial and Fly Jinnah\n- Multan: Saudia, PIA, Airblue and AirSial\n- Sialkot and Faisalabad: flynas, since the end of November 2026\n- Peshawar: Saudia, PIA and AirSial",
      ) },
      { title: "Jeddah or Madinah first?", text: text(
        "Land in Jeddah if you want to perform Umrah straight away: you put on ihram before or during the flight. Land in Madinah if you prefer to rest first and enter ihram at Dhul Hulayfah on the road to Makkah. Many families fly into one city and home from the other, which saves about 450 km on the road.",
      ) },
      { title: "When Umrah tickets are cheapest", text: text(
        "The quiet weeks are after Hajj and again in October and November. Ramadan is the most expensive month, and its last ten nights sell out first. In 2027 Ramadan begins in early February, so tickets for January to March need to be booked early. Umrah visas also stop some weeks before Hajj: check the last dates on our Umrah visa page.",
      ) },
    ],
    faqs: [
      { q: "Which airline is best for Umrah from Pakistan?", a: "It depends on your city and your bags. Saudia and PIA include checked baggage in most fares, while the low-cost airlines are cheaper with a small bag. For parents and children, a non-stop flight matters more than the airline." },
      { q: "Can I travel to Jeddah on a visit visa and perform Umrah?", a: "Yes, a Saudi tourist or visit visa allows Umrah outside the Hajj season. You book your Umrah slot in the Nusuk app." },
      { q: "How do I get from Jeddah airport to Makkah?", a: "By private car or taxi in about an hour and a half, by bus, or by the Haramain train from the airport station. Our Umrah quotes can include the transfer." },
    ],
  },
  "to-riyadh": {
    title: "Flights to Riyadh from Pakistan: Direct Airlines & Fares",
    description: "Flights to Riyadh from Lahore, Karachi, Islamabad and Multan with Saudia, PIA, Riyadh Air, flyadeal and more. Baggage and today's fare.",
    h1: "Flights to Riyadh from Pakistan: more airlines, more choice",
    intro: [
      "The choice for Riyadh grew quickly in 2026. Riyadh Air came in August, Fly Jinnah added Karachi in September, and flyadeal now serves five Pakistani cities. More seats mean more low fares, if you know which bag rules come with them.",
    ],
    sections: [
      { title: "Who flies to Riyadh from your city", text: text(
        "- Lahore: Saudia, PIA, AirSial, Fly Jinnah, Riyadh Air and flyadeal\n- Karachi: Saudia, PIA, Fly Jinnah, flynas and flyadeal\n- Islamabad: Saudia, PIA, Airblue, AirSial, Fly Jinnah, flynas, flyadeal and Riyadh Air\n- Multan: PIA, on some days\n- Peshawar and Sialkot: flyadeal, and from Peshawar also Saudia and PIA",
      ) },
      { title: "Tickets for workers and their families", text: text(
        "First-time workers need a stamped work visa and the Protector of Emigrants registration before the airline lets them board. If you go back after leave, check that your exit and re-entry permit is valid past the landing date. Families on a visit visa should carry the sponsor's iqama copy and phone number.",
      ) },
      { title: "One-way, return or open date", text: text(
        "Workers often buy one-way and pay more in total. If you know the month of your next leave, a return with a cheap date change can cost less than two single tickets. Tell us your leave pattern, and we work out both.",
      ) },
    ],
    faqs: [
      { q: "How long is the flight from Pakistan to Riyadh?", a: "About three and a half hours from Karachi and four from Lahore and Islamabad, non-stop." },
      { q: "When are Riyadh flights most expensive?", a: "Just before both Eids towards Pakistan and just after them towards Riyadh, because everyone travels in the same direction. The other direction is often cheap in the same week." },
      { q: "Can I go from Riyadh to Makkah for Umrah?", a: "Yes. There are many flights a day to Jeddah and a long road journey of about 870 km. If Umrah is the main reason for the trip, fly to Jeddah directly." },
    ],
  },
  "to-sharjah": {
    title: "Flights to Sharjah from Pakistan: Air Arabia & Others",
    description: "Cheap flights to Sharjah from Lahore, Karachi, Islamabad and Multan with Air Arabia, Fly Jinnah, Airblue and PIA. Compare with Dubai fares.",
    h1: "Cheap flights to Sharjah from Pakistan",
    intro: [
      "Sharjah is the low-cost door to the Emirates. It is the home of Air Arabia, its airport is small and quick, and it is closer than Dubai International to Ajman, Umm Al Quwain and Ras Al Khaimah.",
    ],
    sections: [
      { title: "Airlines to Sharjah by city", text: text(
        "- Lahore and Karachi: Air Arabia\n- Islamabad: Fly Jinnah and Airblue\n- Multan: Air Arabia, Airblue and PIA\n- Peshawar, Quetta, Sialkot and Faisalabad: ask us for the days",
      ) },
      { title: "When Sharjah beats Dubai, and when it does not", text: text(
        "Choose Sharjah for the northern Emirates, for Al Nahda, Al Qusais and Muhaisnah in Dubai, and when the fare difference is bigger than the taxi. Choose Dubai for the Marina, Jebel Ali and Abu Dhabi, or if you arrive at rush hour: the road between the two cities is one of the slowest in the country.",
      ) },
      { title: "Visa and baggage", text: text(
        "The UAE visa is the same for every emirate, so a visa arranged for Dubai is valid when you land in Sharjah. Low-cost tickets are strict about weight. Buy the kilos you need with the ticket, and keep one adult's documents with the children's bags.",
      ) },
    ],
    faqs: [
      { q: "Is it cheaper to fly to Sharjah than to Dubai?", a: "Often, because low-cost airlines use Sharjah. Compare the total with your bag and the taxi, not only the fare." },
      { q: "Can I use a Dubai visa at Sharjah airport?", a: "Yes. A UAE visit visa is valid for all seven emirates and all airports." },
      { q: "How do I go from Sharjah airport to Dubai?", a: "By taxi, or by bus to a Dubai metro station. Without traffic, Deira is about 30 minutes away." },
    ],
  },
};
