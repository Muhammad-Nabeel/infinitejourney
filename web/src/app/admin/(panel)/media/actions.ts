"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { brandTag, saveBrand, type Brand } from "@/lib/brand";
import { isMediaType, maxUploadBytes, mediaTypeFromKey, mediaTypes, type MediaFile, type MediaType } from "@/lib/media/folders";
import { isPassthroughImage, optimizeImage } from "@/lib/media/optimize-image";
import { readSetting } from "@/lib/site-settings";
import { deleteFromStorage, isStorageConfigured, listStorageObjects, uploadToStorage } from "@/lib/storage/supabase";

/*
 * Media library actions (Supabase Storage), the same operations as EasyTrip's /api/admin/media route:
 * list, upload (optimised to WebP), delete, and choosing the header / footer logo.
 * proxy.ts guards /admin pages; each action also checks the session (actions can be posted to any URL).
 * They return { error } instead of throwing, because thrown messages are hidden from the browser in production.
 */

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const notConfigured = { ok: false as const, error: "Supabase Storage is not connected. Set SUPABASE_STORAGE_BUCKET and the Supabase URL and key (see web/.env.example)." };
const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** Every file, or one folder's, newest first. */
export async function listMedia(type?: MediaType): Promise<Result<{ files: MediaFile[] }>> {
  await requireAdmin();
  if (!isStorageConfigured()) return notConfigured;
  try {
    const objects = await listStorageObjects(type && isMediaType(type) ? mediaTypes[type].prefix : "");
    return {
      ok: true,
      files: objects.map((o) => ({ key: o.key, url: o.url, size: o.size, lastModified: o.lastModified, mediaType: mediaTypeFromKey(o.key) })),
    };
  } catch (e) {
    return { ok: false, error: message(e) };
  }
}

const slug = (name: string) =>
  name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "image";

/** One file per call (fields: file, mediaType), so each request stays under Netlify's ~6 MB limit. */
export async function uploadMedia(fd: FormData): Promise<Result<{ file: MediaFile }>> {
  await requireAdmin();
  if (!isStorageConfigured()) return notConfigured;
  const file = fd.get("file");
  const type = fd.get("mediaType");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image to upload." };
  if (!isMediaType(type)) return { ok: false, error: "Choose a folder." };
  if (!file.type.startsWith("image/")) return { ok: false, error: `${file.name}: only images can be uploaded.` };
  if (file.size > maxUploadBytes) return { ok: false, error: `${file.name}: over ${maxUploadBytes / 1024 / 1024} MB. Make it smaller and try again.` };

  try {
    let body: Buffer = Buffer.from(await file.arrayBuffer());
    let contentType = file.type;
    let extension = file.name.split(".").pop()?.toLowerCase() || "img";
    if (!isPassthroughImage(file.type)) {
      ({ body, contentType, extension } = await optimizeImage(body, mediaTypes[type].target));
    }
    // Readable name for image SEO; the random suffix keeps every URL unique, so the year-long cache never serves an old file.
    const key = `${mediaTypes[type].prefix}${slug(file.name)}-${randomBytes(3).toString("hex")}.${extension}`;
    const url = await uploadToStorage(key, body, contentType);
    return { ok: true, file: { key, url, size: body.length, lastModified: new Date().toISOString(), mediaType: type } };
  } catch (e) {
    return { ok: false, error: `${file.name}: ${message(e)}` };
  }
}

/** Deleting a logo that is in use also clears it, so the site falls back to the built-in logo. */
export async function deleteMedia(key: string, url: string): Promise<Result> {
  await requireAdmin();
  if (!isStorageConfigured()) return notConfigured;
  if (!key) return { ok: false, error: "No file given." };
  try {
    await deleteFromStorage(key);
    const brand = await savedBrand();
    if (brand.logo === url || brand.logoWhite === url) {
      await writeBrand({ logo: brand.logo === url ? "" : brand.logo, logoWhite: brand.logoWhite === url ? "" : brand.logoWhite });
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: message(e) };
  }
}

/* ---------- Logos (Supabase site_settings row 'brand', also edited in Settings → Brand) ---------- */

/** The saved values only: empty means the built-in logo. */
async function savedBrand(): Promise<Brand> {
  const b = (await readSetting<Brand>("brand", { fresh: true })) ?? {};
  return { logo: b.logo ?? "", logoWhite: b.logoWhite ?? "" };
}

async function writeBrand(value: Brand) {
  await saveBrand(value);
  updateTag(brandTag);
  revalidatePath("/", "layout");
}

export async function getLogos(): Promise<Brand> {
  await requireAdmin();
  return savedBrand();
}

/** slot: "logo" (header, on white) or "logoWhite" (footer, on navy). url "" goes back to the built-in logo. */
export async function setLogo(slot: keyof Brand, url: string): Promise<Result<{ brand: Brand }>> {
  await requireAdmin();
  if (slot !== "logo" && slot !== "logoWhite") return { ok: false, error: "Unknown logo." };
  if (url && !/^https:\/\/\S+$/.test(url)) return { ok: false, error: "Pick an image from the library." };
  try {
    const brand = { ...(await savedBrand()), [slot]: url };
    await writeBrand(brand);
    return { ok: true, brand };
  } catch (e) {
    return { ok: false, error: message(e) };
  }
}
