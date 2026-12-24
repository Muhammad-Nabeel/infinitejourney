import "server-only";
import { cache } from "react";
import { fresh, rest, RestError, supabaseConfigured } from "./supabase-rest";
import type { TourRow } from "./tours";

/*
 * Tour packages: Supabase table `tour_packages` (supabase/schema.sql), edited in Admin → Tour Packages.
 *
 * Public reads go through the data cache with the tag `toursTag`; every admin save clears it. A read that fails
 * throws ToursUnavailableError instead of returning "no tours", as in umrah-packages-data.ts: the build stops, a live
 * page keeps its last good version, and a tour is only reported missing (404) when the database answered and it is
 * not there. Without SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY there are simply no tours.
 */

/** Cache tag of every page that shows or links to a tour. */
export const toursTag = "tour-packages";

export class ToursUnavailableError extends Error {
  constructor(cause: unknown) {
    super(`Tour packages could not be read from Supabase: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "ToursUnavailableError";
  }
}

/* ---------------- Public ---------------- */

/** Every tour shown on the website, in admin order. packages.ts turns them into pages and cards. */
export const getActiveTours = cache(async (): Promise<TourRow[]> => {
  if (!supabaseConfigured) return [];
  try {
    return await rest<TourRow[]>("tour_packages?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc", { cache: "force-cache", next: { tags: [toursTag] } });
  } catch (e) {
    throw new ToursUnavailableError(e);
  }
});

/* ---------------- Admin ---------------- */

/** The columns admin writes; id and the timestamps are the database's. */
export type TourWrite = Omit<TourRow, "id" | "created_at" | "updated_at">;

function notConfigured(): never {
  throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so tours cannot be saved yet.");
}

function friendly(e: unknown): never {
  if (e instanceof RestError && e.code === "23505") throw new Error("Another tour already uses this address (slug). Choose a different one.");
  if (e instanceof RestError && e.code === "PGRST205") throw new Error("The tour_packages table does not exist yet: run supabase/schema.sql in Supabase.");
  throw e;
}

/** Every tour, hidden ones too, as stored right now. */
export async function listAllTours(): Promise<TourRow[]> {
  if (!supabaseConfigured) return [];
  return rest<TourRow[]>("tour_packages?select=*&order=sort_order.asc,created_at.asc", fresh);
}

export async function getTourById(id: string): Promise<TourRow | null> {
  const rows = await rest<TourRow[]>(`tour_packages?id=eq.${encodeURIComponent(id)}&select=*&limit=1`, fresh);
  return rows[0] ?? null;
}

export async function insertTour(value: TourWrite): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest("tour_packages", { ...fresh, method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(value) }).catch(friendly);
}

export async function updateTour(id: string, value: Partial<TourWrite>): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`tour_packages?id=eq.${encodeURIComponent(id)}`, {
    ...fresh,
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }),
  }).catch(friendly);
}

export async function deleteTour(id: string): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`tour_packages?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" });
}
