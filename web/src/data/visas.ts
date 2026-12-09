/**
 * Visa pages: /visa/{slug}
 * fee and processing: fill in only with figures you have confirmed, with the
 * date in `checked`. While null, the page says "we confirm the current fee".
 * updated: the date the page's documents, steps and FAQs were last reviewed (YYYY-MM-DD). Shown on the page
 * as "Last updated" and used as the sitemap date, so change it only when the content really changes.
 */
export type Visa = {
  slug: string;
  country: string;
  label: string; // "Dubai (UAE) visit visa"
  titleName: string; // short name for the <title>: "{titleName} Visa for Pakistanis: Fee & Documents"
  image: string;
  region: "gulf" | "europe" | "asia" | "americas";
  summary: string;
  documents: string[];
  steps: string[];
  fee: string | null;
  processing: string | null;
  checked: string | null;
  updated: string;
  faqs: { q: string; a: string }[];
  tourSlug?: string;
};

const baseDocs = [
  "Passport valid for at least 6 months, with blank pages",
  "Copy of CNIC",
  "Recent passport-size photographs on a white background",
];

export const visas: Visa[] = [
  {
    slug: "dubai-visit-visa", titleName: "Dubai", country: "United Arab Emirates", label: "Dubai (UAE) visit visa", image: "/images/dubai.jpg", region: "gulf",
    summary: "UAE visit visas for Pakistani passport holders are issued electronically through a sponsor, such as a travel agency, hotel or relative in the UAE. We apply for you and send the e-visa on WhatsApp.",
    documents: [...baseDocs, "Confirmed return ticket", "Hotel booking or host's address in the UAE", "Bank statement (we tell you if it is needed for your case)"],
    steps: ["Send us scans of your documents on WhatsApp", "We check them and submit the application", "You pay the visa fee at our office or by bank transfer", "We send the e-visa to you by WhatsApp and email"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "dubai",
    faqs: [
      { q: "Can I get a UAE visa on arrival with a Pakistani passport?", a: "Generally no. Pakistani passport holders need their visa approved before they fly. Ask us about any exceptions that may apply to you." },
      { q: "Is the visa issued on paper?", a: "No, it is an electronic visa. Print a copy or keep it on your phone for the airline and immigration." },
      { q: "Do I need the Protector of Emigrants stamp?", a: "Only for employment visas. Visit visa holders do not need it." },
    ],
  },
  {
    slug: "saudi-visit-visa", titleName: "Saudi Visit & Umrah", country: "Saudi Arabia", label: "Saudi Arabia visit & Umrah visa", image: "/images/umrah.jpg", region: "gulf",
    summary: "We arrange Saudi Umrah visas as part of our Umrah packages, and advise on family and other visit visas. Saudi visa rules change often, so we confirm the current options for your passport before you pay.",
    documents: [...baseDocs, "Meningitis (ACYW) vaccination certificate for Umrah", "Marriage certificate or family registration (FRC) when travelling as a family"],
    steps: ["Tell us your travel month and who is travelling", "We confirm the visa type and current requirements", "Send documents on WhatsApp and pay at the office or by bank transfer", "We send your visa with your hotel vouchers and tickets"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [
      { q: "Can women perform Umrah without a mahram?", a: "Saudi rules for women travelling without a mahram have changed in recent years. We confirm the current rule for your age and group when you book." },
      { q: "Is the Umrah visa included in your packages?", a: "Yes. Our Umrah packages include the visa, along with hotels and transport as listed in your quote." },
    ],
  },
  {
    slug: "uk-visit-visa", titleName: "UK", country: "United Kingdom", label: "UK visit visa", image: "/images/uk.jpg", region: "europe",
    summary: "UK Standard Visitor visas are applied for online, with biometrics at the visa application centre. Our consultancy team prepares and reviews your file so it is complete and consistent before you submit.",
    documents: [...baseDocs, "Bank statements for the last 6 months", "Employment letter or business registration, with salary slips or tax returns", "Invitation letter and the host's documents if visiting family", "Previous passports and travel history"],
    steps: ["Free first review of your situation on WhatsApp or at the office", "We prepare a checklist for your case", "We fill in the online form and book your biometrics appointment", "You attend biometrics; we track the decision"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [
      { q: "Can you guarantee a UK visa?", a: "No one can. The decision is made by UK Visas and Immigration. We make sure your application is complete and well presented." },
      { q: "When should I apply?", a: "Apply at least two to three months before you travel, and earlier for summer, when appointments are busy." },
    ],
  },
  {
    slug: "schengen-visa", titleName: "Schengen", country: "Schengen area", label: "Schengen (Europe) visa", image: "/images/europe.jpg", region: "europe",
    summary: "A Schengen visa lets you visit most of Europe on one visa. You apply to the country where you will spend the most time. We prepare your file, itinerary and bookings to match.",
    documents: [...baseDocs, "Bank statements for the last 6 months", "Travel insurance covering the whole trip", "Flight reservation and hotel bookings for every night", "Employment or business documents", "Day-by-day travel plan"],
    steps: ["We help you choose the right embassy for your trip", "We prepare the itinerary, bookings and insurance", "We book your appointment", "You attend the appointment; we track the decision"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [
      { q: "Which country should I apply to?", a: "The country where you will spend the most nights. If equal, the country you enter first." },
      { q: "Is travel insurance required?", a: "Yes. Schengen visas require travel medical insurance for the whole stay. We can arrange it." },
    ],
  },
  {
    slug: "turkey-visit-visa", titleName: "Turkey", country: "Turkey", label: "Turkey visit visa", image: "/images/turkey.jpg", region: "europe",
    summary: "Most Pakistani travellers need a Turkey visa before travel. Some holders of valid visas or residence permits from certain countries can apply online for an e-visa. We check which route applies to you.",
    documents: [...baseDocs, "Bank statements", "Hotel bookings and return ticket", "Employment or business documents"],
    steps: ["Tell us if you hold any valid US, UK or Schengen visa", "We confirm e-visa or sticker visa", "We prepare and submit your application", "We send your visa and can add flights and hotels"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "turkey",
    faqs: [{ q: "Can I get a Turkey e-visa?", a: "Only if you meet the e-visa conditions for Pakistani citizens, which usually depend on holding certain valid visas or residence permits. We check this for you." }],
  },
  {
    slug: "malaysia-visit-visa", titleName: "Malaysia", country: "Malaysia", label: "Malaysia visit visa", image: "/images/malaysia.jpg", region: "asia",
    summary: "Pakistani passport holders apply for a Malaysia visa online before travel. We prepare and submit the application and send you the approval.",
    documents: [...baseDocs, "Confirmed return ticket", "Hotel booking", "Bank statement"],
    steps: ["Send us scans on WhatsApp", "We submit the online application", "Pay the fee at our office or by bank transfer", "We send your visa approval"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "malaysia",
    faqs: [{ q: "Is the Malaysia visa electronic?", a: "Yes, it is applied for online. Carry a printed copy when you travel." }],
  },
  {
    slug: "thailand-visit-visa", titleName: "Thailand", country: "Thailand", label: "Thailand visit visa", image: "/images/thailand.jpg", region: "asia",
    summary: "Pakistani passport holders need a Thailand tourist visa before travel. We prepare your application and bookings to match.",
    documents: [...baseDocs, "Bank statements for the last 6 months", "Return ticket and hotel bookings", "Employment or business documents"],
    steps: ["Send us your documents", "We prepare and submit the application", "Pay the fee at our office or by bank transfer", "We send your visa and travel plan"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "thailand",
    faqs: [{ q: "How early should I apply?", a: "Apply at least three to four weeks before travel. We tell you the current processing time when you contact us." }],
  },
  {
    slug: "azerbaijan-visit-visa", titleName: "Azerbaijan", country: "Azerbaijan", label: "Azerbaijan (Baku) e-visa", image: "", region: "asia",
    summary: "Azerbaijan offers an online e-visa that suits short holidays to Baku and Gabala. We apply for you and can add flights, hotels and tours.",
    documents: ["Passport valid for at least 6 months", "Passport-size photo", "Hotel booking and return ticket"],
    steps: ["Send us a passport scan", "We apply online", "Pay the fee", "We send your e-visa"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "baku",
    faqs: [{ q: "Is the Azerbaijan visa available online?", a: "Yes, Azerbaijan issues e-visas online. We confirm current eligibility and fees when you contact us." }],
  },
  {
    slug: "singapore-visit-visa", titleName: "Singapore", country: "Singapore", label: "Singapore visit visa", image: "/images/singapore.jpg", region: "asia",
    summary: "Singapore visas for Pakistani citizens are submitted through an authorised agent. We prepare your documents and track the application.",
    documents: [...baseDocs, "Bank statement", "Return ticket and hotel booking", "Employment or business documents"],
    steps: ["Send us your documents", "We check and submit", "Pay the fee", "We send your e-visa"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "singapore",
    faqs: [{ q: "Can I combine Singapore with Malaysia?", a: "Yes. Many travellers visit both on one trip. You need a separate visa for each country; we can arrange both." }],
  },
  {
    slug: "uzbekistan-visit-visa", titleName: "Uzbekistan", country: "Uzbekistan", label: "Uzbekistan visit visa", image: "/images/uzbekistan.jpg", region: "asia",
    summary: "Uzbekistan is popular for Islamic heritage tours to Samarkand and Bukhara. We arrange the visa together with your tour.",
    documents: ["Passport valid for at least 6 months", "Passport-size photo", "Hotel bookings and return ticket"],
    steps: ["Choose your tour dates", "Send us a passport scan", "We apply for your visa", "We send your visa and tour plan"],
    fee: null, processing: null, checked: null, updated: "2026-11-29", tourSlug: "uzbekistan",
    faqs: [{ q: "Can I visit Imam Bukhari's mausoleum?", a: "Yes. It is near Samarkand and is included in our Uzbekistan Islamic heritage tours." }],
  },
  {
    slug: "canada-visit-visa", titleName: "Canada", country: "Canada", label: "Canada visit visa", image: "/images/canada.jpg", region: "americas",
    summary: "Canada visitor visas are applied for online, with biometrics. Our consultancy team helps you build a complete, consistent file.",
    documents: [...baseDocs, "Bank statements and proof of funds", "Employment or business documents", "Invitation letter if visiting family", "Travel history"],
    steps: ["Free first review of your case", "Checklist for your situation", "We prepare and submit the online application", "Biometrics and decision tracking"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [{ q: "How long does a Canada visa take?", a: "Processing times change often. We check the current official estimate for Pakistan when you apply." }],
  },
  {
    slug: "australia-visit-visa", titleName: "Australia", country: "Australia", label: "Australia visit visa", image: "/images/australia.jpg", region: "asia",
    summary: "Australia visitor visas are applied for online. We help you prepare a complete file with strong supporting documents.",
    documents: [...baseDocs, "Bank statements and proof of funds", "Employment or business documents", "Travel history"],
    steps: ["Review your case", "Prepare documents", "Submit online", "Track the decision"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [{ q: "Do I need health checks?", a: "Sometimes, depending on your case and length of stay. The immigration department tells you after you apply." }],
  },
  {
    slug: "japan-visit-visa", titleName: "Japan", country: "Japan", label: "Japan visit visa", image: "/images/japan.jpg", region: "asia",
    summary: "Japan tourist visas for Pakistani citizens need a detailed itinerary and supporting documents. We prepare the file for you.",
    documents: [...baseDocs, "Bank statements", "Day-by-day itinerary", "Hotel and flight reservations", "Employment or business documents"],
    steps: ["Plan your itinerary with us", "Prepare documents", "Submit the application", "Collect your visa"],
    fee: null, processing: null, checked: null, updated: "2026-11-29",
    faqs: [{ q: "Do I need to book hotels before applying?", a: "You need reservations for your stay. We make reservations that match your itinerary." }],
  },
];

export const visaBySlug = (slug: string) => visas.find((v) => v.slug === slug);
