import type { Metadata } from "next";
import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase-rest";
import type { TourRow } from "@/lib/tours";
import { listAllTours } from "@/lib/tours-data";
import type { VisaRow } from "@/lib/visas";
import { listAllVisas } from "@/lib/visas-data";
import { Note } from "../settings/ui";
import { ToursAdmin } from "./ToursAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tour Packages | Infinite Journey admin" };

export default async function TourPackagesAdminPage() {
  let tours: TourRow[] = [];
  let visas: VisaRow[] = [];
  let loadError = "";
  try {
    [tours, visas] = await Promise.all([listAllTours(), listAllVisas()]);
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Tour Packages</h1>
      <p className="mt-1 text-sm text-slate-600">
        The tours on /tours, /tours/pakistan and the homepage, each with its own page at /tours/&lt;address&gt; or /tours/pakistan/&lt;address&gt;. Saving updates the website straight away.
      </p>
      <div className="mt-6 space-y-3">
        {!supabaseConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so tours cannot be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            Tours could not be loaded: {loadError}
            {/PGRST205|tour_packages/.test(loadError) ? " Run supabase/schema.sql in Supabase to create the table." : ""}
          </Note>
        ) : null}
        <Note>
          Enter a price only when you have checked it: it is shown with the date you checked. Without one, the website says &quot;Price on request&quot;. &quot;Last updated&quot; moves only when a tour&apos;s own text or
          price changes. Untick <strong>Shown</strong> rather than delete a tour that has been live. The heading, sections and FAQs of the /tours page itself are in{" "}
          <Link href="/admin/page-content" className="font-semibold underline">Page Content</Link>.
        </Note>
      </div>
      <div className="mt-6">
        {/* Only the name and address: a visa's rates are not needed here. */}
        <ToursAdmin initial={tours} configured={supabaseConfigured && !loadError} visas={visas.map((v) => ({ slug: v.slug, name: v.is_active ? v.label : `${v.label} (hidden)` }))} />
      </div>
    </div>
  );
}
