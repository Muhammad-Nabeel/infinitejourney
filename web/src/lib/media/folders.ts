/*
 * Media library folders in Supabase Storage, as on EasyTrip (travel-app/src/app/api/admin/media/route.ts):
 * same media types and key prefixes, plus visa, hotels and airlines for this site.
 * Shared by the media page, the picker and the server actions, so no server-only imports here.
 */

export type ImageTarget = "photo" | "logo" | "icon" | "favicon";

export const mediaTypes = {
  "website-logo": { label: "Logo", prefix: "website/logo/", target: "logo", description: "Upload logos and choose the ones shown in the header and footer." },
  "page-banners": { label: "Page Banners", prefix: "website/banners/", target: "photo", description: "Hero photos for the home, Umrah, tours, visa and other pages. Choose them in Page Content." },
  icons: { label: "Icons", prefix: "website/icons/", target: "icon", description: "The site's icon set in the two blues of the logo. Copy a URL to use an icon anywhere." },
  "umrah-images": { label: "Umrah Images", prefix: "umrah/", target: "photo", description: "Images for Umrah package pages." },
  "tour-images": { label: "Tour Package Images", prefix: "tours/", target: "photo", description: "Card and gallery images for tour package pages." },
  "destination-images": { label: "Destination Images", prefix: "destinations/", target: "photo", description: "Images for destination pages and promotional sections." },
  "activities-images": { label: "Activities Images", prefix: "activities/", target: "photo", description: "Images for excursions, tours and experiences." },
  "visa-images": { label: "Visa Images", prefix: "visa/", target: "photo", description: "Images for visa country pages." },
  "hotel-images": { label: "Hotel Images", prefix: "hotels/", target: "photo", description: "Images for hotel pages." },
  "airline-images": { label: "Airline Logos", prefix: "airlines/", target: "logo", description: "Airline logos for flight and airline pages." },
  "blog-media": { label: "Blog Images", prefix: "blog/", target: "photo", description: "Cover and inline images for blog posts." },
  general: { label: "General", prefix: "media/", target: "photo", description: "Anything else: share images, office photos, page section photos." },
} as const satisfies Record<string, { label: string; prefix: string; target: ImageTarget; description: string }>;

export type MediaType = keyof typeof mediaTypes;
export const mediaTypeList = Object.keys(mediaTypes) as MediaType[];
export const isMediaType = (v: unknown): v is MediaType => typeof v === "string" && v in mediaTypes;

export function mediaTypeFromKey(key: string): MediaType {
  return mediaTypeList.find((t) => key.startsWith(mediaTypes[t].prefix)) ?? "general";
}

export type MediaFile = { key: string; url: string; size: number; lastModified: string; mediaType: MediaType };

/** Upload limit per file. Netlify functions accept about 6 MB per request (see bodySizeLimit in next.config.ts). */
export const maxUploadBytes = 5 * 1024 * 1024;

export const imageExtension = /\.(avif|gif|ico|jpe?g|png|svg|webp)$/i;
export const fileNameOf = (key: string) => key.split("/").pop() || key;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
