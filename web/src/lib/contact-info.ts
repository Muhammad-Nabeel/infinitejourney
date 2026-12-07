import { site } from "./site";

/*
 * Contact details: phone, WhatsApp, email, address, hours, social links.
 * Edited in Admin → Settings → Contact Details (Supabase site_settings row 'contact', read in contact.ts).
 * This file holds the type, the code defaults (from site.ts) and helpers safe for server and browser.
 */

export const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type WeekDay = (typeof weekDays)[number];

export type Contact = {
  phoneDisplay: string;
  /** International format for tel: links and schema, e.g. +923111147247. */
  phoneE164: string;
  /** Digits only, country code first, for wa.me links, e.g. 923111147247. */
  whatsapp: string;
  email: string;
  address: { street: string; city: string; region: string; country: string };
  /** What Google Maps searches for in the map on Contact and About. */
  mapQuery: string;
  hours: { days: WeekDay[]; opens: string; closes: string; display: string };
  /** Empty = icon hidden. */
  social: { facebook: string; instagram: string; linkedin: string };
};

export const defaultContact: Contact = {
  phoneDisplay: site.phoneDisplay,
  phoneE164: site.phoneE164,
  whatsapp: site.whatsapp,
  email: site.email,
  address: { ...site.address },
  mapQuery: site.mapEmbedQuery,
  hours: { ...site.hours, days: [...site.hours.days] },
  social: { ...site.social },
};

export const fullAddress = (c: Contact) => [c.address.street, c.address.city].filter(Boolean).join(", ");

export const mapEmbedSrc = (c: Contact) => `https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery || fullAddress(c))}&output=embed`;

/**
 * Any way staff type a Pakistani number ("0311 1147247", "+92 311-1147247", "00923111147247")
 * becomes the digits wa.me needs ("923111147247"). Returns "" when it does not look like a phone number.
 */
export function toWhatsAppDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `92${d.slice(1)}`;
  return d.length >= 10 && d.length <= 15 ? d : "";
}

/** The WhatsApp number as people read it: the phone's display form when WhatsApp is on the same number. */
export const whatsappDisplay = (c: Contact) => (c.phoneE164.replace(/\D/g, "") === c.whatsapp ? c.phoneDisplay : `+${c.whatsapp}`);
