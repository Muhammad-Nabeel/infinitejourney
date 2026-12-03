"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteObject, putObject } from "@/lib/r2";
import { mediaFolders } from "./folders";

// proxy.ts guards /admin pages; each action also checks the session (actions can be posted to any URL).
import { requireAdmin } from "@/lib/admin-session";

const types: Record<string, string> = {
  "image/webp": "webp",
  "image/avif": "avif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
};
/** Per file. Netlify functions accept about 6 MB per request; see bodySizeLimit in next.config.ts. */
const maxBytes = 4 * 1024 * 1024;

const slug = (name: string) =>
  name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "image";

const back = (params: Record<string, string>) => redirect(`/admin/media?${new URLSearchParams(params)}`);

export async function uploadMedia(formData: FormData) {
  await requireAdmin();
  const folder = `${formData.get("folder") ?? ""}`;
  if (!mediaFolders.includes(folder as (typeof mediaFolders)[number])) back({ error: "Choose a folder." });
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) back({ folder, error: "Choose at least one image." });

  const done: string[] = [];
  const failed: string[] = [];
  for (const file of files) {
    const ext = types[file.type];
    if (!ext) { failed.push(`${file.name}: not a WebP, AVIF, JPG, PNG or GIF`); continue; }
    if (file.size > maxBytes) { failed.push(`${file.name}: over 4 MB`); continue; }
    // Short random suffix keeps every URL unique, so the year-long cache never serves an old file.
    const key = `${folder}/${slug(file.name)}-${randomBytes(3).toString("hex")}.${ext}`;
    try {
      await putObject(key, await file.arrayBuffer(), file.type);
      done.push(key);
    } catch (e) {
      failed.push(`${file.name}: ${(e as Error).message}`);
    }
  }
  revalidatePath("/admin/media");
  back({ folder, ...(done.length ? { ok: `Uploaded ${done.length} file(s).` } : {}), ...(failed.length ? { error: failed.join(" | ") } : {}) });
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const key = `${formData.get("key") ?? ""}`;
  const folder = `${formData.get("folder") ?? ""}`;
  if (!key) return;
  try {
    await deleteObject(key);
  } catch (e) {
    back({ folder, error: (e as Error).message });
  }
  revalidatePath("/admin/media");
  back({ folder, ok: `Deleted ${key}.` });
}
