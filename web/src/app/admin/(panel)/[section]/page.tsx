import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalogDef, type CatalogKey, type CatalogRow, type Refs } from "@/lib/catalog";
import { allRows } from "@/lib/catalog-data";
import { supabaseConfigured } from "@/lib/supabase-rest";
import { CatalogAdmin } from "../catalog/CatalogAdmin";
import { loadRefs } from "../catalog/refs";
import { adminNav } from "../nav";
import { Note } from "../settings/ui";

/* The ten sections of src/lib/catalog.ts. Every other section of the menu has its own folder. */

export const dynamic = "force-dynamic";

const labelOf = (key: string) => adminNav.flatMap((g) => g.items).find((i) => i.href === `/admin/${key}`)?.label;

export async function generateMetadata({ params }: PageProps<"/admin/[section]">): Promise<Metadata> {
  const def = catalogDef((await params).section);
  return { title: `${(def && labelOf(def.key)) ?? "Not found"} | Infinite Journey admin` };
}

export default async function CatalogAdminPage({ params }: PageProps<"/admin/[section]">) {
  const def = catalogDef((await params).section);
  if (!def) notFound();

  let rows: CatalogRow[] = [];
  let refs: Refs = {};
  let loadError = "";
  try {
    [rows, refs] = await Promise.all([allRows(def.table), loadRefs(def)]);
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">{labelOf(def.key)}</h1>
      <p className="mt-1 text-sm text-slate-600">{def.intro} Saving updates the website straight away.</p>
      <div className="mt-6 space-y-3">
        {!supabaseConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so nothing can be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            This section could not be loaded: {loadError}
            {/PGRST205/.test(loadError) ? " Run supabase/schema.sql in Supabase to create its table." : ""}
          </Note>
        ) : null}
        <Note>{def.note}</Note>
      </div>
      <div className="mt-6">
        <CatalogAdmin key={def.key} section={def.key as CatalogKey} initial={rows} refs={refs} configured={supabaseConfigured && !loadError} />
      </div>
    </div>
  );
}
