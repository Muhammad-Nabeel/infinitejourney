"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { isImageRef } from "@/lib/image-ref";
import { seasonYear } from "@/lib/seo";
import { fillSeo, seoLimits, seoPages, type SeoKey } from "@/lib/seo-copy";
import { getSeo, saveSeo, seoTag, type SeoSettings } from "@/lib/seo-settings";
import { getContact } from "@/lib/contact";
import { fullAddress } from "@/lib/contact-info";

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();

function back(anchor: string, msg: { ok?: string; error?: string }): never {
  redirect(`/admin/seo?${new URLSearchParams(msg)}#${anchor}`);
}

async function store(value: SeoSettings, anchor: string, ok: string) {
  try {
    await saveSeo(value);
  } catch (e) {
    back(anchor, { error: (e as Error).message });
  }
  updateTag(seoTag);
  revalidatePath("/", "layout");
  back(anchor, { ok });
}

/** Title and description of one page. Both empty = back to the defaults. */
export async function savePageSeo(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as SeoKey;
  const page = seoPages.find((p) => p.key === key);
  if (!page) back("top", { error: "Unknown page." });
  const anchor = `seo-${key}`;
  const title = str(fd, "title");
  const description = str(fd, "description");

  // Check the text as visitors will see it, with {year}, {phone} and {address} filled in.
  const contact = await getContact({ fresh: true });
  const tokens = { year: seasonYear(), phone: contact.phoneDisplay, address: fullAddress(contact) };
  const t = fillSeo(title, tokens);
  const d = fillSeo(description, tokens);
  if (t.length > seoLimits.title) back(anchor, { error: `${page.label}: title is ${t.length} characters; keep it to ${seoLimits.title} or fewer.` });
  if (d && (d.length < seoLimits.descriptionMin || d.length > seoLimits.descriptionMax))
    back(anchor, { error: `${page.label}: description is ${d.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.` });

  const seo = await getSeo({ fresh: true });
  const pages = { ...seo.pages };
  if (title || description) pages[key] = { title, description };
  else delete pages[key];
  await store({ ...seo, pages }, anchor, title || description ? `${page.label}: title and description saved.` : `${page.label}: back to the default title and description.`);
}

export async function saveSiteSeo(fd: FormData) {
  await requireAdmin();
  const shareImage = str(fd, "shareImage");
  const organization = { legalName: str(fd, "legalName"), latitude: str(fd, "latitude"), longitude: str(fd, "longitude") };
  if (shareImage && !isImageRef(shareImage)) back("site", { error: "Share image must be a path like /images/logo-og.jpg or a full https:// link." });
  const lat = Number(organization.latitude);
  const lng = Number(organization.longitude);
  if (Boolean(organization.latitude) !== Boolean(organization.longitude)) back("site", { error: "Enter both latitude and longitude, or neither." });
  if (organization.latitude && !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180))
    back("site", { error: "Latitude is −90 to 90 and longitude −180 to 180, e.g. 31.4794 and 74.4022." });
  const seo = await getSeo({ fresh: true });
  await store({ ...seo, shareImage, organization }, "site", "Site-wide SEO details saved.");
}
