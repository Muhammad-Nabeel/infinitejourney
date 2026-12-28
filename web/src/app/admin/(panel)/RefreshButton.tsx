"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

/** Loads the page's data again without leaving it. */
export function RefreshButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" onClick={() => start(() => router.refresh())} disabled={pending} aria-label={label} title={label} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-900">
      <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} aria-hidden />
    </button>
  );
}
