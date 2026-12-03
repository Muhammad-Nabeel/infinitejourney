import type { Metadata } from "next";
import { listLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tracking Report | Infinite Journey admin" };

export default async function TrackingReport() {
  const all = await listLeads();

  // Which pages bring enquiries and bookings
  const byPage = new Map<string, { leads: number; booked: number; kinds: Set<string> }>();
  for (const l of all) {
    const row = byPage.get(l.page) ?? { leads: 0, booked: 0, kinds: new Set<string>() };
    row.leads++;
    row.kinds.add(l.kind);
    if (l.status === "booked" || l.status === "travelled") row.booked++;
    byPage.set(l.page, row);
  }
  const rows = [...byPage.entries()].sort((a, b) => b[1].booked - a[1].booked || b[1].leads - a[1].leads);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Tracking Report</h1>
      <p className="mt-1 text-sm text-slate-600">Pages that bring enquiries and bookings, from {all.length} leads.</p>

      <div className="mt-6 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-3">Page</th><th className="p-3">Enquiry types</th><th className="p-3 text-right">Leads</th><th className="p-3 text-right">Booked</th><th className="p-3 text-right">Rate</th></tr>
          </thead>
          <tbody>
            {rows.map(([page, v]) => (
              <tr key={page} className="border-t border-slate-200">
                <td className="p-3 font-mono text-xs">{page}</td>
                <td className="p-3 capitalize">{[...v.kinds].join(", ")}</td>
                <td className="p-3 text-right tabular-nums">{v.leads}</td>
                <td className="p-3 text-right tabular-nums">{v.booked}</td>
                <td className="p-3 text-right tabular-nums">{Math.round((v.booked / v.leads) * 100)}%</td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={5} className="p-6 text-center text-slate-500">No leads yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
