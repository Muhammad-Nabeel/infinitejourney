import type { Metadata } from "next";
import { insuranceConfigured, listAllCountries } from "@/lib/insurance-data";
import type { InsuranceCountry } from "@/lib/insurance";
import { Note } from "../settings/ui";
import { CountriesAdmin } from "./CountriesAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Insurance Countries | Infinite Journey admin" };

export default async function InsuranceCountriesAdminPage() {
  let countries: InsuranceCountry[] = [];
  let loadError = "";
  try {
    countries = await listAllCountries();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Insurance Countries</h1>
      <p className="mt-1 text-sm text-slate-600">
        The countries offered in the travel insurance search, each with its own page at /travel-insurance/&lt;country&gt;. The price region decides which plans (Insurance Plans) a country gets. Saving updates the website
        straight away.
      </p>
      <div className="mt-6 space-y-3">
        {!insuranceConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so countries cannot be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            Countries could not be loaded: {loadError}
            {/PGRST205|insurance_countries/.test(loadError) ? " Run supabase/schema.sql and supabase/insurance-seed.sql in Supabase to create the table and its starting list." : ""}
          </Note>
        ) : null}
        <Note>
          A country page goes into Google and the sitemap only when <strong>In Google</strong> is ticked, and that needs the country&apos;s own intro, so no page is only standard text. Its &quot;Last updated&quot; date moves
          only when its text changes. Untick <strong>Shown</strong> rather than delete a country that has been in Google.
        </Note>
      </div>
      <div className="mt-6">
        <CountriesAdmin initial={countries} configured={insuranceConfigured && !loadError} />
      </div>
    </div>
  );
}
