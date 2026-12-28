import type { LeadStatus } from "@/lib/leads";

const badge: Record<LeadStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  quoted: "bg-amber-100 text-amber-800",
  booked: "bg-green-100 text-green-800",
  travelled: "bg-slate-200 text-slate-700",
  lost: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${badge[status]}`}>{status}</span>;
}
