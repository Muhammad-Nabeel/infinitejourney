import type { NextConfig } from "next";
import { STORAGE_BUCKET } from "./src/lib/storage/bucket";

/**
 * 301/308 redirects from the old HTML site, so Google rankings carry over.
 * Old URLs: /, /visa, /consultancy, /contact, /about, /tours, /islmaic (+ .html versions).
 */
const old: [string, string][] = [
  ["/islmaic", "/umrah-packages"],
  ["/islmaic.html", "/umrah-packages"],
  ["/umrah-packages.html", "/umrah-packages"],
  ["/about", "/about-us"],
  ["/about.html", "/about-us"],
  ["/index.html", "/"],
  ["/visa.html", "/visa"],
  ["/consultancy.html", "/consultancy"],
  ["/contact.html", "/contact"],
  ["/tours.html", "/tours"],
  ["/thankyou.html", "/contact"],
  ["/privacy-policy.html", "/privacy-policy"],
  ["/terms-and-conditions.html", "/terms-and-conditions"],
  ["/tour-packages", "/tours"],
  // Hajj moved out from under Umrah (Dec 2026).
  ["/umrah-packages/hajj-package", "/hajj-packages"],
  ["/ur/umrah-packages/hajj-package", "/ur/hajj-packages"],
];

/** Public base URL of uploaded images in Supabase Storage (see src/lib/storage/supabase.ts). */
function uploadHosts(): string[] {
  const e = process.env;
  const sb = (e.SUPABASE_STORAGE_URL || e.SUPABASE_URL)?.replace(/\/+$/, "");
  return [
    e.SUPABASE_STORAGE_PUBLIC_URL,
    sb ? `${sb}/storage/v1/object/public/${STORAGE_BUCKET}` : "",
  ]
    .filter((u): u is string => Boolean(u))
    .map((u) => u.replace(/\/+$/, ""));
}

const nextConfig: NextConfig = {
  // Tailwind CSS v4 through its Turbopack loader (set up by create-next-app).
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async redirects() {
    return old.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  // Staging (plan: new.infinitejourney.com.pk): NEXT_PUBLIC_NOINDEX=1 adds a noindex header to every page.
  async headers() {
    return process.env.NEXT_PUBLIC_NOINDEX === "1" ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
  },
  // NEXT_PUBLIC_CF_IMAGES=1 (production behind Cloudflare only): Cloudflare resizes images at the edge.
  // Otherwise Next.js's built-in optimizer is used (local dev, Netlify previews).
  // Images uploaded in Admin -> Media (Supabase Storage) can be used in next/image by their full URL.
  images: {
    ...(process.env.NEXT_PUBLIC_CF_IMAGES === "1"
      ? { loader: "custom" as const, loaderFile: "./src/lib/cloudflare-image-loader.ts" }
      : { formats: ["image/avif" as const, "image/webp" as const] }),
    remotePatterns: uploadHosts().map((base) => new URL(`${base}/**`)),
  },
  // /admin/media uploads go through a server action. Netlify functions take about 6 MB per request.
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
