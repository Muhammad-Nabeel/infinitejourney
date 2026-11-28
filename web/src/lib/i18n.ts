export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

export const dir = (locale: Locale) => (locale === "ur" ? "rtl" : "ltr");

/**
 * Public URL for a path. English lives at the root (/umrah-packages),
 * Urdu under /ur (/ur/umrah-packages). The proxy maps root URLs to /en internally.
 */
export function href(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return clean;
  return clean === "/" ? "/ur" : `/ur${clean}`;
}
