import type { Metadata } from "next";
import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase-rest";
import type { UmrahPackageRow } from "@/lib/umrah-packages";
import { listAllPackages } from "@/lib/umrah-packages-data";
import { Note } from "../settings/ui";
import { PackagesAdmin } from "./PackagesAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Umrah Packages | Infinite Journey admin" };

export default async function UmrahPackagesAdminPage() {
  let packages: UmrahPackageRow[] = [];
  let loadError = "";
  try {
    packages = await listAllPackages();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Umrah Packages</h1>
      <p className="mt-1 text-sm text-slate-600">
        The packages on /umrah-packages and the homepage, each with its own page at /umrah-packages/&lt;address&gt;, and the Hajj package at /hajj-packages. Saving updates the website straight away.
      </p>
      <div className="mt-6 space-y-3">
        {!supabaseConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so packages cannot be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            Packages could not be loaded: {loadError}
            {/PGRST205|umrah_packages/.test(loadError) ? " Run supabase/schema.sql in Supabase to create the table." : ""}
          </Note>
        ) : null}
        <Note>
          Enter a price only when you have checked it: it is shown with the date you checked. Without one, the website says &quot;Price on request&quot;. &quot;Last updated&quot; moves only when a package&apos;s own text or
          price changes. Untick <strong>Shown</strong> rather than delete a package that has been live. The heading, sections and FAQs of the /umrah-packages page itself are in{" "}
          <Link href="/admin/page-content" className="font-semibold underline">Page Content</Link>.
        </Note>
      </div>
      <div className="mt-6">
        <PackagesAdmin initial={packages} configured={supabaseConfigured && !loadError} />
      </div>
    </div>
  );
}
