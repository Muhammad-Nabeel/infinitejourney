import type { NextConfig } from "next";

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
];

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
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
