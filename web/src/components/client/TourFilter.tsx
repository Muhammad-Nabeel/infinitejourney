"use client";

import { useState } from "react";

type Group = { key: string; label: string; options: { value: string; label: string }[] };
type Labels = { legend: string; all: string; showing: string; none: string };

/**
 * Filter chips over the server-rendered tour cards (docs/FRONTEND_REDESIGN_PLAN.md §4a; §7 rules 6 and 15).
 * Every card stays in the HTML, so every tour link stays crawlable; a filter only hides the cards that don't match,
 * and the URL never changes, so no new indexable URLs. A card carries data-tour="type:islamic length:mid"; a list
 * marked data-tour-list hides its whole section when none of its cards is left.
 */
export function TourFilter({ groups, labels }: { groups: Group[]; labels: Labels }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  function choose(key: string, value: string) {
    const next = { ...picked, [key]: value };
    setPicked(next);

    let shown = 0;
    const cards = [...document.querySelectorAll<HTMLElement>("[data-tour]")];
    for (const card of cards) {
      const tags = (card.dataset.tour ?? "").split(" ");
      const match = Object.entries(next).every(([k, v]) => !v || tags.includes(`${k}:${v}`));
      (card.closest("li") ?? card).hidden = !match;
      if (match) shown++;
    }
    for (const list of document.querySelectorAll<HTMLElement>("[data-tour-list]")) {
      const any = [...list.querySelectorAll<HTMLElement>("[data-tour]")].some((c) => !(c.closest("li") ?? c).hidden);
      (list.closest("section") ?? list).hidden = !any;
    }
    const filtered = Object.values(next).some(Boolean);
    setStatus(!filtered ? "" : shown ? labels.showing.replace("{shown}", String(shown)).replace("{total}", String(cards.length)) : labels.none);
  }

  return (
    <div className="glass-panel max-w-3xl p-4 sm:p-5">
      <p className="font-semibold">{labels.legend}</p>
      {groups.map((g) => (
        <div key={g.key} role="group" aria-label={g.label} className="mt-3 flex flex-wrap items-center gap-2">
          <span className="w-full text-sm text-white/75 sm:w-auto sm:min-w-20" aria-hidden>{g.label}</span>
          {[{ value: "", label: labels.all }, ...g.options].map((o) => (
            <button
              key={o.value || "all"}
              type="button"
              aria-pressed={(picked[g.key] ?? "") === o.value}
              onClick={() => choose(g.key, o.value)}
              className="rounded-full border border-white/30 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-night"
            >
              {o.label}
            </button>
          ))}
        </div>
      ))}
      <p role="status" className="mt-3 min-h-5 text-sm text-white/85">{status}</p>
    </div>
  );
}
