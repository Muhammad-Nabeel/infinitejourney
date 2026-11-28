import { Fragment } from "react";
import Link from "next/link";
import { leadStatuses, listLeads, type Lead } from "@/lib/leads";
import { updateStatus } from "./actions";

export const dynamic = "force-dynamic";

const badge: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  quoted: "bg-amber-100 text-amber-800",
  booked: "bg-green-100 text-green-800",
  travelled: "bg-slate-200 text-slate-700",
  lost: "bg-red-100 text-red-700",
};

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const all = await listLeads();
  const leads = status ? all.filter((l) => l.status === status) : all;

  // Which pages bring enquiries and bookings
  const byPage = new Map<string, { leads: number; booked: number }>();
  for (const l of all) {
    const row = byPage.get(l.page) ?? { leads: 0, booked: 0 };
    row.leads++;
    if (l.status === "booked" || l.status === "travelled") row.booked++;
    byPage.set(l.page, row);
  }
  const topPages = [...byPage.entries()].sort((a, b) => b[1].booked - a[1].booked || b[1].leads - a[1].leads).slice(0, 15);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy-900">Leads</h1>
      <p className="mt-1 text-sm text-slate-600">{all.length} total. Every search, quote form and WhatsApp click on the website, with the page it came from.</p>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/leads" className={`rounded-full px-3 py-1 ${!status ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>All ({all.length})</Link>
        {leadStatuses.map((s) => (
          <Link key={s} href={`/admin/leads?status=${s}`} className={`rounded-full px-3 py-1 capitalize ${status === s ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>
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
            {!leads.length ? <tr><td colSpan={6} className="p-6 text-center text-slate-500">No leads yet.</td></tr> : null}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-lg font-bold text-navy-900">Pages that bring enquiries</h2>
      <table className="mt-3 w-full max-w-2xl text-left text-sm">
        <thead className="text-slate-600"><tr><th className="py-2">Page</th><th className="py-2">Leads</th><th className="py-2">Booked</th></tr></thead>
        <tbody>
          {topPages.map(([page, v]) => (
            <tr key={page} className="border-t border-slate-200"><td className="py-2 font-mono text-xs">{page}</td><td className="py-2">{v.leads}</td><td className="py-2">{v.booked}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ lead: l }: { lead: Lead }) {
  const wa = l.phone ? `https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "92")}` : null;
  return (
    <tr className="border-t border-slate-200 align-top">
      <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
      <td className="p-3 capitalize">{l.kind}<span className="block text-xs text-slate-500 uppercase">{l.locale}</span></td>
      <td className="p-3">
        {l.name ? <div className="font-medium">{l.name}</div> : null}
        {l.phone ? <div>{wa ? <a href={wa} target="_blank" rel="noopener" className="text-green-700 underline">{l.phone}</a> : l.phone}</div> : null}
        {l.email ? <div><a href={`mailto:${l.email}`} className="underline">{l.email}</a></div> : null}
        {!l.name && !l.phone && !l.email ? <span className="text-xs text-slate-500">Continued on WhatsApp</span> : null}
      </td>
      <td className="p-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-xs">
          {Object.entries(l.details).map(([k, v]) => (
            <Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="whitespace-pre-wrap">{v}</dd></Fragment>
          ))}
        </dl>
      </td>
      <td className="p-3 font-mono text-xs">{l.page}</td>
      <td className="p-3">
        <form action={updateStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={l.id} />
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${badge[l.status]}`}>{l.status}</span>
          <select name="status" defaultValue={l.status} className="rounded border border-slate-300 px-1 py-0.5 text-xs">
            {leadStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="rounded bg-navy-900 px-2 py-0.5 text-xs text-white">Save</button>
        </form>
      </td>
    </tr>
  );
}
