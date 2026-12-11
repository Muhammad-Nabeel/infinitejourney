"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { isImageRef } from "@/lib/image-ref";
import { seasonYear } from "@/lib/seo";
import { fillSeo, openingHoursPattern, seoLimits, seoPages, type SeoKey } from "@/lib/seo-copy";
import { getSeo, saveSeo, seoTag, type Organization, type SeoSettings } from "@/lib/seo-settings";
import { getContact } from "@/lib/contact";
import { fullAddress } from "@/lib/contact-info";

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();

/** `sitePage` set = the form is the SEO card in Admin → Site Pages (About, Contact): go back there. */
function back(anchor: string, msg: { ok?: string; error?: string }, sitePage = ""): never {
  if (sitePage) redirect(`/admin/site-pages?${new URLSearchParams({ page: sitePage, ...msg })}#${anchor}`);
  redirect(`/admin/seo?${new URLSearchParams(msg)}#${anchor}`);
}

async function store(value: SeoSettings, anchor: string, ok: string, sitePage = "") {
  try {
    await saveSeo(value);
  } catch (e) {
    back(anchor, { error: (e as Error).message }, sitePage);
  }
  updateTag(seoTag);
  revalidatePath("/", "layout");
  back(anchor, { ok }, sitePage);
}

/** Site Pages sections that carry an SEO card, and the SEO key each one edits. */
const sitePageSeo: Record<string, SeoKey> = { about: "about", contact: "contact" };

/** Title and description of one page. Both empty = back to the defaults. */
export async function savePageSeo(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as SeoKey;
  const from = sitePageSeo[str(fd, "from")] === key ? str(fd, "from") : "";
  const page = seoPages.find((p) => p.key === key);
  if (!page) back("top", { error: "Unknown page." }, from);
  const anchor = `seo-${key}`;
  const title = str(fd, "title");
  const description = str(fd, "description");

  // Check the text as visitors will see it, with {year}, {phone} and {address} filled in.
  const contact = await getContact({ fresh: true });
  const tokens = { year: seasonYear(), phone: contact.phoneDisplay, address: fullAddress(contact) };
  const t = fillSeo(title, tokens);
  const d = fillSeo(description, tokens);
  if (t.length > seoLimits.title) back(anchor, { error: `${page.label}: title is ${t.length} characters; keep it to ${seoLimits.title} or fewer.` }, from);
  if (d && (d.length < seoLimits.descriptionMin || d.length > seoLimits.descriptionMax))
    back(anchor, { error: `${page.label}: description is ${d.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.` }, from);

  const seo = await getSeo({ fresh: true });
  const pages = { ...seo.pages };
  if (title || description) pages[key] = { title, description };
  else delete pages[key];
  await store(
    { ...seo, pages },
    anchor,
    title || description ? `${page.label}: SEO title and description saved.` : `${page.label}: back to the default SEO title and description.`,
    from,
  );
}

export type SeoSaveResult = { ok: true; seo: SeoSettings; message: string } | { ok: false; error: string };

const text = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const lines = (v: unknown) => (Array.isArray(v) ? v.map((x) => text(x, 500)).filter(Boolean) : []);
const isHttps = (v: string) => /^https:\/\/\S+$/i.test(v);

/**
 * Saves the whole Admin → SEO page at once, as on EasyTrip: every page's title and description,
 * the share image and the business profile. Returns the saved values, or what to fix.
 */
export async function saveSeoSettings(input: unknown): Promise<SeoSaveResult> {
  await requireAdmin();
  const v = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawPages = (v.pages && typeof v.pages === "object" ? v.pages : {}) as Record<string, { title?: unknown; description?: unknown }>;
  const o = (v.organization && typeof v.organization === "object" ? v.organization : {}) as Record<string, unknown>;

  // Titles and descriptions, checked as visitors will see them, with {year}, {phone} and {address} filled in.
  const contact = await getContact({ fresh: true });
  const tokens = { year: seasonYear(), phone: contact.phoneDisplay, address: fullAddress(contact) };
  const pages: SeoSettings["pages"] = {};
  for (const p of seoPages) {
    const title = text(rawPages[p.key]?.title, 200);
    const description = text(rawPages[p.key]?.description, 400);
    const t = fillSeo(title, tokens);
    const d = fillSeo(description, tokens);
    if (t.length > seoLimits.title) return { ok: false, error: `${p.label}: title is ${t.length} characters; keep it to ${seoLimits.title} or fewer.` };
    if (d && (d.length < seoLimits.descriptionMin || d.length > seoLimits.descriptionMax))
      return { ok: false, error: `${p.label}: description is ${d.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.` };
    if (title || description) pages[p.key] = { title, description };
  }

  const shareImage = text(v.shareImage, 500);
  if (shareImage && !isImageRef(shareImage)) return { ok: false, error: "Share image must be a path like /images/logo-og.jpg or a full https:// link." };

  const org: Organization = {
    legalName: text(o.legalName, 150),
    logoUrl: text(o.logoUrl, 500),
    telephone: text(o.telephone, 40),
    email: text(o.email, 150),
    sameAs: [...new Set(lines(o.sameAs))].slice(0, 10),
    streetAddress: text(o.streetAddress, 200),
    addressLocality: text(o.addressLocality, 80),
    addressRegion: text(o.addressRegion, 80),
    postalCode: text(o.postalCode, 20),
    addressCountry: text(o.addressCountry, 2).toUpperCase(),
    latitude: text(o.latitude, 20),
    longitude: text(o.longitude, 20),
    openingHours: lines(o.openingHours).slice(0, 7),
    priceRange: text(o.priceRange, 40),
    mapUrl: text(o.mapUrl, 500),
  };
  if (org.logoUrl && !isImageRef(org.logoUrl)) return { ok: false, error: "Logo must be a path like /images/logo-og.jpg or a full https:// link." };
  if (org.telephone && !/^\+?[\d\s()-]{7,}$/.test(org.telephone)) return { ok: false, error: "Phone: use digits with the country code, e.g. +92 311 1147247." };
  if (org.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(org.email)) return { ok: false, error: "Email does not look like an email address." };
  if (org.addressCountry && !/^[A-Z]{2}$/.test(org.addressCountry)) return { ok: false, error: "Country code is 2 letters, e.g. PK." };
  if (Boolean(org.latitude) !== Boolean(org.longitude)) return { ok: false, error: "Enter both latitude and longitude, or neither." };
  if (org.latitude) {
    const lat = Number(org.latitude);
    const lng = Number(org.longitude);
    if (!(Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180))
      return { ok: false, error: "Latitude is −90 to 90 and longitude −180 to 180, e.g. 31.4794 and 74.4022." };
  }
  if (org.mapUrl && !isHttps(org.mapUrl)) return { ok: false, error: "Google Maps link must start with https://." };
  const badHours = org.openingHours.find((r) => !openingHoursPattern.test(r));
  if (badHours) return { ok: false, error: `Opening hours "${badHours}" is not valid. Use the format Mo-Sa 10:00-19:00.` };
  const badProfile = org.sameAs.find((u) => !isHttps(u));
  if (badProfile) return { ok: false, error: `Profile link "${badProfile}" must start with https://.` };

  const value: SeoSettings = { pages, shareImage, organization: org };
  try {
    await saveSeo(value);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  updateTag(seoTag);
  revalidatePath("/", "layout");
  return { ok: true, seo: await getSeo({ fresh: true }), message: "SEO settings saved. Changes appear on the live site straight away." };
}
