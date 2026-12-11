import type { ImageLoaderProps } from "next/image";

/**
 * next/image loader for Cloudflare Image Transformations.
 * Cloudflare resizes, compresses and converts each image (AVIF/WebP by browser) at the edge
 * and caches it, instead of the Netlify function doing it on first request.
 *
 * Only active when NEXT_PUBLIC_CF_IMAGES=1 (see next.config.ts). Needs:
 *   1. The domain proxied through Cloudflare (orange cloud).
 *   2. Images > Transformations enabled for the zone in the Cloudflare dashboard.
 * Leave it off for local dev and Netlify previews: /cdn-cgi/ only exists behind Cloudflare.
 */
export default function cloudflareLoader({ src, width, quality }: ImageLoaderProps): string {
  const params = [`width=${width}`, `quality=${quality ?? 75}`, "format=auto", "fit=scale-down"].join(",");
  const path = src.startsWith("/") ? src.slice(1) : src;
  return `/cdn-cgi/image/${params}/${path}`;
}
