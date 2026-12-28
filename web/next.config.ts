import type { NextConfig } from "next";
import { uploadBases } from "./src/lib/storage/upload-hosts";
import { retiredSlugs } from "./src/lib/umrah-packages";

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
  // The Economy, Standard and Premium packages, replaced by Umrah visa prices (Dec 2026).
  ...retiredSlugs.flatMap((s): [string, string][] => [[`/umrah-packages/${s}`, "/umrah-packages"], [`/ur/umrah-packages/${s}`, "/ur/umrah-packages"]]),
];

const nextConfig: NextConfig = {
  // Tailwind CSS v4 through its Turbopack loader (set up by create-next-app).
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async redirects() {
    return [
      ...old.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Leads and bookings are the same thing: one admin page (Dec 28, 2026).
      { source: "/admin/leads", destination: "/admin/bookings", permanent: false },
    ];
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
    remotePatterns: uploadBases().map((base) => new URL(`${base}/**`)),
  },
  experimental: {
    // CSS in a <style> tag instead of a render-blocking <link>: on a throttled phone the hero photo waited ~0.8 s
    // for the stylesheet (LCP 2.6 -> 1.6 s with this on). Cost: the first HTML carries the CSS twice (<style> and
    // RSC payload), about +24 KB Brotli on the homepage. See docs/FRONTEND_REDESIGN_PLAN.md (Phase 3 results).
    inlineCss: true,
    // /admin/media uploads go through a server action. Netlify functions take about 6 MB per request.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
