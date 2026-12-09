import "server-only";
import sharp from "sharp";
import type { ImageTarget } from "./folders";

/*
 * Every raster upload is stored as WebP, sized for its largest use on the site; next/image then serves
 * smaller widths per device from that copy. Ported from EasyTrip (travel-app/src/lib/media/optimize-image.ts).
 */

const maxWidth: Record<ImageTarget, number> = {
  // Full-width heroes render at up to 1920 CSS px.
  photo: 2400,
  logo: 800,
  // Icons render at 24–44 CSS px; 256 covers 3x screens.
  icon: 256,
  favicon: 512,
};

const webpQuality = 80;

/** SVG and ICO are kept as uploaded: vector, or already tiny. */
const passthroughTypes = new Set(["image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"]);
export const isPassthroughImage = (contentType: string) => passthroughTypes.has(contentType);

export type OptimizedImage = { body: Buffer; contentType: string; extension: string };

/**
 * Re-encodes a raster image (JPEG, PNG, GIF, WebP, AVIF, TIFF) as WebP, applying EXIF rotation and
 * shrinking it to the target's max width. The favicon target is PNG (it doubles as the apple-touch-icon).
 */
export async function optimizeImage(input: Buffer, target: ImageTarget): Promise<OptimizedImage> {
  try {
    const image = sharp(input, { animated: target !== "favicon" }).rotate();

    if (target === "favicon") {
      const body = await image
        .resize({ width: maxWidth.favicon, height: maxWidth.favicon, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, withoutEnlargement: true })
        .png({ compressionLevel: 9, palette: true, quality: 90 })
        .toBuffer();
      return { body, contentType: "image/png", extension: "png" };
    }

    // Logos sit in a fixed header box with object-contain, so a blank border in the file shrinks the artwork.
    if (target === "logo") image.trim({ threshold: 10 });

    const body = await image
      .resize({ width: maxWidth[target], withoutEnlargement: true })
      .webp({ quality: webpQuality, effort: 5 })
      .toBuffer();
    return { body, contentType: "image/webp", extension: "webp" };
  } catch {
    throw new Error("This image could not be processed. Upload a JPG, PNG, WebP or GIF.");
  }
}
