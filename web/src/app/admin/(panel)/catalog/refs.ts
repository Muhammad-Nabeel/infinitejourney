import "server-only";
import { cities } from "@/data/places";
import { fieldsOf, type CatalogDef, type CatalogRow, type Choice, type RefKey, type Refs } from "@/lib/catalog";
import { allRows } from "@/lib/catalog-data";
import { listAllTours } from "@/lib/tours-data";
import { listAllVisas } from "@/lib/visas-data";

const choice = (value: string, label: string, shown: boolean): Choice => ({ value, label: shown ? label : `${label} (hidden)` });
const fromTable = async (table: string, value: (r: CatalogRow) => string, label: (r: CatalogRow) => string) => (await allRows(table)).map((r) => choice(value(r), label(r), r.is_active));
const id = (r: CatalogRow) => r.id;
const name = (r: CatalogRow) => String(r.name);

const loaders: Record<RefKey, () => Promise<Choice[]>> = {
  cities: async () => cities.map((c) => ({ value: c.slug, label: c.name })),
  airlines: () => fromTable("airlines", (r) => String(r.iata), (r) => `${r.name} (${r.iata})`),
  tours: async () => (await listAllTours()).map((t) => choice(t.slug, t.name, t.is_active)),
  visas: async () => (await listAllVisas()).map((v) => choice(v.slug, v.label, v.is_active)),
  destinations: () => fromTable("destinations", id, name),
  locations: () => fromTable("transport_locations", id, (r) => (name(r).includes(String(r.city)) ? name(r) : `${r.name}, ${r.city}`)),
  vehicles: () => fromTable("transport_vehicles", id, name),
};

/** The lists a section's fields choose from; hidden rows can be chosen, and say so. */
export async function loadRefs(def: CatalogDef): Promise<Refs> {
  const keys = new Set(fieldsOf(def).flatMap((f) => ("options" in f && typeof f.options === "string" ? [f.options] : [])));
  return Object.fromEntries(await Promise.all([...keys].map(async (k) => [k, await loaders[k]()] as const)));
}
