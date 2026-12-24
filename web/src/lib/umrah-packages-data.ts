import "server-only";
import { cache } from "react";
import { fresh, rest, RestError, supabaseConfigured } from "./supabase-rest";
import type { UmrahPackageRow } from "./umrah-packages";

/*
 * Umrah and Hajj packages: Supabase table `umrah_packages` (supabase/schema.sql), edited in Admin → Umrah Packages.
 *
 * Public reads go through the data cache with the tag `umrahPackagesTag`; every admin save clears it. Rows changed
 * outside admin (SQL, seed file, push-db-to-live.sh) clear nothing, so the cache also expires after an hour. A read that
 * fails throws UmrahPackagesUnavailableError instead of returning "no packages", as in visas-data.ts: the build
 * stops, a live page keeps its last good version, and a package is only reported missing (404) when the database
 * answered and it is not there. Without SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY there are simply no packages.
 */

/** Cache tag of every page that shows or links to an Umrah or Hajj package. */
export const umrahPackagesTag = "umrah-packages";

export class UmrahPackagesUnavailableError extends Error {
  constructor(cause: unknown) {
    super(`Umrah packages could not be read from Supabase: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "UmrahPackagesUnavailableError";
  }
}

/* ---------------- Public ---------------- */

/** Every package shown on the website, Hajj included, in admin order. packages.ts turns them into pages and cards. */
export const getActivePackages = cache(async (): Promise<UmrahPackageRow[]> => {
  if (!supabaseConfigured) return [];
  try {
    return await rest<UmrahPackageRow[]>("umrah_packages?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc", { cache: "force-cache", next: { tags: [umrahPackagesTag], revalidate: 3600 } });
  } catch (e) {
    throw new UmrahPackagesUnavailableError(e);
  }
});

/* ---------------- Admin ---------------- */

/** The columns admin writes; id and the timestamps are the database's. */
export type UmrahPackageWrite = Omit<UmrahPackageRow, "id" | "created_at" | "updated_at">;

function notConfigured(): never {
  throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so packages cannot be saved yet.");
}

function friendly(e: unknown): never {
  if (e instanceof RestError && e.code === "23505") throw new Error("Another package already uses this address (slug). Choose a different one.");
  if (e instanceof RestError && e.code === "PGRST205") throw new Error("The umrah_packages table does not exist yet: run supabase/schema.sql in Supabase.");
  throw e;
}

/** Every package, hidden ones too, as stored right now. */
export async function listAllPackages(): Promise<UmrahPackageRow[]> {
  if (!supabaseConfigured) return [];
  return rest<UmrahPackageRow[]>("umrah_packages?select=*&order=sort_order.asc,created_at.asc", fresh);
}

export async function getPackageById(id: string): Promise<UmrahPackageRow | null> {
  const rows = await rest<UmrahPackageRow[]>(`umrah_packages?id=eq.${encodeURIComponent(id)}&select=*&limit=1`, fresh);
  return rows[0] ?? null;
}

export async function insertPackage(value: UmrahPackageWrite): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest("umrah_packages", { ...fresh, method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(value) }).catch(friendly);
}

export async function updatePackage(id: string, value: Partial<UmrahPackageWrite>): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`umrah_packages?id=eq.${encodeURIComponent(id)}`, {
    ...fresh,
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }),
  }).catch(friendly);
}

export async function deletePackage(id: string): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`umrah_packages?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" });
}
