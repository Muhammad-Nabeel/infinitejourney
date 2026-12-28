import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, Clock, TriangleAlert, UserCheck, Users, type LucideIcon } from "lucide-react";
import { ga4ReportsConfigured, getGa4Report } from "@/lib/ga4";
import { leadRef, leadStatuses, listLeads, type Lead } from "@/lib/leads";
import { getSettings } from "@/lib/settings";
import { siteTag } from "@/lib/site-tag";
import { HourlyChart } from "./HourlyChart";
import { RefreshButton } from "./RefreshButton";
import { SourcesChart } from "./SourcesChart";
import { StatusBadge } from "./bookings/StatusBadge";
import { adminNav } from "./nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard | Infinite Journey admin" };

const analyticsSettings = "/admin/settings?area=analytics";

async function load() {
  const settings = await getSettings();
  const [leads, ga4] = await Promise.all([listLeads().catch(() => []), getGa4Report(settings.ga4Reports)]);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return { leads, settings, ga4, thisWeek: leads.filter((l) => new Date(l.created_at).getTime() >= weekAgo).length };
}

/** Recent Bookings leaves out WhatsApp clicks and newsletter sign-ups: they name no trip. The Bookings page lists them. */
const isRequest = (l: Lead) => l.kind !== "whatsapp" && l.kind !== "newsletter";

function bookingLabel(l: Lead) {
  if (l.kind === "contact") return "Contact message";
  if (l.kind === "question") return "Question";
  const service = l.kind.replace(/s$/, "");
  return `${service.charAt(0).toUpperCase()}${service.slice(1)} booking`;
}

/** Only insurance bookings carry a price so far, e.g. "PKR 3,853 for 2 travellers (…)". */
const amount = (l: Lead) => (l.details.Price ?? l.details["Price shown"] ?? "").match(/^[A-Z]{3} [\d,.]*\d/)?.[0] ?? "–";

const clock = (seconds: number) => `${`${Math.floor(seconds / 60)}`.padStart(2, "0")}:${`${Math.floor(seconds % 60)}`.padStart(2, "0")}`;

