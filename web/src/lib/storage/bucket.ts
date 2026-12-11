/**
 * The public Supabase Storage bucket for admin uploads, created by supabase/storage.sql.
 * Fixed in code, not an env var: Netlify's secret scanner flagged the env value ("media") all over the build.
 */
export const STORAGE_BUCKET = "media";
