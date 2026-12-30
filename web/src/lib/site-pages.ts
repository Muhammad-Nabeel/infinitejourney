import "server-only";
import { policies, type Policy } from "@/data/policies";
import { site } from "./site";
import { blocksToText } from "./plain-text";
import { readSetting, settingTag, writeSetting } from "./site-settings";

/*
 * Text of the About and Contact pages and the policies, edited in Admin → Page Content → Site pages
 * (Supabase site_settings row 'site_pages'). The values below are the defaults until a section is saved once.
 * Long text uses the plain format in plain-text.ts and may contain {brand}, {phone}, {address}… (tokens.ts).
 */

export type PolicySlug = (typeof policies)[number]["slug"];

export type SitePages = {
  about: {
    story: string;
    directors: string[];
    photos: { src: string; alt: string }[];
  };
  contact: {
    heading: string;
    /** Shown on the Contact page and next to every enquiry form. Keep to it. */
    replyPromise: string;
  };
  policies: Record<
    string,
    {
      /** The H1 and breadcrumb visitors see. */
      title: string;
      /** The <title> Google shows. Empty or missing (saved before it existed) = the heading. */
      seoTitle?: string;
      /** Meta description, for Google only. */
      description: string;
      body: string;
      /** YYYY-MM-DD */
      updated: string;
    }
  >;
};

/** Date the policy drafts were written; changes by itself when admin edits a policy's text. */
const POLICIES_UPDATED = "2026-11-29";
/** Policies whose default text changed later. */
const POLICY_REVISED: Record<string, string> = { "privacy-policy": "2026-12-27", "terms-and-conditions": "2026-12-30", "cookie-policy": "2026-12-30" };

export const defaultSitePages: SitePages = {
  about: {
    story: [
      "{brand} is a travel agency in {city} that arranges customized Umrah packages, domestic and international air tickets, visit visas, travel insurance, hotel bookings and tour packages for travellers from Pakistan. Our team works from our office at {address}.",
      "Every booking has one named adviser. The same person answers your first question, sends your quote, books your trip and stays with you on WhatsApp until you are home, so you never have to explain your plans twice.",
      "## How we work",
      [
        "- A written quote before you pay, with the price per person, the room sharing and everything that is included.",
        "- Payment at our office or by bank transfer to the company account. We never take card details on the website or ask you to pay into a personal account.",
        "- Passport and CNIC copies shared with your adviser on WhatsApp or at the office, never uploaded to a website form.",
        "- Tickets, hotel vouchers and visas sent to you on WhatsApp and email.",
      ].join("\n"),
      "## Straight answers on visas",
      "Visa decisions are made by embassies and the Saudi authorities, not by travel agents. We tell you the documents and requirements up front and prepare a complete, consistent application, but we never promise an approval.",
    ].join("\n\n"),
    directors: [...site.directors],
    photos: [
      { src: "/images/office.jpg", alt: "Infinite Journey travel agency office in DHA Phase 1, Lahore" },
      { src: "/images/office-day.jpg", alt: "Infinite Journey travel advisers at the DHA Lahore office" },
    ],
  },
  contact: { heading: "Contact Infinite Journey in DHA Lahore", replyPromise: site.replyPromise },
  policies: Object.fromEntries(
    policies.map((p: Policy) => [p.slug, { title: p.title, description: p.description, body: blocksToText(p.body), updated: POLICY_REVISED[p.slug] ?? POLICIES_UPDATED }]),
  ),
};

export const sitePagesTag = settingTag("site_pages");

/** Each saved section (about, contact, one policy) replaces its default as a whole. */
export async function getSitePages({ fresh = false } = {}): Promise<SitePages> {
  const saved = (await readSetting<SitePages>("site_pages", { fresh })) ?? {};
  return {
    about: saved.about ?? defaultSitePages.about,
    contact: saved.contact ?? defaultSitePages.contact,
    policies: { ...defaultSitePages.policies, ...(saved.policies ?? {}) },
  };
}

export const getReplyPromise = async () => (await getSitePages()).contact.replyPromise;

export const saveSitePages = (value: SitePages) => writeSetting("site_pages", value);