export default async function Dashboard() {
  const { leads, settings, ga4, thisWeek } = await load();
  const report = ga4.ok ? ga4.report : null;
  const tag = siteTag(settings.analytics);
  const recent = leads.filter(isRequest).slice(0, 6);
  const count = (s: string) => leads.filter((l) => l.status === s).length;

  const checks = [
    { label: "Site analytics tag", ok: Boolean(tag), area: "analytics" },
    { label: "Form protection (Turnstile)", ok: settings.formProtection.enabled, area: "form-protection" },
    { label: "Error tracking (Sentry)", ok: settings.errorTracking.enabled, area: "error-tracking" },
    { label: "Email (SMTP)", ok: Boolean(settings.smtp.host && settings.smtp.password), area: "email" },
    { label: "Live flight search (Sabre)", ok: settings.sabre.enabled, area: "sabre" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Performance Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Visitors, bookings and traffic sources at a glance.</p>
        </div>
        <Pill ok={ga4.ok}>{ga4.ok ? "Live GA4 data · Last 30 days" : "GA4 not connected"}</Pill>
      </div>

      {!ga4.ok ? (
        <p className="mt-6 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {ga4.reason} <Link href={analyticsSettings} className="font-semibold underline">{ga4ReportsConfigured(settings.ga4Reports) ? "Open Site Analytics" : "Connect GA4"}</Link>
          </span>
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total Visitors" value={report?.visitors.toLocaleString("en")} icon={Users} />
        <Kpi label="Total Sessions" value={report?.sessions.toLocaleString("en")} icon={Activity} />
        <Kpi label="Unique Visitors" value={report?.activeVisitors.toLocaleString("en")} icon={UserCheck} />
        <Kpi label="Avg Session Time" value={report ? clock(report.avgSessionSeconds) : undefined} icon={Clock} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="min-w-0 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <h2 className="font-semibold text-navy-900">Recent Bookings</h2>
            <Link href="/admin/bookings" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
              View all <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr><th className="px-5 py-2.5">Booking</th><th className="p-2.5">Date</th><th className="p-2.5 text-right">Amount</th><th className="px-5 py-2.5 text-right">Status</th></tr>
              </thead>
              <tbody>
                {recent.map((l) => (
                  <tr key={l.id} className="border-t border-slate-200">
                    <td className="px-5 py-3">
                      {/* Not a <Link>: the row is highlighted by :target, which only a full page load sets. */}
                      <a href={`/admin/bookings#${leadRef(l.id)}`} className="font-semibold text-navy-900 hover:underline">{bookingLabel(l)}</a>
                      <span className="block font-mono text-xs text-slate-500">{leadRef(l.id)}</span>
                    </td>
                    <td className="whitespace-nowrap p-2.5 text-slate-600">{new Date(l.created_at).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="whitespace-nowrap p-2.5 text-right font-semibold tabular-nums text-navy-900">{amount(l)}</td>
                    <td className="px-5 py-3 text-right"><StatusBadge status={l.status} /></td>
                  </tr>
                ))}
                {!recent.length ? <tr><td colSpan={4} className="p-8 text-center text-slate-500">No bookings yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex min-w-0 flex-col rounded-xl bg-navy-900 p-5 text-white">
          <h2 className="text-lg font-semibold">When visitors use your site</h2>
          <p className="mt-1 text-xs text-white/70">Each bar is the total time all visitors spent on the site in that hour, over the last 30 days.</p>
          {report?.hours.length ? <HourlyChart hours={report.hours} timeZone={report.timeZone} /> : <Empty dark>{report ? "No visits recorded yet" : "Shown once GA4 is connected"}</Empty>}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <h2 className="font-semibold text-navy-900">Traffic Sources</h2>
          {report?.sources.length ? <SourcesChart sources={report.sources} /> : <Empty>{report ? "No visits recorded yet" : "Shown once GA4 is connected"}</Empty>}
        </section>

        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-navy-900">GA4 Status</h2>
            <RefreshButton label="Check GA4 again" />
          </div>
          <dl className="mt-3 divide-y divide-slate-200 text-sm">
            <StatusRow label="Tracking on the website" ok={Boolean(tag)} state={tag ? "On" : "Off"}>
              {tag ? `${tag.type === "gtm" ? "Google Tag Manager" : "Google Analytics 4"} (${tag.id}) loads on every public page.` : "No tag is set, so visits are not recorded."}
            </StatusRow>
            <StatusRow label="Reports on this dashboard" ok={ga4.ok} state={ga4.ok ? "Connected" : "Not connected"}>
              {ga4.ok ? `Reading GA4 property ${settings.ga4Reports.propertyId}.` : ga4.reason}
            </StatusRow>
          </dl>
          <Link href={analyticsSettings} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
            Site Analytics settings <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </section>
      </div>

      <h2 className="mt-10 text-lg font-bold text-navy-900">Bookings and setup</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Bookings, last 7 days" value={thisWeek} href="/admin/bookings" />
        <Stat label="New, not yet quoted" value={count("new")} href="/admin/bookings?status=new" />
        <Stat label="Booked" value={count("booked")} href="/admin/bookings?status=booked" />
        <Stat label="All bookings" value={leads.length} href="/admin/bookings" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <h2 className="font-semibold text-navy-900">Bookings by status</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {leadStatuses.map((s) => (
              <li key={s} className="flex items-center justify-between">
                <Link href={`/admin/bookings?status=${s}`} className="capitalize hover:underline">{s}</Link>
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

function Pill({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${ok ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
      <span className={`size-1.5 rounded-full ${ok ? "bg-green-600" : "bg-amber-500"}`} aria-hidden />
      {children}
    </span>
  );
}

/** One GA4 number; a dash until GA4 is connected. */
function Kpi({ label, value, icon: Icon }: { label: string; value: string | undefined; icon: LucideIcon }) {
  return (
    <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Icon className="size-4.5" aria-hidden /></span>
      </div>
      <p className="mt-2 text-3xl font-bold text-navy-900">{value ?? "–"}</p>
    </div>
  );
}

function StatusRow({ label, ok, state, children }: { label: string; ok: boolean; state: string; children: React.ReactNode }) {
  return (
    <div className="py-3">
      <dt className="flex items-center justify-between gap-3 font-medium text-navy-900">{label} <Pill ok={ok}>{state}</Pill></dt>
      <dd className="mt-1 break-words text-xs text-slate-600">{children}</dd>
    </div>
  );
}

function Empty({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return <p className={`mt-5 flex min-h-32 flex-1 items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm ${dark ? "border-white/20 text-white/70" : "border-slate-300 text-slate-500"}`}>{children}</p>;
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-xl bg-white p-5 ring-1 ring-slate-200 hover:ring-slate-300">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-navy-900">{value}</p>
    </Link>
  );
}
