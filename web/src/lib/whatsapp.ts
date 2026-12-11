import { site } from "./site";

/**
 * wa.me link with the message already typed. `number` is the WhatsApp number in digits
 * (Contact.whatsapp): server code passes getContact().whatsapp, browser code uses useWaLink().
 */
export function waLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Turns a details object into readable WhatsApp lines, skipping empty values. */
export function waMessage(intro: string, details: Record<string, string | number | undefined | null>, page?: string): string {
  const lines = Object.entries(details)
    .filter(([, v]) => v !== undefined && v !== null && `${v}`.trim() !== "")
    .map(([k, v]) => `${k}: ${v}`);
  if (page) lines.push(`(Sent from ${site.url.replace(/^https?:\/\//, "")}${page})`);
  return [intro, ...lines].join("\n");
}
