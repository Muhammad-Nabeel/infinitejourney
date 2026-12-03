import type { Metadata } from "next";
import Link from "next/link";
import { leadStatuses, listLeads } from "@/lib/leads";
import { getSettings } from "@/lib/settings";
import { adminNav } from "./nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard | Infinite Journey admin" };

async function load() {
  const [leads, settings] = await Promise.all([listLeads().catch(() => []), getSettings()]);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return { leads, settings, thisWeek: leads.filter((l) => new Date(l.created_at).getTime() >= weekAgo).length };
}

export default async function Dashboard() {
  const { leads, settings, thisWeek } = await load();
  const count = (s: string) => leads.filter((l) => l.status === s).length;

  const checks = [
    { label: "Site analytics tag", ok: Boolean(settings.analytics.mode === "gtm" ? settings.analytics.gtmId : settings.analytics.ga4Id), area: "analytics" },
    { label: "Form protection (Turnstile)", ok: settings.formProtection.enabled, area: "form-protection" },
    { label: "Error tracking (Sentry)", ok: settings.errorTracking.enabled, area: "error-tracking" },
    { label: "Email (SMTP)", ok: Boolean(settings.smtp.host && settings.smtp.password), area: "email" },
    { label: "Live flight search (Sabre)", ok: settings.sabre.enabled, area: "sabre" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">Enquiries and platform setup at a glance.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Leads, last 7 days" value={thisWeek} href="/admin/leads" />
        <Stat label="New, not yet quoted" value={count("new")} href="/admin/leads?status=new" />
        <Stat label="Booked" value={count("booked")} href="/admin/leads?status=booked" />
        <Stat label="All leads" value={leads.length} href="/admin/leads" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <h2 className="font-semibold text-navy-900">Leads by status</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {leadStatuses.map((s) => (
              <li key={s} className="flex items-center justify-between">
                <Link href={`/admin/leads?status=${s}`} className="capitalize hover:underline">{s}</Link>
                <span className="font-semibold tabular-nums">{count(s)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <h2 className="font-semibold text-navy-900">Platform setup</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {checks.map((c) => (
              <li key={c.label} className="flex items-center justify-between gap-3">
                <Link href={`/admin/settings?area=${c.area}`} className="hover:underline">{c.label}</Link>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.ok ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
                  {c.ok ? "On" : "Off"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="font-semibold text-navy-900">Sections</h2>
        <div className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {adminNav.slice(1).map(({ group, items }) => (
            <div key={group}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{group}</p>
              <ul className="mt-2 space-y-1 text-sm">
                {items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} className={i.built ? "text-navy-900 hover:underline" : "text-slate-400 hover:underline"}>{i.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-xl bg-white p-5 ring-1 ring-slate-200 hover:ring-slate-300">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-navy-900">{value}</p>
    </Link>
  );
}
