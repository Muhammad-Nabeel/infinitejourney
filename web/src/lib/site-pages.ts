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
  policies: Record<string, { title: string; description: string; body: string; /** YYYY-MM-DD */ updated: string }>;
};

/** Date the policy drafts were written; changes by itself when admin edits a policy's text. */
const POLICIES_UPDATED = "2026-11-29";

export const defaultSitePages: SitePages = {
  about: {
    story: [
      "{brand} arranges domestic and international air tickets, visit visas, hotel bookings, Umrah packages and tailor-made tours. Our team works from our office at {address}, and stays with you on WhatsApp from your first question until you are home.",
      "We keep things simple: a written quote with the price per person and what is included, payment at our office or by bank transfer, and documents shared on WhatsApp rather than uploaded to a website.",
    ].join("\n\n"),
    directors: [...site.directors],
    photos: [
      { src: "/images/office.jpg", alt: "Infinite Journey office in DHA Lahore" },
      { src: "/images/office-day.jpg", alt: "Infinite Journey team at the office" },
    ],
  },
  contact: { heading: "Contact Infinite Journey", replyPromise: site.replyPromise },
  policies: Object.fromEntries(
    policies.map((p: Policy) => [p.slug, { title: p.title, description: p.description, body: blocksToText(p.body), updated: POLICIES_UPDATED }]),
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
