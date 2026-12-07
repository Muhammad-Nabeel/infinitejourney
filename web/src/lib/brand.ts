import "server-only";
import { readSetting, settingTag, writeSetting } from "./site-settings";

/*
 * Brand images: Admin → Settings → Brand (Supabase site_settings row 'brand').
 * For now each is a path in /public (e.g. /images/logo.png) or a full https:// URL.
 * When Supabase Storage is set up, the admin fields become an upload / media picker; the stored value stays a URL.
 */

export type Brand = {
  /** Header logo, on white. */
  logo: string;
  /** Footer logo, on navy. */
  logoWhite: string;
};

export const defaultBrand: Brand = { logo: "/images/logo.png", logoWhite: "/images/logo-white.png" };

export const brandTag = settingTag("brand");

/** An empty saved field falls back to its default, so the header never loses its logo. */
export async function getBrand({ fresh = false } = {}): Promise<Brand> {
  const saved = (await readSetting<Brand>("brand", { fresh })) ?? {};
  return { logo: saved.logo || defaultBrand.logo, logoWhite: saved.logoWhite || defaultBrand.logoWhite };
}

export const saveBrand = (value: Brand) => writeSetting("brand", value);

/** A brand image is a site path (/images/…) or an https:// URL. */
export const isImageRef = (v: string) => /^\/[\w\-./]+\.(png|jpe?g|webp|svg|avif)$/i.test(v) || /^https:\/\/\S+$/.test(v);
