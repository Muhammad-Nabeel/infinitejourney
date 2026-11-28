import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "../i18n";
import en, { type Dictionary } from "./en";
import ur from "./ur";

const dictionaries: Record<Locale, Dictionary> = { en, ur };

/** Current locale from the URL (server only). */
export async function getLocale(): Promise<Locale> {
  const l = await lang();
  if (!l || !hasLocale(l)) notFound();
  return l;
}

/** Dictionary for the current page (server only). */
export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()];
}

export type { Dictionary };
