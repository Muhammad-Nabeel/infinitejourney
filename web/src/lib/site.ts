/**
 * Business settings in one place. Staff: edit this file (or move it to the CMS)
 * when a number, address or licence changes. Every page reads from here.
 *
 * Rule from the plan: show only facts you can prove. Anything left empty
 * (licences, Google rating, stats) is hidden on the site until you fill it in.
 */
export const site = {
  name: "Infinite Journey",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://infinitejourney.com.pk",

  /*
   * phone, whatsapp, email, address, mapEmbedQuery, hours and social below are DEFAULTS only. The live values are
   * edited in Admin → Settings → Contact Details (Supabase site_settings row 'contact'); read them with getContact()
   * from src/lib/contact.ts, never from here. These are used until that is saved once, or when Supabase is not connected.
   */
  phoneDisplay: "03 111 147 247",
  phoneE164: "+923111147247",
  whatsapp: "923111147247", // digits only, for wa.me links
  email: "info@infinitejourney.com.pk",
  address: {
    street: "Plaza 8N, Sector N, DHA Phase 1 Commercial",
    city: "Lahore",
    region: "Punjab",
    country: "PK",
  },
  mapEmbedQuery: "Sector N, DHA Phase 1, Lahore",
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "10:00",
    closes: "19:00",
    display: "Monday to Saturday, 10:00 AM to 7:00 PM. Sunday closed.",
  },
  /** Reply promise shown next to every enquiry form. Keep to it. */
  replyPromise: "We reply within 2 hours during office hours.",
  directors: ["Rana Touseef Ahmad", "Awais Ahmad"],
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61581120299076",
    instagram: "https://www.instagram.com/infinite__.journey/",
    linkedin: "https://www.linkedin.com/company/infinite-journey/",
  },

  /*
   * licences, stats, bankAccount and currency below are DEFAULTS only. The live values are edited in
   * Admin → Settings → Business Details (Supabase table site_settings, see src/lib/business.ts);
   * these are used until that is saved once, or when Supabase is not connected.
   */

  /**
   * Licences and registrations. Add ONLY ones you hold, with the real number.
   * Example: { name: "DTS Licence", number: "1234" }
   * Empty list = the licence row is hidden.
   */
  licences: [] as { name: string; number: string }[],

  /**
   * Proof numbers for the trust strip. These came from the old website's
   * counters. Confirm each one before launch, or set it to null to hide it.
   */
  stats: {
    foundedYear: null as number | null, // founded May 2025; hidden: it does not fit the "Talk to an adviser" box
    travellersServed: null as number | null, // hidden until management confirms a real count
    toursPlanned: null as number | null, // hidden until confirmed
    visaSuccessPercent: null as number | null, // hidden until confirmed
  },

  /**
   * Company bank account, shown on the Contact page ONLY (plan rule).
   * Example: { bank: "Meezan Bank", title: "Infinite Journey", account: "0000000000", iban: "PK00MEZN0000000000000000" }
   */
  bankAccount: null as null | { bank: string; title: string; account: string; iban: string },

  /** Google rating: filled live by the reviews widget when the API key is set. */
  googleReviewsUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL ?? "",

  /** Currency rates for the PKR/GBP/AED/SAR switch: PKR per 1 unit. Staff update weekly. */
  currency: {
    updated: "",
    rates: { GBP: null, AED: null, SAR: null } as Record<"GBP" | "AED" | "SAR", number | null>,
  },
} as const;
