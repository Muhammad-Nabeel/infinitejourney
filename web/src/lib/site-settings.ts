import "server-only";

/*
 * Supabase table site_settings: one row per group of settings (key 'business', 'contact', 'brand'…),
 * each a JSON value edited in /admin/settings. See supabase/schema.sql.
 * Public pages read through the data cache with one tag per key, so they stay static until admin saves.
 */

const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const siteSettingsConfigured = Boolean(sbUrl && sbKey);
const headers = { apikey: sbKey ?? "", Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" };

/** Cache tag for every page that shows this group; cleared when admin saves it. */
export const settingTag = (key: string) => `site-settings-${key}`;

/**
 * The saved value, or null when the row is missing, Supabase is not set, or the database cannot be reached
 * (callers then use their code defaults: the site never fails because of this).
 * The admin form passes fresh: true to see what is stored right now.
 */
export async function readSetting<T>(key: string, { fresh = false } = {}): Promise<Partial<T> | null> {
  if (!siteSettingsConfigured) return null;
  try {
    const res = await fetch(`${sbUrl}/rest/v1/site_settings?key=eq.${encodeURIComponent(key)}&select=value`, {
      headers,
      ...(fresh ? { cache: "no-store" as const } : { cache: "force-cache" as const, next: { tags: [settingTag(key)] } }),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    const rows = (await res.json()) as { value: Partial<T> }[];
    return rows[0]?.value ?? null;
  } catch (e) {
    console.error(`Site settings "${key}": using defaults.`, e);
    return null;
  }
}

export async function writeSetting(key: string, value: unknown) {
  if (!siteSettingsConfigured) throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so this cannot be saved yet.");
  const res = await fetch(`${sbUrl}/rest/v1/site_settings?on_conflict=key`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
}
