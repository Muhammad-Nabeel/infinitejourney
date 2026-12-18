"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

type Item = { label: string; keywords: string; href: string };
type Labels = { find: string; placeholder: string; go: string; none: string };

/**
 * Country search in the /visa hero (docs/FRONTEND_REDESIGN_PLAN.md §4a). The browser's own suggestion list
 * (<datalist>) offers the countries as you type; Show visa opens the first match. The input has no name and the
 * form no action, so a search never creates a ?query URL (§7 rule 15). Every country is linked in the grid below.
 */
export function VisaFinder({ items, labels }: { items: Item[]; labels: Labels }) {
  const id = useId();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [miss, setMiss] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const hit = items.find((i) => i.label.toLowerCase() === q) ?? items.find((i) => i.keywords.includes(q));
    if (hit) {
      setMiss("");
      router.push(hit.href);
    } else {
      setMiss(query.trim());
    }
  }

  return (
    <form role="search" onSubmit={onSubmit} className="glass-panel max-w-2xl p-4 sm:p-5">
      <label htmlFor={id} className="font-semibold">{labels.find}</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="search"
          list={`${id}-list`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setMiss("");
          }}
          placeholder={labels.placeholder}
          autoComplete="off"
          className="field"
        />
        <datalist id={`${id}-list`}>
          {items.map((i) => <option key={i.href} value={i.label} />)}
        </datalist>
        <button type="submit" className="btn-primary shrink-0">
          <Search className="size-4" aria-hidden /> {labels.go}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-white/85">{miss ? labels.none.replace("{query}", miss) : ""}</p>
    </form>
  );
}
