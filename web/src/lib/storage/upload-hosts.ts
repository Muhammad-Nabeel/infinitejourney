import { STORAGE_BUCKET } from "./bucket";

/**
 * Public base URLs of images uploaded in Admin → Media (Supabase Storage), no trailing slash.
 * next.config.ts allows these in images.remotePatterns, so next/image may resize them.
 */
export function uploadBases(): string[] {
  const e = process.env;
  const sb = (e.SUPABASE_STORAGE_URL || e.SUPABASE_URL)?.replace(/\/+$/, "");
  return [e.SUPABASE_STORAGE_PUBLIC_URL, sb ? `${sb}/storage/v1/object/public/${STORAGE_BUCKET}` : ""]
    .filter((u): u is string => Boolean(u))
    .map((u) => u.replace(/\/+$/, ""));
}

/**
 * Whether next/image can resize this full URL (server only): it is an upload, and the built-in optimizer is in use.
 * With the Cloudflare loader (NEXT_PUBLIC_CF_IMAGES=1) a full URL would need Cloudflare's "any origin" setting,
 * so uploads stay unoptimized there.
 */
export const canOptimizeUpload = (src: string) =>
  process.env.NEXT_PUBLIC_CF_IMAGES !== "1" && uploadBases().some((base) => src.startsWith(`${base}/`));
