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
 * field: only this part of the value, for a row that also holds secrets a public page must not cache.
 */
export async function readSetting<T>(key: string, { fresh = false, strict = false, field = "" } = {}): Promise<Partial<T> | null> {
  if (!siteSettingsConfigured) return null;
  if (strict) return fetchSetting<T>(key, field, true, true);
  if (fresh || !isBuild) return fetchSetting<T>(key, field, fresh);
  // `next build` renders ~300 pages, each reading the same few rows. A failed read is not kept in the
  // data cache, so without this every page would ask (and wait) again: once per key per build worker.
  const id = `${key}.${field}`;
  let p = buildReads.get(id);
  if (!p) buildReads.set(id, (p = fetchSetting(key, field, false)));
  return p as Promise<Partial<T> | null>;
}

const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const buildReads = new Map<string, Promise<unknown>>();
/** A slow or unreachable database must never stall a page: Netlify fails the build after 60 s per page. */
const TIMEOUT_MS = 8000;

/** strict: throw instead of returning null when the database cannot be read (before a save that merges into it). */
async function fetchSetting<T>(key: string, field: string, fresh: boolean, strict = false): Promise<Partial<T> | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = (async () => {
      const res = await fetch(`${sbUrl}/rest/v1/site_settings?key=eq.${encodeURIComponent(key)}&select=${field ? `value:value->${field}` : "value"}`, {
        headers,
        ...(fresh ? { cache: "no-store" as const } : { cache: "force-cache" as const, next: { tags: [settingTag(key)] } }),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
      const rows = (await res.json()) as { value: Partial<T> }[];
      return rows[0]?.value ?? null;
    })();
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`no answer from Supabase within ${TIMEOUT_MS / 1000} s`)), TIMEOUT_MS);
    });
    return await Promise.race([read, timeout]);
  } catch (e) {
    if (strict) throw e;
    console.error(`Site settings "${key}": using defaults.`, e instanceof Error ? e.message : e);
    return null;
  } finally {
    clearTimeout(timer);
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
