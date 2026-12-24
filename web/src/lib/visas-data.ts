import "server-only";
import { cache } from "react";
import { fresh, rest, RestError, supabaseConfigured } from "./supabase-rest";
import { toPublicVisa, type Visa, type VisaRow } from "./visas";

/*
 * Visas: Supabase table `visas` (supabase/schema.sql), edited in Admin → Visa Settings.
 *
 * Public reads go through the data cache with the tag `visasTag`; every admin save clears it. A read that fails
 * throws VisasUnavailableError instead of returning "no visas", as in blog.ts: the build stops, a live page keeps its
 * last good version, and a visa is only reported missing (404) when the database answered and it is not there.
 * Without SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY there are simply no visas.
 */

/** Cache tag of every page that shows or links to a visa. */
export const visasTag = "visas";

export class VisasUnavailableError extends Error {
  constructor(cause: unknown) {
    super(`Visas could not be read from Supabase: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "VisasUnavailableError";
  }
}

/* ---------------- Public ---------------- */

/** Every visa shown on the website, in admin order, without our rates and service charges. */
export const getVisas = cache(async (): Promise<Visa[]> => {
  if (!supabaseConfigured) return [];
  try {
    const rows = await rest<VisaRow[]>("visas?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc", { cache: "force-cache", next: { tags: [visasTag] } });
    return rows.map(toPublicVisa);
  } catch (e) {
    throw new VisasUnavailableError(e);
  }
});

export const getVisa = async (slug: string) => (await getVisas()).find((v) => v.slug === slug);

/* ---------------- Admin ---------------- */

/** The columns admin writes; id and the timestamps are the database's. */
export type VisaWrite = Omit<VisaRow, "id" | "created_at" | "updated_at">;

function notConfigured(): never {
  throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so visas cannot be saved yet.");
}

function friendly(e: unknown): never {
  if (e instanceof RestError && e.code === "23505") throw new Error("Another visa already uses this address (slug). Choose a different one.");
  if (e instanceof RestError && e.code === "PGRST205") throw new Error("The visas table does not exist yet: run supabase/schema.sql in Supabase.");
  throw e;
}

/** Every visa, hidden ones too, as stored right now. */
export async function listAllVisas(): Promise<VisaRow[]> {
  if (!supabaseConfigured) return [];
  return rest<VisaRow[]>("visas?select=*&order=sort_order.asc,created_at.asc", fresh);
}

export async function getVisaById(id: string): Promise<VisaRow | null> {
  const rows = await rest<VisaRow[]>(`visas?id=eq.${encodeURIComponent(id)}&select=*&limit=1`, fresh);
  return rows[0] ?? null;
}

export async function insertVisa(value: VisaWrite): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest("visas", { ...fresh, method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(value) }).catch(friendly);
}

export async function updateVisa(id: string, value: Partial<VisaWrite>): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`visas?id=eq.${encodeURIComponent(id)}`, {
    ...fresh,
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }),
  }).catch(friendly);
}

export async function deleteVisa(id: string): Promise<void> {
  if (!supabaseConfigured) notConfigured();
  await rest(`visas?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" });
}
