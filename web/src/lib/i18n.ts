export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/**
 * Urdu pages whose main content is really translated (locale-free paths, e.g. "/umrah-packages").
 * Until a path is listed here its /ur version is noindex, has no "ur" hreflang and stays out of the sitemap,
 * so Google never sees English content twice under two URLs. Add a path once its Urdu text is live.
 */
export const translatedToUrdu: readonly string[] = [];

/** True when the page exists as a real translation in this locale (English always does). */
export const isTranslated = (locale: Locale, path: string) => locale === "en" || translatedToUrdu.includes(path);

export const dir =(locale: Locale) => (locale === "ur" ? "rtl" : "ltr");

/**
 * Public URL for a path. English lives at the root (/umrah-packages),
 * Urdu under /ur (/ur/umrah-packages). The proxy maps root URLs to /en internally.
 */
export function href(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return clean;
  return clean === "/" ? "/ur" : `/ur${clean}`;
}
