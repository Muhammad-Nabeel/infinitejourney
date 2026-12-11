import "server-only";

/*
 * Supabase Storage: image uploads for the admin (logos, banners, media library).
 * Same shape as EasyTrip's src/lib/storage/r2.ts: isStorageConfigured / uploadToStorage / deleteFromStorage /
 * getStoragePublicUrl, plus listStorageObjects for the media library. Talks to the Storage REST API with fetch,
 * like the rest of this site talks to Supabase (no SDK).
 *
 * Env (see .env.example):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   the project, as used for leads and site_settings
 *   SUPABASE_STORAGE_BUCKET                   a PUBLIC bucket, created by supabase/storage.sql (e.g. "media")
 *   SUPABASE_STORAGE_PUBLIC_URL               optional: a CDN / custom domain in front of the bucket, no trailing slash
 *   SUPABASE_STORAGE_URL, SUPABASE_STORAGE_KEY optional: a different project for storage only. Local Docker has no
 *                                             Storage service, so set these to the live project to test uploads locally.
 *
 * Keys are paths inside the bucket, e.g. "banners/umrah-hero-a1b2c3.webp". Give every upload a unique key:
 * files are served with a year-long immutable cache, so a key must never get new content.
 */

const sbUrl = (process.env.SUPABASE_STORAGE_URL || process.env.SUPABASE_URL)?.replace(/\/+$/, "");
const sbKey = process.env.SUPABASE_STORAGE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_STORAGE_BUCKET;
const publicBase = (
  process.env.SUPABASE_STORAGE_PUBLIC_URL || (sbUrl && bucket ? `${sbUrl}/storage/v1/object/public/${bucket}` : "")
).replace(/\/+$/, "");

export function isStorageConfigured(): boolean {
  return Boolean(sbUrl && sbKey && bucket);
}

export type StorageObject = { key: string; size: number; contentType: string; lastModified: string; url: string };

const encodeKey = (key: string) => key.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
const objectUrl = (key: string) => `${sbUrl}/storage/v1/object/${bucket}/${encodeKey(key)}`;

function auth(): Record<string, string> {
  if (!isStorageConfigured()) {
    throw new Error("Supabase Storage is not configured: set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_STORAGE_BUCKET.");
  }
  return { apikey: sbKey!, Authorization: `Bearer ${sbKey}` };
}

async function check(res: Response, what: string) {
  if (!res.ok) throw new Error(`Supabase Storage ${what} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res;
}

export function getStoragePublicUrl(key: string): string {
  return `${publicBase}/${encodeKey(key)}`;
}

/** Uploads an object and returns its public URL. Fails if the key already exists (keys must be unique). */
export async function uploadToStorage(key: string, body: ArrayBuffer | Uint8Array | Blob, contentType: string): Promise<string> {
  await check(
    await fetch(objectUrl(key), {
      method: "POST",
      headers: {
        ...auth(),
        "content-type": contentType,
        // Supabase serves this as "public, max-age=…".
        "cache-control": "max-age=31536000, immutable",
        "x-upsert": "false",
      },
      body: body as BodyInit,
      cache: "no-store",
    }),
    "upload",
  );
  return getStoragePublicUrl(key);
}

export async function deleteFromStorage(key: string): Promise<void> {
  await check(await fetch(objectUrl(key), { method: "DELETE", headers: auth(), cache: "no-store" }), "delete");
}

type ListEntry = {
  name: string;
  id: string | null; // null for a folder
  created_at: string | null;
  updated_at: string | null;
  metadata: { size?: number; mimetype?: string } | null;
};

/** Every file under a prefix (e.g. "banners" or "" for the whole bucket), including subfolders, newest first. */
export async function listStorageObjects(prefix = ""): Promise<StorageObject[]> {
  const out: StorageObject[] = [];
  const pageSize = 1000;

  async function walk(folder: string) {
    for (let offset = 0; ; offset += pageSize) {
      const res = await check(
        await fetch(`${sbUrl}/storage/v1/object/list/${bucket}`, {
          method: "POST",
          headers: { ...auth(), "content-type": "application/json" },
          body: JSON.stringify({ prefix: folder, limit: pageSize, offset, sortBy: { column: "name", order: "asc" } }),
          cache: "no-store",
        }),
        "list",
      );
      const entries = (await res.json()) as ListEntry[];
      for (const e of entries) {
        const key = folder ? `${folder}/${e.name}` : e.name;
        if (e.id === null) {
          await walk(key);
        } else if (e.name !== ".emptyFolderPlaceholder") {
          out.push({
            key,
            size: e.metadata?.size ?? 0,
            contentType: e.metadata?.mimetype ?? "",
            lastModified: e.updated_at ?? e.created_at ?? "",
            url: getStoragePublicUrl(key),
          });
        }
      }
      if (entries.length < pageSize) break;
    }
  }

  await walk(prefix.replace(/^\/+|\/+$/g, ""));
  return out.sort((a, b) => b.lastModified.localeCompare(a.lastModified));
}
