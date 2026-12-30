"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { catalogDef, type CatalogDef, type CatalogRow } from "@/lib/catalog";
import { allRows, catalogTag, deleteRow, insertRow, rowById, updateRow } from "@/lib/catalog-data";
import { obj } from "../package-checks";
import type { SaveResult } from "../package-editor";
import { checkRow, deleteProblem } from "./check";
import { loadRefs } from "./refs";

/* The save, show, move and delete actions of the ten sections in src/lib/catalog.ts. The rules are in check.ts. */

type Result = SaveResult<CatalogRow>;

const fail = (e: unknown): Result => ({ ok: false, error: e instanceof Error ? e.message : String(e) });
const gone = (def: CatalogDef): Result => ({ ok: false, error: `This ${def.one} no longer exists; it may have been deleted in another tab. Reload the page.` });
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Any page can show or link to these rows, so all of them are made again. */
async function done(def: CatalogDef, message: string): Promise<Result> {
  updateTag(catalogTag(def.table));
  revalidatePath("/", "layout");
  return { ok: true, message, rows: await allRows(def.table) };
}

/** Runs an action on a known section, for a signed-in admin only. */
async function on(key: unknown, action: (def: CatalogDef) => Promise<Result>): Promise<Result> {
  await requireAdmin();
  const def = catalogDef(String(key));
  if (!def) return { ok: false, error: "Unknown section. Reload the page." };
  try {
    return await action(def);
  } catch (e) {
    return fail(e);
  }
}

/** Creates (no id) or updates a row from the editor. */
export async function saveCatalogRow(key: string, input: unknown): Promise<Result> {
  return on(key, async (def) => {
    const v = obj(input);
    const id = typeof v.id === "string" && v.id ? v.id : null;
    const [existing, refs] = await Promise.all([id ? rowById(def.table, id) : null, loadRefs(def)]);
    if (id && !existing) return gone(def);
    const checked = await checkRow(def, v, existing, refs);
    if ("error" in checked) return { ok: false, error: checked.error };
    const { value } = checked;
    if (existing) await updateRow(def, existing.id, value);
    else await insertRow(def, { ...value, sort_order: (await allRows(def.table)).reduce((n, x) => Math.max(n, x.sort_order), 0) + 1 });
    const page = def.page?.(value);
    const name = def.name(value, refs);
    return done(def, !value.is_active ? `Saved ${name}. It is hidden from the website until you tick Shown.` : page ? `Saved ${name}: live at ${page}.` : `Saved ${name}.`);
  });
}

/** Show or hide from the list. Showing has the same checks as the editor; hiding always works. */
export async function setCatalogRowActive(key: string, id: string, active: boolean): Promise<Result> {
  return on(key, async (def) => {
    const [existing, refs] = await Promise.all([rowById(def.table, String(id)), loadRefs(def)]);
    if (!existing) return gone(def);
    const name = def.name(existing, refs);
    if (active !== true) {
      await updateRow(def, existing.id, { is_active: false });
      return done(def, `${name} is hidden from the website.`);
    }
    const checked = await checkRow(def, { ...existing, is_active: true }, existing, refs);
    if ("error" in checked) return { ok: false, error: `${name}: ${checked.error}` };
    const { was_live, revised_on } = checked.value;
    await updateRow(def, existing.id, { is_active: true, ...(def.slug ? { was_live, revised_on } : {}) });
    return done(def, `${name} is shown on the website.`);
  });
}

/** Moves a row one place up or down within its group. All are renumbered 1, 2, 3… so the order is always clean. */
export async function moveCatalogRow(key: string, id: string, direction: -1 | 1): Promise<Result> {
  return on(key, async (def) => {
    const all = await allRows(def.table);
    const row = all.find((x) => x.id === id);
    if (!row) return gone(def);
    const groups = Map.groupBy(all, (x) => def.groupBy?.(x) ?? "");
    const group = groups.get(def.groupBy?.(row) ?? "")!;
    const i = group.indexOf(row);
    const j = i + (direction === 1 ? 1 : -1);
    if (j < 0 || j >= group.length) return { ok: true, message: "", rows: all };
    [group[i], group[j]] = [group[j], group[i]];
    await Promise.all([...groups.values()].flat().map((x, n) => (x.sort_order === n + 1 ? null : updateRow(def, x.id, { sort_order: n + 1 }))));
    return done(def, "Order saved.");
  });
}

export async function removeCatalogRow(key: string, id: string): Promise<Result> {
  return on(key, async (def) => {
    const [existing, refs] = await Promise.all([rowById(def.table, String(id)), loadRefs(def)]);
    if (!existing) return gone(def);
    const problem = await deleteProblem(def, existing);
    if (problem) return { ok: false, error: problem };
    await deleteRow(def, existing.id);
    return done(def, `${capital(def.one)} deleted: ${def.name(existing, refs)}.`);
  });
}
