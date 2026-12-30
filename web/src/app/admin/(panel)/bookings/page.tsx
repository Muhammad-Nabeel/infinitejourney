import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { leadRef, leadStatuses, listLeads, type Lead } from "@/lib/leads";
import { StatusBadge } from "./StatusBadge";
import { updateStatus } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bookings | Infinite Journey admin" };

/** Every request from the website: a lead and a booking are the same thing here (table leads). */
export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const all = await listLeads();
  const leads = status ? all.filter((l) => l.status === status) : all;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Bookings</h1>
      <p className="mt-1 text-sm text-slate-600">{all.length} total. Every request form, newsletter sign-up and WhatsApp click on the website, with the page it came from. See <Link href="/admin/tracking-report" className="underline">Tracking Report</Link> for which pages bring them.</p>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/bookings" className={`rounded-full px-3 py-1 ${!status ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>All ({all.length})</Link>
        {leadStatuses.map((s) => (
          <Link key={s} href={`/admin/bookings?status=${s}`} className={`rounded-full px-3 py-1 capitalize ${status === s ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {s} ({all.filter((l) => l.status === s).length})
          </Link>
        ))}
      </nav>

      <div className="mt-6 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-3">When</th><th className="p-3">Type</th><th className="p-3">Contact</th><th className="p-3">Details</th><th className="p-3">Page</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {leads.map((l) => <Row key={l.id} lead={l} />)}
            {!leads.length ? <tr><td colSpan={6} className="p-6 text-center text-slate-500">No bookings yet.</td></tr> : null}
          </tbody>
        </table>
      </div>

    </div>
  );
}

function Row({ lead: l }: { lead: Lead }) {
  const wa = l.phone ? `https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "92")}` : null;
  return (
    // The dashboard links to a booking by its reference.
    <tr id={leadRef(l.id)} className="scroll-mt-16 border-t border-slate-200 align-top target:bg-accent-soft">
      <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
      <td className="p-3"><span className="capitalize">{l.kind}</span><span className="block text-xs text-slate-500 uppercase">{l.locale}</span><span className="block font-mono text-xs text-slate-500">{leadRef(l.id)}</span></td>
      <td className="p-3">
        {l.name ? <div className="font-medium">{l.name}</div> : null}
        {l.phone ? <div>{wa ? <a href={wa} target="_blank" rel="noopener" className="text-green-700 underline">{l.phone}</a> : l.phone}</div> : null}
        {l.email ? <div><a href={`mailto:${l.email}`} className="underline">{l.email}</a></div> : null}
        {!l.name && !l.phone && !l.email ? <span className="text-xs text-slate-500">Continued on WhatsApp</span> : null}
      </td>
      <td className="p-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-xs">
          {Object.entries(l.details).map(([k, v]) => (
            <Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="whitespace-pre-wrap wrap-anywhere">{v}</dd></Fragment>
          ))}
        </dl>
      </td>
      <td className="p-3 font-mono text-xs">{l.page}</td>
      <td className="p-3">
        <form action={updateStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={l.id} />
          <StatusBadge status={l.status} />
          <select name="status" defaultValue={l.status} className="rounded border border-slate-300 px-1 py-0.5 text-xs">
            {leadStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="rounded bg-navy-900 px-2 py-0.5 text-xs text-white">Save</button>
        </form>
      </td>
    </tr>
  );
}
