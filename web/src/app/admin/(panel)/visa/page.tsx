import type { Metadata } from "next";
import { supabaseConfigured } from "@/lib/supabase-rest";
import type { TourRow } from "@/lib/tours";
import { listAllTours } from "@/lib/tours-data";
import type { VisaRow } from "@/lib/visas";
import { listAllVisas } from "@/lib/visas-data";
import { Note } from "../settings/ui";
import { VisasAdmin } from "./VisasAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visa Settings | Infinite Journey admin" };

export default async function VisaAdminPage() {
  let visas: VisaRow[] = [];
  let tours: TourRow[] = [];
  let loadError = "";
  try {
    [visas, tours] = await Promise.all([listAllVisas(), listAllTours()]);
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Visa Settings</h1>
      <p className="mt-1 text-sm text-slate-600">
        The visas listed on /visa, each with its own page at /visa/&lt;address&gt;: documents, steps, fees and FAQs. Saving updates the website straight away.
      </p>
      <div className="mt-6 space-y-3">
        {!supabaseConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so visas cannot be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            Visas could not be loaded: {loadError}
            {/PGRST205|visas/.test(loadError) ? " Run supabase/schema.sql in Supabase to create the table." : ""}
          </Note>
        ) : null}
        <Note>
          Customers see one price per visa type: <strong>our rate + the service charge</strong>. The rate and the service charge themselves are never shown on the website. Until both are filled in, the page says the fee is
          on request. &quot;Last updated&quot; moves only when a page&apos;s own text or prices change. Untick <strong>Shown</strong> rather than delete a visa that has been live.
        </Note>
      </div>
      <div className="mt-6">
        <VisasAdmin initial={visas} configured={supabaseConfigured && !loadError} tours={tours.filter((t) => t.kind !== "pakistan").map((t) => ({ slug: t.slug, name: t.is_active ? t.name : `${t.name} (hidden)` }))} />
      </div>
    </div>
  );
}
