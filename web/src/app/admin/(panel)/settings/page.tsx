import type { Metadata } from "next";
import Link from "next/link";
import { getSettings, publicView } from "@/lib/settings";
import { areas, isArea } from "./areas";
import { sections } from "./sections";
import { Note } from "./ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings | Infinite Journey admin" };

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const area = isArea(str("area")) ? (str("area") as (typeof areas)[number]["id"]) : "brand";
  const ok = str("ok");
  const error = str("error");

  const settings = publicView(await getSettings());
  const Section = sections[area];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Platform Settings</h1>
      <p className="mt-1 text-sm text-slate-600">Manage analytics, sign-in, pricing and other platform controls from a single administrative workspace.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr]">
        {/* Configuration areas */}
        <nav aria-label="Settings areas" className="lg:sticky lg:top-6 lg:self-start">
          <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {areas.map(({ id, label, icon: Icon }) => (
              <li key={id} className="shrink-0">
                <Link
                  href={`/admin/settings?area=${id}`}
                  aria-current={area === id ? "page" : undefined}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                    area === id ? "bg-white font-medium text-navy-900 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:bg-white hover:text-navy-900"
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <div className="mb-4">
            <Note>
              Settings are saved here, but the public website does not read them yet (except Brand, Site Analytics, Contact Details and Business Details): it still uses the values in its code and environment
              variables. Each area is connected as its feature is built. Test Connection and Send test error work now.
            </Note>
          </div>
          {ok ? <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
          {error ? <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
          <Section s={settings} />
          {settings.updatedAt && !["brand", "contact", "business"].includes(area) ? (
            <p className="mt-4 text-xs text-slate-500">
              Last saved {new Date(settings.updatedAt).toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
