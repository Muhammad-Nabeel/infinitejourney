/*
 * Rules for Admin → Blog, shared by the form (live hints) and the save action (the real check).
 * No server-only imports, so the browser can use them.
 */

export const blogLimits = {
  slug: 80,
  title: 150,
  excerpt: 300,
  coverAlt: 150,
  author: 80,
  authorBio: 600,
  tags: 12,
  tag: 40,
  content: 200_000,
} as const;

/** lowercase-words-with-single-hyphens */
export const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** An address from a title: "Umrah in Ramadan: 10 Tips!" → "umrah-in-ramadan-10-tips". */
export function slugify(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= blogLimits.slug) return slug;
  // Cut at a word, not in the middle of one.
  return slug.slice(0, blogLimits.slug + 1).replace(/-[^-]*$/, "");
}

/** Today in Pakistan as YYYY-MM-DD: the date staff see on their calendar, whatever the server's time zone. */
export const todayPk = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** "Umrah, Makkah ,umrah" → ["umrah", "makkah"]: trimmed, lowercase, no repeats, at most `blogLimits.tags`. */
export function parseTags(value: string | string[]): string[] {
  const list = Array.isArray(value) ? value : value.split(",");
  const tags = list.map((t) => `${t}`.trim().replace(/\s+/g, " ").toLowerCase().slice(0, blogLimits.tag)).filter(Boolean);
  return [...new Set(tags)].slice(0, blogLimits.tags);
}
