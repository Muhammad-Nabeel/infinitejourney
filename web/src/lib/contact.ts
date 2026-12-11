import "server-only";
import { defaultContact, type Contact } from "./contact-info";
import { readSetting, settingTag, writeSetting } from "./site-settings";

export const contactTag = settingTag("contact");

/** Saved contact details over the code defaults; the defaults when nothing is saved or Supabase is down. */
export async function getContact({ fresh = false } = {}): Promise<Contact> {
  const saved = await readSetting<Contact>("contact", { fresh });
  return { ...defaultContact, ...(saved ?? {}) };
}

export const saveContact = (value: Contact) => writeSetting("contact", value);
