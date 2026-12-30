import "server-only";
import { cache } from "react";
import { catalog, type CatalogDef, type CatalogRow } from "./catalog";
import { fresh, rest, RestError, supabaseConfigured } from "./supabase-rest";

/*
 * The tables of the ten sections in catalog.ts. Public reads go through the data cache with one tag per table; every
 * admin save clears it. As with the tours, a read that fails throws instead of returning an empty list: the build stops,
 * and a live page keeps its last good version. Extras on a page use orNone() (insurance-data.ts).
 */

export type CatalogTable = (typeof catalog)[number]["table"];
export const catalogTag = (table: string) => `catalog-${table}`;

const order = "order=sort_order.asc,created_at.asc";

/** Every row shown on the website, in admin order. */
export const activeRows = cache(async (table: CatalogTable): Promise<CatalogRow[]> => {
  if (!supabaseConfigured) return [];
  try {
    return await rest<CatalogRow[]>(`${table}?is_active=eq.true&select=*&${order}`, { cache: "force-cache", next: { tags: [catalogTag(table)] } });
  } catch (e) {
    throw new Error(`The table ${table} could not be read from Supabase: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
  }
});

/* ---------------- Admin ---------------- */

export const allRows = (table: string) => (supabaseConfigured ? rest<CatalogRow[]>(`${table}?select=*&${order}`, fresh) : Promise.resolve([]));

export async function rowById(table: string, id: string): Promise<CatalogRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await rest<CatalogRow[]>(`${table}?id=eq.${id}&select=*&limit=1`, fresh))[0] ?? null;
}

function friendly(def: CatalogDef) {
  return (e: unknown): never => {
    if (e instanceof RestError && e.code === "23505") throw new Error(`Another ${def.one} is already stored with the same ${def.slug ? "address or code" : "name or places"}.`);
    if (e instanceof RestError && e.code === "23503") throw new Error(`This ${def.one} is used elsewhere, so it can't be deleted. Hide it instead.`);
    if (e instanceof RestError && e.code === "PGRST205") throw new Error(`The ${def.table} table does not exist yet: run supabase/schema.sql in Supabase.`);
    throw e;
  };
}

function ready() {
  if (!supabaseConfigured) throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so this cannot be saved yet.");
}

const minimal = { ...fresh, headers: { Prefer: "return=minimal" } };

export async function insertRow(def: CatalogDef, value: Record<string, unknown>) {
  ready();
  await rest(def.table, { ...minimal, method: "POST", body: JSON.stringify(value) }).catch(friendly(def));
}

export async function updateRow(def: CatalogDef, id: string, value: Record<string, unknown>) {
  ready();
  await rest(`${def.table}?id=eq.${encodeURIComponent(id)}`, { ...minimal, method: "PATCH", body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }) }).catch(friendly(def));
}

export async function deleteRow(def: CatalogDef, id: string) {
  ready();
  await rest(`${def.table}?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" }).catch(friendly(def));
}
