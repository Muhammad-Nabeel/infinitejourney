"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { SnapGrid } from "../ij/SnapGrid";
import { PillSelect } from "../search/styles";

export type VisaResult = { slug: string; region: string; /** Lowest price in PKR; null = on request, or in another currency. */ price: number | null; /** The card, rendered on the server. */ card: React.ReactNode };

const chip = "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/**
 * The visa cards on /visa, as EasyTrip's visa-results.tsx: a count, region buttons and sorting. The search in the hero
 * opens a visa's page directly. Every card is in the server HTML, and the buttons never change the URL
 * (docs/FRONTEND_REDESIGN_PLAN.md §7 rules 6 and 15).
 */
export function VisaResults({ items, regions, s }: { items: VisaResult[]; regions: { key: string; title: string }[]; s: Dictionary["visaResults"] }) {
  const [region, setRegion] = useState("");
  const [sort, setSort] = useState("recommended");

  const shown = region ? items.filter((v) => v.region === region) : items;
  const list = sort === "price" ? [...shown].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) || 0) : shown;
  // Sorting by price needs at least two prices to compare.
  const sortable = shown.filter((v) => v.price !== null).length > 1;

  return (
    <div id="visa-results">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-semibold">{(list.length === 1 ? s.one : s.many).replace("{n}", String(list.length))}</p>
        {sortable ? (
          <PillSelect label={s.sort} value={sort} onChange={setSort} options={[{ value: "recommended", label: s.recommended }, { value: "price", label: s.lowest }]} />
        ) : null}
      </div>
      {regions.length > 1 ? (
        <div role="group" aria-label={s.region} className="mb-6 flex flex-wrap gap-2">
          {[{ key: "", title: s.allRegions }, ...regions].map((r) => (
            <button
              key={r.key || "all"}
              type="button"
              aria-pressed={region === r.key}
              onClick={() => setRegion(r.key)}
              className={`${chip} border-slate-300 text-slate-700 hover:border-logo-navy aria-pressed:border-logo-navy aria-pressed:bg-logo-navy aria-pressed:text-white`}
            >
              {r.title} <span className="text-xs opacity-75">{r.key ? items.filter((v) => v.region === r.key).length : items.length}</span>
            </button>
          ))}
        </div>
      ) : null}
      <SnapGrid cols="even" stack>
        {list.map((v) => <div key={v.slug} className="h-full">{v.card}</div>)}
      </SnapGrid>
    </div>
  );
}
