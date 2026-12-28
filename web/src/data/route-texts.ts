/**
 * The hand-written text of each flight route page, by address (/flights/<slug>). The facts (airlines, flight time,
 * fare) are in routes.ts. A route WITHOUT an entry here stays live for visitors but is noindex, so Google never sees
 * near-identical pages: write about 300 words that are only true for this route, and the page gets indexed.
 *
 * Airlines and airports checked in December 2026. Sections are in the plain format (plain-text.ts): "- item" is a list
 * item, a blank line starts a new paragraph. Never write a fare here: fares go in routes.ts with the date checked.
 */
export type RouteText = {
  intro: string[];
  sections: { title: string; text: string }[];
  cheapestMonths?: string;
  /** Added after the standard questions of every route. */
  extraFaqs?: { q: string; a: string }[];
};

const text = (...parts: string[]) => parts.join("\n\n");

export const routeTexts: Record<string, RouteText> = {
  /* ---------------- Dubai ---------------- */
  "lahore-to-dubai": {
    cheapestMonths: "Late January to March, and September to October after the summer holidays, are usually cheaper. Fares rise before both Eids and from June to August.",
    intro: [
      "Lahore to Dubai is one of the busiest routes out of Pakistan. Families, traders, workers returning to the UAE and holidaymakers all share it, so there are several non-stop flights a day and plenty of choice on price and time.",
      "The flight takes about three hours from Allama Iqbal International Airport (LHE) to Dubai International (DXB). Emirates, flydubai, PIA, Airblue, Fly Jinnah and AirSial serve it, and the gap between the cheapest and the dearest seat on the same day can be large.",
    ],
    sections: [
      { title: "How to find a cheap Lahore to Dubai ticket", text: text(
        "The day matters more than the airline. Moving a flight from Friday to Tuesday, or by two or three days around a holiday, often saves more than changing the carrier. Fares climb in the weeks before Eid ul Fitr and Eid ul Adha and through the summer school holidays.",
        "Add the bag before you compare. The lowest flydubai, Airblue and Fly Jinnah fares can be hand baggage only, and a 30 kg bag on top can cost more than a full-service ticket. Our quotes show the baggage next to every price.",
      ) },
      { title: "Which Dubai terminal will you land at?", text: text(
        "Emirates uses Terminal 3, flydubai mostly Terminal 2, and most other airlines Terminal 1. Terminals 1 and 3 have a metro station; from Terminal 2 you take a taxi or a bus. Tell whoever is meeting you, because the terminals are far apart by road.",
      ) },
      { title: "Papers the airline checks in Lahore", text: text(
        "Pakistani passport holders need a UAE visa before they fly. The counter checks it before printing your boarding pass, together with a return ticket and a hotel or host address. On an employment visa you also need the Protector of Emigrants stamp.",
        "We arrange the visit visa and the ticket together, and issue the ticket only when the visa is approved, so a refusal does not cost you the fare.",
      ) },
    ],
  },
  "karachi-to-dubai": {
    cheapestMonths: "Mid-January to March and September to early November are usually cheapest. The two Eids, June to August and the last two weeks of December cost the most.",
    intro: [
      "Karachi is the closest big Pakistani city to Dubai. The flight takes about two hours, hardly longer than Karachi to Islamabad, so people use it for business days and long weekends as much as for family holidays.",
      "Emirates has several flights a day from Jinnah International Airport (KHI), and flydubai and Airblue add more. With so many departures you can leave in the morning and sit in a meeting in Deira after lunch.",
    ],
    sections: [
      { title: "Cheap Karachi to Dubai flights: what to look for", text: text(
        "Seats are plentiful, so fares stay reasonable for most of the year. Night and very early departures are often the cheapest. For normal dates, two to four weeks ahead is early enough; for Eid and the December holidays, book six to eight weeks ahead.",
        "Traders who carry samples or stock should ask for the baggage price first. A low fare with two extra bags can cost more than an Emirates ticket that already includes them.",
      ) },
      { title: "Changing planes in Dubai for London, Toronto or Africa", text: text(
        "Many passengers from Karachi use Dubai only as a connection. Book one ticket to your final city instead of two separate ones. Your bags then go straight through, and the airline looks after you if the first flight is late. With two tickets you may have to collect your bags, which needs a UAE visa.",
      ) },
      { title: "Karachi departure and Dubai arrival", text: text(
        "Most Gulf flights leave Karachi late in the evening, when the queues are longest, so reach the airport three hours before. Emirates lands at Terminal 3 and flydubai mostly at Terminal 2. The metro from Terminals 1 and 3 runs to Deira, Burjuman and the Marina but closes at night, so plan a taxi for a late landing.",
        "You need a UAE visa before you fly. If you travel every month, ask us about a multiple-entry visa.",
      ) },
    ],
  },
  "islamabad-to-dubai": {
    cheapestMonths: "Mid-January to March and the weeks just after Eid are usually cheapest. June to August and the days before both Eids are the dearest.",
    intro: [
      "Islamabad to Dubai serves the capital, Rawalpindi and districts where many families have someone working in the Emirates: Attock, Chakwal, Jhelum, Mirpur and Hazara. Flights fill first before Eid and at the start of the UAE school holidays.",
      "Emirates, flydubai, PIA, Airblue and AirSial fly non-stop from Islamabad International Airport (ISB) in about three hours. That is more choice than most people expect, and we check all five for your date.",
    ],
    sections: [
      { title: "Fly from Islamabad or Peshawar?", text: text(
        "If you live in Attock, Swabi, Mardan or Hazara, compare both airports. Islamabad has more airlines and more flights a day. Peshawar also has direct Dubai flights with Emirates and flydubai, and a shorter drive for much of Khyber Pakhtunkhwa. When the road distance is similar, we quote both.",
      ) },
      { title: "Winter fog and the drive to the airport", text: text(
        "The airport is near Fateh Jang, about 30 km from both city centres. Allow an hour in normal traffic. From December to February fog can close the motorway and delay morning departures, so an afternoon flight is safer in those weeks. If someone meets you in Dubai, share the flight number rather than the time.",
      ) },
      { title: "Baggage and visa for UAE workers and visitors", text: text(
        "Workers going back with 40 kg often do better on a full-service fare than on a low-cost seat with bags added. Tell us the weight, and we compare the totals.",
        "Every Pakistani passport holder needs a valid UAE visa before departure. Residents carry their Emirates ID, new workers need the Protector of Emigrants stamp, and visitors need a return ticket. We can apply for the 30 or 60-day visit visa with your booking.",
      ) },
    ],
  },
  "multan-to-dubai": {
    cheapestMonths: "Mid-January to March and September to October are usually cheapest. Book six to eight weeks ahead for Eid, because Multan has fewer seats than Lahore.",
    intro: [
      "Flying from Multan to Dubai saves southern Punjab the long road to Lahore or Karachi. Travellers from Bahawalpur, Khanewal, Vehari, Muzaffargarh, Dera Ghazi Khan and Layyah all use Multan International Airport (MUX) for the Gulf.",
      "flydubai, PIA and Airblue fly the route non-stop in about two and a half hours. There are fewer flights than from Lahore, so the cheapest seats on each one are sold early.",
    ],
    sections: [
      { title: "Is it cheaper to fly to Dubai from Multan or Lahore?", text: text(
        "Lahore often shows a lower fare, because more airlines compete there. Add the rest before you decide: four hours or more on the motorway, a car or coach, perhaps a hotel night, and the same again when you come back. For a family of four, Multan usually costs less in total even when each ticket is a little dearer.",
        "We quote both airports if you ask, so you can see the difference in rupees.",
      ) },
      { title: "From Multan to the UK, Europe and Canada through Dubai", text: text(
        "flydubai and Emirates sell joint tickets, so you can fly from Multan to London, Manchester or Toronto on one booking, with your bags checked through to the end. Compare it with Qatar Airways through Doha, which also flies from Multan.",
      ) },
      { title: "Before you leave for Multan airport", text: text(
        "Have your UAE visa on paper and on your phone, with the return ticket and the hotel or host address. New workers need the Protector of Emigrants stamp. Reach the airport three hours before departure, because the counters open for one or two flights at a time and close an hour before take-off.",
        "In December and January, check the flight status before you start from Bahawalpur or Dera Ghazi Khan: morning fog delays flights in Multan as well.",
      ) },
    ],
  },

  /* ---------------- Jeddah ---------------- */
  "lahore-to-jeddah": {
    cheapestMonths: "Fares are highest in Ramadan, above all in the last ten days, and around Hajj. Months away from school holidays, such as October and November, are usually the cheapest for Umrah.",
    intro: [
      "Most travellers from Lahore to Jeddah are going for Umrah, so demand follows the Islamic calendar more than school holidays. King Abdulaziz International Airport (JED) is the main gateway to Makkah, about an hour and a half away by road.",
      "Saudia, PIA and Airblue fly non-stop from Lahore in about five hours. One-stop flights through Dubai, Doha, Abu Dhabi or Riyadh can cost less when non-stop seats run short, but they add several hours in ihram on the way out.",
    ],
    sections: [
      { title: "Land in Jeddah, fly home from Madinah", text: text(
        "The road between Makkah and Madinah is about 450 km. If you fly into Jeddah and home from Madinah, you travel it once instead of twice. PIA and Saudia also sell tickets home from Madinah, and this kind of ticket often costs about the same as a return to Jeddah. We price both ways when you ask for an Umrah ticket.",
      ) },
      { title: "Ihram and the miqat on a Lahore to Jeddah flight", text: text(
        "The plane crosses the miqat about half an hour before it lands. Men who go straight to Makkah change into ihram at Lahore airport or on board, before the crew announces it. If you go to Madinah first, you put on ihram later, on the way to Makkah.",
      ) },
      { title: "Visa, baggage and Zamzam", text: text(
        "You need a valid Umrah or visit visa before you fly, and the hotels and transport for an Umrah visa are booked before it is issued. Umrah fares often include more baggage than normal ones, but the weight changes with the airline, so check it on your ticket.",
        "On the way home most airlines accept one sealed 5-litre bottle of Zamzam per passenger, bought packed at the airport. Loose bottles are not accepted in checked bags.",
      ) },
    ],
  },
  "karachi-to-jeddah": {
    cheapestMonths: "Avoid Ramadan and the weeks around Hajj if the price matters most. October, November and the weeks after Hajj usually have the lowest fares.",
    intro: [
      "Karachi has the shortest flight from Pakistan to the gateway of Makkah: about four hours non-stop from Jinnah International Airport (KHI) to King Abdulaziz International Airport (JED).",
      "It also has the most airlines on the route. Saudia, PIA, Fly Jinnah and AirSial fly non-stop, and the Saudi low-cost airlines flynas and flyadeal have joined them. That competition keeps fares lower than from the north for much of the year.",
    ],
    sections: [
      { title: "Low-cost or full-service for Umrah from Karachi?", text: text(
        "Low-cost airlines suit younger pilgrims with one bag. Read the details first: meals, seats and the second bag cost extra, and changing the date can cost as much as the ticket. For elderly parents, a full-service airline with included baggage, meals and wheelchair help is usually worth the difference.",
        "Wheelchair assistance has to be requested when you book, not at the airport. Tell your adviser, and we add it to the reservation.",
      ) },
      { title: "How far ahead to book", text: text(
        "For the last ten nights of Ramadan, seats and hotels near the Haram sell out months ahead. For other months, four to six weeks is comfortable. Winter school holidays in Sindh, in the last ten days of December, are a small peak of their own: many families use them for a short Umrah.",
      ) },
      { title: "Arriving in Jeddah", text: text(
        "The airport has more than one terminal, and they are far apart, so send your driver the airline and flight number. Makkah is about 80 km away, an hour and a half with traffic. The Haramain train also runs from the airport to Makkah and Madinah; it is fast, but seats near prayer times and weekends sell out.",
        "Workers on an employment visa need the Protector of Emigrants stamp before they leave Karachi. Umrah travellers need their visa, a return ticket and the meningitis certificate.",
      ) },
    ],
  },
  "islamabad-to-jeddah": {
    cheapestMonths: "October, November and the weeks after Hajj are usually cheapest. Ramadan, the winter holidays and the Hajj season are the dearest.",
    intro: [
      "Islamabad to Jeddah carries pilgrims from the capital, Rawalpindi, Azad Kashmir, Hazara and northern Punjab, together with workers going back to the Hijaz. The non-stop flight takes about five hours.",
      "Saudia, PIA, Airblue, AirSial and Fly Jinnah all fly it, so there is a good choice of days and times for Umrah. The cheapest of the five changes from week to week.",
    ],
    sections: [
      { title: "Umrah from Islamabad, Rawalpindi and Azad Kashmir", text: text(
        "If you come from Mirpur, Kotli, Muzaffarabad or Abbottabad, choose a flight that leaves in the afternoon or evening. You save a hotel night in Rawalpindi and avoid the morning fog on the motorway in winter. If relatives are joining you from the UK, tell us their flight, and we look for one that lands in Jeddah close to theirs.",
      ) },
      { title: "Non-stop or one stop?", text: text(
        "A stop in Riyadh, Dubai, Doha or Bahrain can cut the fare in busy weeks. With a stop you put on ihram during the break or on the second flight, and the whole journey takes 9 to 14 hours. With children or older parents, we suggest the non-stop flight and saving on the hotel class instead.",
      ) },
      { title: "What to have ready at Islamabad airport", text: text(
        "- Passport with at least 6 months left, and your visa on paper\n- Return ticket, and hotel vouchers for Makkah and Madinah\n- Meningitis (ACWY) and polio certificates\n- Ihram in your hand baggage, not in the checked bag\n- Medicines in their own packs, with the prescription",
        "The airport is about 30 km from the city. Arrive three hours before departure, and earlier in the two weeks before Ramadan, when group departures fill the hall.",
      ) },
    ],
  },
  "multan-to-jeddah": {
    cheapestMonths: "October, November and the weeks after Hajj are usually cheapest. Seats for Ramadan and the winter holidays go first, because Multan has fewer flights.",
    intro: [
      "Multan to Jeddah brings Umrah within reach of southern Punjab without the trip to Lahore. Saudia, PIA, Airblue and AirSial fly non-stop from Multan International Airport (MUX) in about four and a half hours.",
      "The planes carry pilgrims from Bahawalpur, Dera Ghazi Khan, Rajanpur, Layyah and Rahim Yar Khan as well as Multan itself, and large family groups are common. For a group, seats together at one fare need early booking.",
    ],
    sections: [
      { title: "Umrah group from Multan: how seats are sold", text: text(
        "An airline sells each flight in price steps. If ten of you search at once, the system shows the price at which all ten can sit, which may be a higher step than for two. Splitting a large booking into smaller ones on the same flight can give part of the family the lower fare. Everyone still travels together.",
      ) },
      { title: "Direct to Madinah from Multan", text: text(
        "PIA also flies from Multan to Madinah on some days of the week. Starting there has two advantages: older relatives rest for a few days before Umrah, and you put on ihram at Dhul Hulayfah on the way to Makkah instead of on the plane. We compare Multan to Madinah and home from Jeddah with a normal return.",
      ) },
      { title: "Visa and vaccination papers", text: text(
        "Your Umrah visa is issued after the hotels and transport are booked, and you must enter Saudi Arabia within 30 days of its issue. So the order is: choose dates, hold the seats, book hotels, then the visa. Take the meningitis vaccine at least ten days before the flight, and get your polio certificate from a NADRA-linked centre.",
        "If you live hours away from Multan, ask us to handle everything by phone and WhatsApp. You come to the city once, for the flight.",
      ) },
    ],
  },

  /* ---------------- Riyadh ---------------- */
  "lahore-to-riyadh": {
    cheapestMonths: "Fares to Riyadh are highest just before both Eids towards Pakistan and just after them towards Riyadh. January to March and October to November are usually cheaper.",
    intro: [
      "Lahore to Riyadh is mainly a working route: engineers, drivers, nurses, shopkeepers and their families fly it all year. King Khalid International Airport (RUH) is about 35 km north of the city.",
      "Non-stop flights take about four hours. Saudia, PIA, AirSial and Fly Jinnah serve the route, and the Saudi airlines Riyadh Air and flyadeal now fly from Lahore too, which has brought more seats and more low fares.",
    ],
    sections: [
      { title: "When Lahore to Riyadh tickets are cheap", text: text(
        "Traffic runs one way at a time. Before Eid, planes from Riyadh to Lahore are full and expensive, while seats the other way can be cheap; after Eid it turns around. If you are visiting family in Riyadh, flying against that wave saves the most.",
        "Workers on leave should book the return as soon as the exit and re-entry permit has its dates. The last week before a leave ends is always the dearest.",
      ) },
      { title: "New worker, returning resident or visitor: what you need", text: text(
        "- First-time workers: employment visa and the Protector of Emigrants stamp\n- Residents: iqama and a valid exit and re-entry permit\n- Family visitors: visit visa, return ticket and the host's address\n- Business visitors: business visa and the company's invitation letter",
        "The airline checks these at Lahore. One missing paper means a lost ticket, so send us photos of them before we issue it.",
      ) },
      { title: "Going on to Dammam, Buraidah or Makkah", text: text(
        "Riyadh is the centre of the Saudi network. Trains run from the city to Dammam and Hail, buses to Qassim and Al Kharj, and flights to Jeddah every hour or so. If you want Umrah during the trip, a direct ticket from Lahore to Jeddah may cost less than Riyadh plus a domestic flight. Ask us to compare.",
      ) },
    ],
  },
  "karachi-to-riyadh": {
    cheapestMonths: "January to March and October to November are usually cheaper. The dearest seats are towards Karachi before Eid and towards Riyadh after it.",
    intro: [
      "Karachi to Riyadh is about three and a half hours non-stop, and the choice has grown: Saudia and PIA have been joined by Fly Jinnah, which started Karachi to Riyadh in September 2026, and by the Saudi low-cost airlines flynas and flyadeal.",
      "Most passengers work in the capital's construction, retail and health sectors or visit someone who does. Business travellers use it too, for projects in Riyadh that hire engineers and IT firms from Karachi.",
    ],
    sections: [
      { title: "Comparing five airlines from Karachi to Riyadh", text: text(
        "The low-cost airlines win on the basic fare, Saudia and PIA on what is included. Before you choose, compare four things: the checked baggage in kilos, the meal, the fee to change the date, and the landing time. A flight that lands at 3 am saves money but costs you a night's sleep or a hotel.",
        "Our quote puts all four next to the price, so you can compare without opening five websites.",
      ) },
      { title: "Date changes for workers on leave", text: text(
        "Leave dates move. If your employer may call you back early, pay a little more for a ticket that can be changed. On the lowest fares a change can cost more than a new ticket, and some cannot be refunded at all. Tell us how certain your dates are before we book.",
      ) },
      { title: "At Karachi airport and in Riyadh", text: text(
        "Be at Jinnah International three hours before departure with your visa or iqama, passport and ticket. New workers also show the Protector of Emigrants stamp. Riyadh's metro now links the airport with the city, which is much cheaper than a taxi if you travel light.",
        "Planning Umrah from Riyadh? With a visit visa or iqama you can book the permit in the Nusuk app and take a short flight to Jeddah.",
      ) },
    ],
  },
  "islamabad-to-riyadh": {
    cheapestMonths: "January to March and October to November are usually cheapest. Book early for the weeks around both Eids.",
    intro: [
      "Islamabad to Riyadh is one of the best-served Gulf routes from Pakistan. Saudia, PIA, Airblue, AirSial and Fly Jinnah fly it non-stop, and so do the Saudi airlines flynas, flyadeal and Riyadh Air. The flight takes about four hours.",
      "With eight airlines on one route, the same seat can differ a lot in price within a single week. That is good news if you compare, and expensive if you book the first fare you see.",
    ],
    sections: [
      { title: "How to compare Islamabad to Riyadh fares", text: text(
        "Start with the baggage you really need. A visitor with 20 kg should look at the low-cost airlines first. A worker taking 40 kg, or a family moving house, usually pays less in total with Saudia or PIA. Then look at the time of day: departures between midnight and 5 am are often the cheapest.",
        "Send us the date and the weight. We check all of them and reply with the total, not the headline fare.",
      ) },
      { title: "Family visit to Riyadh: ticket and visa together", text: text(
        "Wives, children and parents of residents need a family visit visa, which the resident starts online in Saudi Arabia. Fix the travel date only after the approval arrives, because the visa has a last day to enter. We follow the Islamabad side, from the papers to the fingerprint appointment, and hold a fare for you where the airline allows it.",
      ) },
      { title: "From the airport to the city", text: text(
        "King Khalid International Airport is about 35 km from central Riyadh. The metro and ride-hailing apps both work from the terminals. Olaya and Al Batha, where many Pakistanis stay and work, are about 40 minutes away in light traffic and twice that in the evening.",
        "In winter, check for fog at Islamabad before you leave home. Morning flights are delayed most often.",
      ) },
    ],
  },
  "multan-to-riyadh": {
    cheapestMonths: "January to March and October to November are usually cheapest. PIA's seats around both Eids sell out weeks ahead.",
    intro: [
      "PIA flies non-stop from Multan International Airport (MUX) to Riyadh in under four hours, on some days of the week. For workers from Khanewal, Vehari, Lodhran, Bahawalpur and Dera Ghazi Khan it saves a night on the road to Lahore.",
      "Because there is one non-stop airline and not every day, plan around the flight rather than the other way round. Send us a range of dates, and we tell you which days fly.",
    ],
    sections: [
      { title: "If the non-stop flight does not fit your date", text: text(
        "You have three good alternatives. Fly from Multan with one stop, through Dubai with flydubai, through Sharjah with Air Arabia or through Doha with Qatar Airways. Take a domestic flight to Karachi or Islamabad and a non-stop flight from there. Or go by road to Lahore, where several airlines fly to Riyadh.",
        "We work out the full cost and hours of each, so a cheap ticket does not turn into a two-day journey.",
      ) },
      { title: "First job in Riyadh: papers from southern Punjab", text: text(
        "Workers on a new employment visa need the Protector of Emigrants stamp in the passport before the flight. There is a Protector's office in Multan, so you do not have to go to Lahore for it. Keep the contract, the medical report and the visa copy in your hand baggage.",
        "Returning residents need a valid iqama and an exit and re-entry permit that has not expired. Check the date on the permit before you buy the ticket: the airline will.",
      ) },
      { title: "Baggage home and back", text: text(
        "PIA's allowance to Saudi Arabia depends on the fare type and changes with offers. Ask for it in writing. If you carry more than the allowance, buying extra weight before travel is cheaper than paying at the counter. Dates, blankets and electronics fill bags quickly on the way home, so book the return with more weight than the trip out.",
      ) },
    ],
  },

  /* ---------------- Sharjah ---------------- */
  "lahore-to-sharjah": {
    cheapestMonths: "Mid-January to March and September to October are usually cheapest. Fares rise before both Eids and from June to August.",
    intro: [
      "Sharjah is the budget door to the UAE. Air Arabia has its home there, and its fares from Lahore are often lower than those to Dubai. The flight takes about three hours from Allama Iqbal International Airport (LHE) to Sharjah International (SHJ).",
      "The airport is small and quick to walk through, and it lies between the city of Sharjah and the road to Dubai. If you are staying in Sharjah, Ajman or Umm Al Quwain, it is closer than Dubai's airport.",
    ],
    sections: [
      { title: "Sharjah or Dubai: which ticket is really cheaper?", text: text(
        "Compare the whole trip. From Sharjah airport a taxi to Deira takes about 30 minutes without traffic, but the road into Dubai is slow on weekday mornings. A taxi for a family can cost what you saved on one ticket. For one person with a light bag, Sharjah plus the bus is hard to beat.",
        "For hotels in Al Nahda, Al Qusais or Deira, Sharjah works well. For the Marina or Jumeirah, fly to Dubai.",
      ) },
      { title: "Air Arabia fares: what is not in the price", text: text(
        "The lowest fare covers the seat and hand baggage. Checked bags, meals and seat selection are added when you book, and they cost more at the airport. Tell us the weight you carry, and we include it from the start.",
      ) },
      { title: "Visa and onward flights", text: text(
        "A UAE visit visa is valid for all seven emirates, so you can land in Sharjah and stay in Dubai. You need it before you fly, with a return ticket.",
        "Air Arabia also connects through Sharjah to cities such as Istanbul, Cairo, Baku, Tbilisi and Jeddah, sometimes for less than a direct ticket from Lahore. Check that the connection is on one booking, or you will have to clear immigration in between.",
      ) },
    ],
  },
  "karachi-to-sharjah": {
    cheapestMonths: "Mid-January to March and September to November are usually cheapest. The two Eids and the summer holidays cost the most.",
    intro: [
      "Karachi to Sharjah takes about two hours with Air Arabia, and it is one of the cheapest ways from Pakistan into the Emirates. Sharjah International (SHJ) is about 30 minutes from Deira when the roads are clear.",
      "Traders use it to reach the wholesale markets of Sharjah, Ajman and Deira, and families use it to visit relatives in the northern emirates without crossing Dubai.",
    ],
    sections: [
      { title: "For traders: stock, samples and baggage", text: text(
        "Buy the weight you need with the ticket, for both directions. Extra kilos at the counter cost several times more. Goods beyond personal use have to be declared to customs in Karachi, so keep the invoices with you. For heavy stock, cargo is usually cheaper than extra baggage; ask your supplier for an agent near the airport.",
      ) },
      { title: "Getting from Sharjah airport to Dubai", text: text(
        "There is no metro at Sharjah. Buses run from the airport to the city and on to Dubai, and taxis are at the door. On weekday mornings the traffic from Sharjah to Dubai is among the worst in the country, so land the evening before if you have a meeting.",
        "If you go straight to Dubai Marina, Abu Dhabi or Jebel Ali, compare the fare to Dubai or Abu Dhabi first.",
      ) },
      { title: "Papers and check-in at Karachi", text: text(
        "- UAE visa, printed, with the same name as in your passport\n- Return ticket\n- Hotel booking, or the address and phone number of your host\n- Protector of Emigrants stamp for a new employment visa",
        "Reach Jinnah International three hours before departure. The low-cost counters close one hour before take-off and do not reopen for late passengers, even with a paid ticket.",
      ) },
    ],
  },
  "islamabad-to-sharjah": {
    cheapestMonths: "Mid-January to March and the weeks after Eid are usually cheapest. June to August and the days before both Eids are the dearest.",
    intro: [
      "Fly Jinnah and Airblue fly non-stop from Islamabad to Sharjah in about three hours. Fly Jinnah belongs partly to Air Arabia, so its flights work together with the Air Arabia network at Sharjah International (SHJ).",
      "The route suits families from Rawalpindi, Attock, Chakwal and Azad Kashmir with relatives in Sharjah, Ajman or Ras Al Khaimah, and anyone who wants a lower fare than Dubai and does not mind the extra half hour by road.",
    ],
    sections: [
      { title: "Visiting family in Sharjah or Ajman", text: text(
        "Sharjah airport is about 20 minutes from most of Sharjah and Ajman. Landing in Dubai instead adds an hour or more in evening traffic. If your relatives live in the northern emirates, Sharjah usually wins even when the Dubai fare is a little lower.",
        "Air Arabia also flies from Islamabad to Ras Al Khaimah, which is closer still for the far north.",
      ) },
      { title: "Low-cost rules to read before you pay", text: text(
        "- Hand baggage has a weight limit and is weighed at the gate\n- Checked baggage is bought in steps, and is cheaper online than at the airport\n- Name corrections cost money, so send us the passport page, not the spelling\n- Most of the lowest fares give no refund, only a credit or nothing",
        "We put these rules in the quote, because they decide whether a low fare is a good fare.",
      ) },
      { title: "Visa, and the trip to the airport", text: text(
        "The UAE visit visa covers every emirate. Apply two to three weeks ahead, and buy the ticket when it is approved. Islamabad airport is about 30 km from Rawalpindi and Islamabad; in winter fog, leave an extra hour. New workers must have the Protector of Emigrants stamp before check-in.",
      ) },
    ],
  },
  "multan-to-sharjah": {
    cheapestMonths: "Mid-January to March and September to October are usually cheapest. For Eid, book six to eight weeks ahead.",
    intro: [
      "Multan to Sharjah is the everyday link between southern Punjab and the northern emirates. Air Arabia, Airblue and PIA fly it non-stop in about two and a half hours.",
      "Three airlines on one route is a lot for Multan, and it keeps fares to Sharjah among the lowest from the city. Many travellers to Dubai choose it for that reason and finish the trip by road.",
    ],
    sections: [
      { title: "Multan to Sharjah or Multan to Dubai?", text: text(
        "Both flights take the same time. Sharjah is often cheaper, and closer to Ajman, Sharjah and the industrial areas where many people from Multan, Muzaffargarh and Dera Ghazi Khan work. Dubai is better for Bur Dubai, Jebel Ali and onward flights with Emirates. If your employer provides transport, ask which airport it covers before you book.",
      ) },
      { title: "Cheaper baggage on the way back", text: text(
        "On low-cost tickets, the bag for each direction is bought separately. Most people leave Multan light and come back heavy, so buy a small allowance out and a large one home. PIA includes checked baggage in most fares, so check its total when you carry more than 30 kg.",
      ) },
      { title: "What you need at Multan airport", text: text(
        "You need a UAE visa before you fly. Visitors carry a return ticket and a host address. Workers on a new visa need the Protector of Emigrants stamp, which you can get in Multan. The check-in counter closes one hour before departure.",
        "Coming from Bahawalpur, Layyah or Rajanpur, start early enough to arrive three hours before the flight, and call us first on foggy mornings in December and January: we check whether the plane has left Sharjah.",
      ) },
    ],
  },

  /* ---------------- UK ---------------- */
  "lahore-to-london": {
    cheapestMonths: "February, March, October and November are usually cheapest. June to August and the second half of December are the most expensive, when families travel both ways.",
    intro: [
      "For years every journey from Lahore to London had a stop in the Gulf or Istanbul. PIA now flies it non-stop again, from Allama Iqbal International Airport (LHE) to London Heathrow (LHR), in about eight and a half hours.",
      "Emirates, Qatar Airways, Etihad and Turkish Airlines fly every day with one stop, in about 11 to 15 hours in total. They offer more dates, and on many of them a lower fare.",
    ],
    sections: [
      { title: "Direct flight or one stop from Lahore to London?", text: text(
        "Choose the direct flight for elderly parents, small children or a short visit: there is no change of plane and no second security check. Choose one stop when your dates are fixed, when the direct flight is full, or when you save enough to make the longer day worthwhile.",
        "Look at the layover before the price. Under 90 minutes is risky if the first flight is late; over six hours is tiring with children. Our quotes show the layover for every option.",
      ) },
      { title: "Cheapest time to fly from Lahore to London", text: text(
        "Summer is expensive in both directions, because British Pakistani families visit Punjab in July and August while parents from Lahore fly out to see their children. Students fill the planes in September and January. If you can choose, fly between mid-January and March, or in October and November, on a Tuesday or Wednesday.",
      ) },
      { title: "UK visa and eVisa check before departure", text: text(
        "You need a UK visa before you travel. Since February 2026 visitors from Pakistan get an eVisa, not a sticker, and the airline checks it online against your passport. If you renewed your passport after applying, update it in your UKVI account first, or you may be stopped at the counter in Lahore.",
        "Do not buy a non-refundable ticket before the visa decision. We can plan the flight with you, help with the visit visa file and issue the ticket afterwards.",
      ) },
    ],
  },
  "lahore-to-manchester": {
    cheapestMonths: "Mid-January to March and October to November are usually cheapest. The UK school holidays, from late July to the end of August, are the dearest weeks.",
    intro: [
      "Manchester is the airport for the north of England, and for many families from Lahore, Gujranwala, Sialkot and Faisalabad it is a better choice than London. Bradford, Leeds, Bolton, Oldham, Rochdale, Blackburn and Sheffield are all closer to it.",
      "PIA flies non-stop from Lahore to Manchester (MAN) on some days of the week, in about eight and a half hours. On the other days Emirates, Qatar Airways, Etihad and Turkish Airlines go with one stop.",
    ],
    sections: [
      { title: "Manchester or London for a family visit?", text: text(
        "From Heathrow to Bradford or Manchester is another four to five hours by road or train, after a long flight, with bags. A ticket straight to Manchester usually saves that day and the cost of the train for the whole family. London only makes sense when the fare gap is large or you want to spend time there first.",
      ) },
      { title: "From Manchester Airport to Bradford, Leeds and Bolton", text: text(
        "The railway station is inside the airport. Direct trains run to central Manchester, Leeds, Bolton and Sheffield, and Bradford is one easy change away. If relatives pick you up, ask them to wait until you have passed immigration, because the short-stay car park is expensive and the queue can take an hour.",
      ) },
      { title: "What you cannot carry to the UK", text: text(
        "The UK does not allow meat or dairy products from Pakistan in passengers' bags, and that includes home-cooked food with meat. Officers can fine you and destroy it. Rice, spices and dry snacks are fine in normal amounts. Keep medicines in their boxes with the prescription.",
        "Every traveller, babies included, needs a UK visa before the flight. Visitors now get an eVisa, so check your UKVI account and carry the passport it is linked to.",
      ) },
    ],
  },
  "islamabad-to-london": {
    cheapestMonths: "January to March and October to November are usually cheaper. Summer and December are the most expensive.",
    intro: [
      "Islamabad to London links the capital, and the large community from Potohar, Mirpur and northern Punjab, with the UK. It is the best-served route from Pakistan to Britain: PIA and British Airways fly it non-stop in about eight and a half hours.",
      "With one stop you can also choose Emirates through Dubai, Qatar Airways through Doha, Etihad through Abu Dhabi or Turkish Airlines through Istanbul. A good connection takes 11 to 15 hours in total.",
    ],
    sections: [
      { title: "PIA, British Airways or a Gulf airline?", text: text(
        "The two non-stop airlines suit older travellers and anyone with little time. They use different London airports: PIA lands at Heathrow, while British Airways has been using Gatwick. Check your ticket before relatives set off to collect you. The Gulf airlines offer more departures and newer planes on some days, and they are the better choice if you continue to Scotland or the north of England.",
        "Compare the baggage too. Two pieces of 23 kg and one allowance of 30 kg are not the same thing when a family packs.",
      ) },
      { title: "Winter flights and fog in Islamabad", text: text(
        "The airport is near Fateh Jang, about 30 km from the city. From December to February fog delays morning flights and slows the motorway. If you have a connection, take a layover of at least three hours in those months, or choose the direct flight.",
      ) },
      { title: "Your UK visa for this flight", text: text(
        "Pakistani passport holders need a UK visa before travel. The application is online, with fingerprints at the visa centre in Islamabad, and the visa now arrives as an eVisa in your UKVI account. Apply up to three months ahead, because summer appointments fill up. Our consultants in Lahore can check the file by phone and WhatsApp, so you do not have to travel to us.",
      ) },
    ],
  },
  "islamabad-to-manchester": {
    cheapestMonths: "Mid-January to March and October to November are usually cheapest. Late July, August and the Christmas holidays are the dearest.",
    intro: [
      "Few routes tie two places together like Islamabad and Manchester. Families from Mirpur, Kotli, Gujar Khan, Jhelum and Attock have lived in Greater Manchester, Lancashire and West Yorkshire for three generations, and the planes fill with grandparents, brides, grooms and schoolchildren.",
      "PIA flies non-stop from Islamabad International Airport (ISB) to Manchester (MAN) in about eight and a half hours. Emirates, Qatar Airways, Etihad and Turkish Airlines go every day with one stop.",
    ],
    sections: [
      { title: "Weddings, holidays and funerals: how early to book", text: text(
        "For a summer wedding or the school holidays, book four to six months ahead: a family of five rarely finds five cheap seats later. For winter weddings in December, start in August. If you must fly at short notice for a death in the family, call us instead of using the form, and we check every airline for the same day.",
      ) },
      { title: "Travelling with parents from Mirpur or Kotli", text: text(
        "From Mirpur the airport is about two and a half hours away, from Kotli about four. Choose an afternoon departure so nobody travels at night. Ask for wheelchair help when you book, even if your parents can walk: it takes them past the long queues at both airports, and it is free.",
        "On a one-stop ticket, choose an airport with a short walk between gates and a layover of two to four hours.",
      ) },
      { title: "Visa and baggage for Manchester", text: text(
        "Visitors need a UK visa, which is now an eVisa linked to the passport. British passport holders returning from Pakistan need their valid British passport, because an expired one or a NICOP alone does not get them on the plane.",
        "Meat and dairy products are not allowed into the UK. Check whether your fare gives baggage by weight or by piece before you pack the wedding clothes.",
      ) },
    ],
  },
  "islamabad-to-birmingham": {
    cheapestMonths: "Mid-January to March and October to November are usually cheapest. July, August and December are the most expensive months.",
    intro: [
      "Birmingham (BHX) is the airport for the Midlands. If your family lives in Birmingham, Walsall, Coventry, Leicester, Derby, Nottingham or Stoke-on-Trent, it saves the drive from Heathrow or Manchester.",
      "PIA flies non-stop from Islamabad to Birmingham on some days of the week, in about eight and a half hours. Emirates, Qatar Airways and Turkish Airlines connect through Dubai, Doha and Istanbul on the other days.",
    ],
    sections: [
      { title: "Birmingham, Manchester or Heathrow for the Midlands?", text: text(
        "Birmingham Airport is about 15 km from the city centre, with a free shuttle train to the railway station next door. From Heathrow, the coach to Birmingham takes about two and a half hours or more. If a ticket to Heathrow is cheaper, take off the coach or taxi fares for the whole family before you decide.",
        "For Stoke-on-Trent, Manchester is about as close, and it has more flights.",
      ) },
      { title: "Why seats to Birmingham sell out early", text: text(
        "The direct flight does not go every day, and it is popular with older travellers from Mirpur, Dina and Gujrat who prefer not to change planes. The cheapest seats usually go two to three months ahead, and earlier for July. When it is full, a one-stop flight with a two to four-hour layover is the next best choice.",
      ) },
      { title: "Before you fly from Islamabad", text: text(
        "- A UK visa, with your current passport in your UKVI account\n- The address and phone number of your host in the Midlands\n- Medicines in their boxes, with the prescription\n- No meat or dairy products in your bags\n- Three hours at the airport, and more in fog from December to February",
        "Need the visa first? Our UK visit visa page explains the fee, the bank statement and the papers for a family visit.",
      ) },
    ],
  },

  /* ---------------- Istanbul ---------------- */
  "lahore-to-istanbul": {
    cheapestMonths: "November to March is usually cheapest, outside New Year. June to August, both Eids and the September start of university are the dearest.",
    intro: [
      "Turkish Airlines flies non-stop from Lahore to Istanbul Airport (IST) in about six hours. Many passengers stay for Istanbul and Cappadocia; others only change planes there for Europe and North America.",
      "One-stop flights through the Gulf, with airlines such as Air Arabia, flydubai, Emirates or Qatar Airways, can cost less. They take 9 to 14 hours, and some land at Sabiha Gökçen (SAW), on the Asian side of the city.",
    ],
    sections: [
      { title: "Istanbul Airport or Sabiha Gökçen?", text: text(
        "For Sultanahmet, Taksim and Fatih, Istanbul Airport is the easier choice: the metro and the Havaist buses go to the centre. Sabiha Gökçen is closer to Kadıköy and to the road to Bursa, but a taxi to Sultanahmet takes more than an hour in traffic. A fare that is PKR 10,000 lower can disappear in one taxi ride.",
      ) },
      { title: "Fix the visa before the ticket", text: text(
        "Pakistani passport holders need a Turkish visa. If you hold a valid Schengen, UK, US or Irish visa, you may qualify for the e-visa; otherwise you need a sticker visa, which takes about three to four weeks. The file needs a flight reservation, not a paid ticket, and we prepare one with your dates.",
      ) },
      { title: "Using Istanbul on the way to Europe", text: text(
        "Turkish Airlines sells one ticket from Lahore to most European capitals, with your bags checked through. You can stay inside the airport between flights without a Turkish visa. To stop in the city for a day or two on the way, you need the visa, and it is worth asking for: a stopover often adds little to the fare.",
        "Our Turkey tour covers Istanbul, Cappadocia and Bursa in seven nights, with the domestic flight included.",
      ) },
    ],
  },

  /* ---------------- Asia ---------------- */
  "lahore-to-kuala-lumpur": {
    cheapestMonths: "February to May and September to November are usually cheapest, outside the two Eids. The second half of December and the summer holidays cost the most.",
    intro: [
      "Batik Air Malaysia, which many travellers still call Malindo, flies overnight from Lahore to Kuala Lumpur non-stop in about five hours and 45 minutes. You leave late in the evening and land in the morning, ready for the day.",
      "Thai Airways through Bangkok and SriLankan Airlines through Colombo offer one-stop flights, and the Gulf airlines do too, though that means flying west before you fly east.",
    ],
    sections: [
      { title: "Cheap Lahore to Kuala Lumpur tickets", text: text(
        "Honeymoon couples fill the winter flights, students the ones in February and September, and families the summer. Between those peaks fares drop. Batik Air sells several fare types on the same plane: the lowest may not include a checked bag or a meal, so compare the total for the bag you will really take.",
      ) },
      { title: "eVISA and arrival card: both before check-in", text: text(
        "Pakistani passport holders need the Malaysian eVISA before they fly, and every visitor fills in the free digital arrival card (MDAC) in the three days before landing. The counter in Lahore asks for both, with a return ticket and a hotel booking.",
        "At immigration in Kuala Lumpur, officers may ask how much money you carry and where you will stay. Keep the hotel voucher, the return ticket and your bank card or cash together.",
      ) },
      { title: "From KLIA to the city, Langkawi and Singapore", text: text(
        "The airport is about 50 km south of the city. The express train reaches KL Sentral in about half an hour; a ride-hailing car takes an hour and costs a family less. For Langkawi or Penang, book the domestic flight on the same day only if you have at least four hours in between.",
        "Going on to Singapore? You need a separate visa, and it is best to fly home from there, because the eVISA normally allows one entry into Malaysia.",
      ) },
    ],
  },
  "karachi-to-kuala-lumpur": {
    cheapestMonths: "February to May and September to November are usually cheapest. December, the summer holidays and both Eids cost the most.",
    intro: [
      "Batik Air Malaysia flies non-stop from Karachi to Kuala Lumpur (KUL) on several days of the week, in under six hours. For Sindh and Balochistan it is the simplest way to Malaysia and the rest of South-East Asia.",
      "On the days without a direct flight, Thai Airways goes through Bangkok and SriLankan Airlines through Colombo. Emirates and Qatar Airways are possible as well, but the trip then takes 12 hours or more.",
    ],
    sections: [
      { title: "Plan the holiday around the flight days", text: text(
        "Because the direct flight does not go every day, a six-night plan may need to become five or seven. Send us your week and we match the hotel nights to the flights. It is cheaper to move a holiday by one day than to pay for a stop both ways.",
        "If you want Bangkok or Singapore on the same trip, fly into one city and home from the other. Thai Airways and Batik Air can be combined on two one-way tickets.",
      ) },
      { title: "Students and workers from Karachi", text: text(
        "Malaysian universities start their main intakes around February and September, and flights in the weeks before are full. Students should ask for a fare with extra baggage and keep the offer letter and the visa approval in the hand bag. Workers on an employment visa need the Protector of Emigrants stamp before they leave.",
      ) },
      { title: "Entry papers for Malaysia", text: text(
        "- eVISA, printed\n- Digital arrival card (MDAC), filled in within three days before landing\n- Return ticket and hotel booking for every night\n- Proof of money for the stay\n- Passport valid for at least six months",
        "Airline staff at Jinnah International check these before they accept your bags. We go through the list with you a week before departure, while there is still time to fix a mistake.",
      ) },
    ],
  },
  "lahore-to-bangkok": {
    cheapestMonths: "May to October is usually cheapest, with rain in Thailand. November to February, both Eids and the Songkran holiday in April cost more.",
    intro: [
      "Thai Airways flies non-stop from Lahore to Bangkok Suvarnabhumi (BKK) in about five hours. It is the quickest way from Punjab to Thailand, and a good first leg to Phuket, Vietnam, Japan and Australia.",
      "Other options go through Colombo with SriLankan Airlines, through Kuala Lumpur with Batik Air, or through the Gulf. They can be cheaper, but add at least four hours each way.",
    ],
    sections: [
      { title: "Lahore to Bangkok fares by season", text: text(
        "Thailand's best weather, from November to February, is also the time of weddings and honeymoons in Punjab, so those flights cost the most. In May, June and September the same seat is often much cheaper. It rains in Bangkok then, mostly for an hour or two in the afternoon, and Koh Samui stays drier than Phuket until about September.",
      ) },
      { title: "Bangkok to Phuket, Pattaya and Krabi", text: text(
        "Pattaya is about two hours by road straight from Suvarnabhumi, so you can skip a night in Bangkok. For Phuket or Krabi, a Thai Airways ticket through Bangkok keeps your bags on one booking. The low-cost airlines are cheaper, but many leave from Don Mueang, the other airport, an hour away by road.",
      ) },
      { title: "E-visa and digital arrival card", text: text(
        "Apply for the Thai e-visa about four weeks before you fly: the embassy counts around 14 working days. In the three days before landing, fill in the free digital arrival card (TDAC) and keep the QR code.",
        "Carry a return ticket, hotel bookings and proof of funds. The airline checks the visa in Lahore, and an officer in Bangkok can ask for the rest. We prepare the bookings so that they match the visa application.",
      ) },
    ],
  },
  "lahore-to-baku": {
    cheapestMonths: "February to April and October to November are usually cheapest. Both Eids, June to August and the days around New Year cost the most.",
    intro: [
      "Baku has become one of the easiest foreign trips from Lahore: a non-stop flight of under four hours, an e-visa in about three working days, and halal food that is easy to find.",
      "Azerbaijan Airlines, PIA and Airblue all fly non-stop from Lahore to Heydar Aliyev International Airport (GYD), each on some days of the week. Together they cover most of the week, so you can build a trip of four, five or seven nights.",
    ],
    sections: [
      { title: "Three airlines, different days", text: text(
        "The cheapest ticket often mixes two airlines: out with one and home with another. Azerbaijan Airlines usually has the most flights. Airblue started the route in May 2026, and new routes sometimes come with low opening fares. We check the days first and the price second, because one extra hotel night can cost more than the difference between two tickets.",
      ) },
      { title: "E-visa before the ticket, even for a last-minute trip", text: text(
        "The standard Azerbaijan e-visa takes about three working days, and an urgent one a few hours. That still leaves time to buy the ticket after the approval, which we recommend. The name on the e-visa has to match the passport letter for letter, or the airline will not let you board.",
      ) },
      { title: "Arriving in Baku", text: text(
        "The airport is about 25 km from the centre. The airport bus runs to the 28 May metro station, and taxis booked in an app cost much less than the ones waiting at the door. In winter, pack for wind: Baku feels colder than the temperature suggests, and Shahdag is well below zero.",
        "If you stay more than 15 days, you have to be registered. Hotels do it for you. Our Baku tour covers the Old City, the Flame Towers and Gabala in five nights.",
      ) },
    ],
  },

  /* ---------------- Domestic ---------------- */
  "karachi-to-lahore": {
    cheapestMonths: "Outside Eid, long weekends and school holidays, fares stay moderate all year. Tuesday to Thursday flights are usually the cheapest.",
    intro: [
      "Karachi to Lahore is Pakistan's busiest domestic route, with many non-stop flights a day between Jinnah International (KHI) and Allama Iqbal International (LHE). The flight takes about an hour and 45 minutes. The train needs around 18 hours.",
      "PIA, Airblue, AirSial and Fly Jinnah compete on it. Serene Air, which many travellers remember, has not been flying since 2025.",
    ],
    sections: [
      { title: "Cheapest Karachi to Lahore flights", text: text(
        "The early-morning and late-night flights usually cost least, and Friday evening and Sunday evening the most. Book one to three weeks ahead. In the last days before Eid the price can be several times the normal fare, and the first cheap seats after Eid are on the third or fourth day.",
        "One-way tickets cost about half of a return here, so you can fly out with one airline and back with another.",
      ) },
      { title: "Checked bag or hand baggage only?", text: text(
        "The lowest fares may include only a small checked bag, or none. A second bag is cheaper when it is bought with the ticket than at the counter. If you are moving house or carrying wedding clothes, ask us for the total with the weight, not the starting fare.",
      ) },
      { title: "At the airport", text: text(
        "Adults need the original CNIC; a photo on the phone is not accepted. Children travel on their B-form. Arrive 90 minutes before a domestic flight, and two hours before in the evening, when Karachi's security queues are longest.",
        "Lahore's fog season runs from December to January, mainly at night and in the early morning. Choose a flight that lands between 11 am and 6 pm in those weeks.",
      ) },
    ],
  },
  "lahore-to-karachi": {
    cheapestMonths: "Outside Eid, long weekends and the December holidays, fares stay moderate. Midweek flights are usually the cheapest.",
    intro: [
      "Lahore to Karachi takes about an hour and 45 minutes by air, against a full day and night by train or road. PIA, Airblue, AirSial and Fly Jinnah share the route, with departures from early morning until around midnight.",
      "Business travellers fill the first flights on Monday and the last ones on Friday. Families travel at Eid, in the December holidays and for the winter wedding season, when Karachi's weather is at its best.",
    ],
    sections: [
      { title: "Same-day return from Lahore to Karachi", text: text(
        "A day trip works if you take the first flight out and one of the last ones back. Leave at least three hours between your final meeting and the return flight: Shahrah-e-Faisal is slow from 5 pm to 9 pm. Travel with hand baggage only and check in online, and you skip two queues.",
        "If your meetings run late, ask for a fare that can be changed. On the lowest ones, a missed flight means a new ticket.",
      ) },
      { title: "Fog in Lahore: how to avoid a lost day", text: text(
        "From mid-December to the end of January, dense fog can stop flights at Lahore for hours, mostly between midnight and 10 am. For a visa interview, an exam or an international connection in Karachi, fly the afternoon before. When an airline cancels because of fog, it usually moves you to another flight without a fee, but not always with a hotel.",
      ) },
      { title: "Connecting to an international flight in Karachi", text: text(
        "If your flight abroad is on a separate ticket, leave at least five hours. You have to collect your bags, walk to international departures and check in again, and the second airline does not wait. On one ticket the bags go through, and the airline is responsible for the connection.",
        "Bring your original CNIC, and the passport as well if you continue abroad.",
      ) },
    ],
  },
  "karachi-to-islamabad": {
    cheapestMonths: "Fares are usually lowest midweek from January to May and in September and October. Eid, the summer holidays and long weekends cost the most.",
    intro: [
      "Karachi to Islamabad is the long domestic route: almost 1,200 km, about two hours in the air. PIA, Airblue, AirSial and Fly Jinnah fly it non-stop several times a day.",
      "In summer many of the passengers are on their way to the mountains. Islamabad is the start of the road to Murree, Naran, Swat and Hunza, and the airport for flights to Skardu and Gilgit.",
    ],
    sections: [
      { title: "Flying to the north: Karachi to Skardu or Gilgit through Islamabad", text: text(
        "PIA also has direct Karachi to Skardu flights at times, but most people change in Islamabad. Do not book the mountain flight for the same day. Skardu and Gilgit flights leave in the morning, and the weather can cancel them, so spend a night in Islamabad or Rawalpindi first. Coming home, keep one spare day before your flight to Karachi.",
      ) },
      { title: "From Islamabad airport to the city", text: text(
        "The airport is near Fateh Jang, about 30 km from both Islamabad and Rawalpindi. A metro bus connects it with the city, and ride-hailing cars take 45 minutes to an hour. If you go straight to Peshawar, Abbottabad or Swat, the motorway starts close to the airport, so you do not have to enter the city at all.",
      ) },
      { title: "How to pay less on this route", text: text(
        "Compare the total, with the bag you need. Take a flight that lands before the evening rush. Avoid the first two days of the summer holidays and the last two before Eid, when Karachi's families travel to their home towns in Punjab and Khyber Pakhtunkhwa.",
        "Adults show the original CNIC and children the B-form. Reach the airport 90 minutes before departure.",
      ) },
    ],
  },
  "islamabad-to-karachi": {
    cheapestMonths: "Midweek flights outside Eid and the winter wedding season are usually cheapest. December is the dearest month to Karachi.",
    intro: [
      "Islamabad to Karachi takes about two hours, and four airlines fly it non-stop: PIA, Airblue, AirSial and Fly Jinnah. The first flights leave early enough for a full working day in Karachi.",
      "Government staff, bankers and company teams use the route all week. In winter, families from the north come for weddings and the sea, and December fares show it.",
    ],
    sections: [
      { title: "Which flight for a business day in Karachi?", text: text(
        "Take the first flight, and you are on I. I. Chundrigar Road or in Clifton before 11 am. For the way back, the flights after 8 pm give you time for the traffic. Between December and February the morning flight is a risk, because fog in Islamabad delays it: travel the evening before if the meeting cannot move.",
      ) },
      { title: "Travelling with family from Rawalpindi, Peshawar or Azad Kashmir", text: text(
        "The airport is easier to reach than it looks on the map. From Peshawar it is about an hour and a half by motorway, from Abbottabad about the same, and from Mirpur about two and a half hours. Choose a midday flight, so that nobody leaves home before dawn. Compare Peshawar too: Fly Jinnah, AirSial and PIA fly from there to Karachi.",
      ) },
      { title: "Karachi as a starting point for flights abroad", text: text(
        "Some international fares are lower from Karachi than from Islamabad, for example to Jeddah, Riyadh and Kuala Lumpur. Add the domestic ticket, the extra hours and the risk of a delay before you decide. We compare the two and tell you when it is worth it.",
        "Carry your original CNIC, and the passport if you continue abroad. Domestic counters close about 40 minutes before departure, so 90 minutes at the airport is a safe rule.",
      ) },
    ],
  },
  "islamabad-to-skardu": {
    cheapestMonths: "Seats cost least in early spring and late autumn. June to August is the dearest season and sells out weeks ahead.",
    extraFaqs: [{ q: "Are Skardu flights often cancelled?", a: "Flights into Skardu pass through the mountains and depend on clear weather, so delays and cancellations are more common than on other routes, above all outside summer. Keep a spare day in your plan and your phone on for airline updates." }],
    intro: [
      "The flight from Islamabad to Skardu replaces two days on the Karakoram Highway with about an hour in the air. It passes close to Nanga Parbat, and on a clear day it is one of the most beautiful flights anywhere.",
      "PIA operates the route from Islamabad International (ISB) to Skardu International (KDU), and other Pakistani airlines add flights in some seasons. From May to September seats go weeks ahead.",
    ],
    sections: [
      { title: "What happens when the Skardu flight is cancelled?", text: text(
        "The airport lies between high mountains and needs good visibility. When the weather closes it, the airline moves you to the next flight with free seats or refunds the ticket. In summer the next free seat may be days away, so have a second plan: a car and driver from Islamabad through Chilas takes about two days.",
        "If you book the whole trip with us, we arrange the car and move the hotel nights.",
      ) },
      { title: "Fly one way, drive the other", text: text(
        "Many travellers fly up and come back by road, or the reverse. You see the Indus gorge and Nanga Parbat from below, without driving the same road twice. In summer the road back can go over Babusar Pass and through Naran, which turns the return into part of the holiday.",
      ) },
      { title: "Tips for the flight", text: text(
        "- Ask for a window seat: left on the way up, right on the way back, for Nanga Parbat\n- Take the first flight of the day, because clouds build up later\n- Keep a jacket, medicines and one change of clothes in your hand bag\n- Carry your original CNIC, or the passport if you are a foreign national\n- Do not plan an international flight for the day you return",
        "Our six-day Skardu tour includes Shangrila, Shigar, Deosai and Khaplu, with this flight or by road.",
      ) },
    ],
  },
  "islamabad-to-gilgit": {
    cheapestMonths: "Early spring and November are usually cheapest. April, for the cherry blossom, and June to October are busy.",
    extraFaqs: [{ q: "Are Gilgit flights affected by weather?", a: "Yes. Gilgit flights need clear weather in the mountains, so delays and cancellations are common. Keep a spare day in your plan." }],
    intro: [
      "Gilgit is the airport for Hunza, Nagar and the upper Karakoram Highway. PIA flies there from Islamabad with small turboprop aircraft in a little over an hour, against 14 hours or more by road.",
      "The runway sits in a narrow valley, so only small planes can use it, and seats are few. In April, for the blossom, and from June to October, book as early as the schedule opens.",
    ],
    sections: [
      { title: "Islamabad to Hunza by air", text: text(
        "From Gilgit airport, Karimabad is about two hours by car along a good road, with the Rakaposhi viewpoint on the way. If you land by mid-morning, you can be at Baltit Fort the same afternoon. If you book the car with us, the driver follows the flight and knows when you are late.",
        "For Hunza, Gilgit is much closer than Skardu. For Deosai and Shigar, fly to Skardu instead.",
      ) },
      { title: "Small aircraft: baggage and seats", text: text(
        "The weight limit on this route is stricter than on jet flights, and extra bags may travel on a later flight. Pack in a soft bag, and keep cameras, medicines and a warm layer with you. Trekkers with tents and ropes should send the equipment by road a few days earlier.",
      ) },
      { title: "When the flight does not go", text: text(
        "Cloud over the pass cancels Gilgit flights in every season, and most often in winter and early spring. The airline offers the next flight with space or a refund. By road, the summer route over Babusar Pass takes about 13 to 14 hours, and the Karakoram Highway through Besham about 16 to 18, with a night in Chilas or Besham.",
        "Never plan an exam, a wedding or a flight abroad for the day after your return. Our Hunza tour keeps the last day light for this reason.",
      ) },
    ],
  },
  "karachi-to-quetta": {
    cheapestMonths: "Fares stay moderate for most of the year. Both Eids, the summer school holidays and the weeks of the apple and cherry season are busier.",
    intro: [
      "Karachi to Quetta is about an hour and 20 minutes by air. The road through Khuzdar is close to 700 km and takes ten hours or more, and the train does not run every day, so most people who can fly do.",
      "PIA, Fly Jinnah and AirSial fly the route from Jinnah International (KHI) to Quetta International (UET), and between them there is a flight on most days.",
    ],
    sections: [
      { title: "Choosing a flight to Quetta", text: text(
        "Daytime flights are the safe choice. Quetta lies at about 1,600 metres, and wind, snow and winter cloud delay evening arrivals more often. If you continue to Ziarat, Pishin, Chaman or Loralai, take a morning flight so that you finish the road in daylight.",
        "Fly Jinnah is often the cheapest without a bag. PIA and AirSial can be better value when you carry 20 kg.",
      ) },
      { title: "Weather, clothes and the best season", text: text(
        "Quetta is a summer escape from Karachi: May to September is mild, and the orchards of Ziarat and Hanna Urak are green. From December to February it drops well below zero at night, with snow in some weeks. Pack for a difference of 20 degrees between the two cities.",
      ) },
      { title: "Papers and practical advice", text: text(
        "Carry your original CNIC, because there are checks at the airport and on the roads outside the city. Foreign nationals need permission to travel in most of Balochistan, so ask before you book. Check the news and speak to your host before a road trip: some highways close at night or after an incident.",
        "There are also direct flights from Quetta to Sharjah, Dubai and Jeddah. If you live in Balochistan, ask us to price them before you fly abroad through Karachi.",
      ) },
    ],
  },
};
