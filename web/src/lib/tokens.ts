import { site } from "./site";
import { fullAddress, type Contact } from "./contact-info";

/** Placeholders staff can write in admin text; filled from Contact Details when the page is built. */
export const tokenHelp = "{brand}, {phone}, {email}, {address}, {street}, {city}, {hours}, {replyPromise}";

export function fillTokens(text: string, c: Contact, replyPromise: string) {
  return text
    .replaceAll("{brand}", site.name)
    .replaceAll("{phone}", c.phoneDisplay)
    .replaceAll("{email}", c.email)
    .replaceAll("{address}", fullAddress(c))
    .replaceAll("{street}", c.address.street)
    .replaceAll("{city}", c.address.city)
    .replaceAll("{hours}", c.hours.display)
    .replaceAll("{replyPromise}", replyPromise);
}
