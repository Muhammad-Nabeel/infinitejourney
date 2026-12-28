import type { Metadata } from "next";
import { insuranceConfigured, listAllPlans } from "@/lib/insurance-data";
import type { InsurancePlan } from "@/lib/insurance";
import { Note } from "../settings/ui";
import { PlansAdmin } from "./PlansAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Insurance Plans | Infinite Journey admin" };

export default async function InsurancePlansAdminPage() {
  let plans: InsurancePlan[] = [];
  let loadError = "";
  try {
    plans = await listAllPlans();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Insurance Plans</h1>
      <p className="mt-1 text-sm text-slate-600">
        Travel insurance plans and their prices, shown on /travel-insurance, in the plan search and on every country page. Saving updates the website straight away. The page&apos;s text, banner and FAQs are in Page Content → Travel
        insurance; the countries are in Insurance Countries.
      </p>
      <div className="mt-6 space-y-3">
        {!insuranceConfigured ? <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so plans cannot be loaded or saved.</Note> : null}
        {loadError ? (
          <Note tone="amber">
            Plans could not be loaded: {loadError}
            {/PGRST205|insurance_plans/.test(loadError) ? " Run supabase/schema.sql and supabase/insurance-seed.sql in Supabase to create the table and load the price sheet." : ""}
          </Note>
        ) : null}
      </div>
      <div className="mt-6">
        <PlansAdmin initial={plans} configured={insuranceConfigured && !loadError} />
      </div>
    </div>
  );
}
