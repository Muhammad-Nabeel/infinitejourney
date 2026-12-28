import type { Ga4Report } from "@/lib/ga4";

// Neighbours in this order stay distinct for colour-blind readers, and each is at least 3:1 on white. "Other" is grey.
const colors = ["#1565c0", "#12a594", "#7c5cf0", "#d6409f"];
const otherColor = "#94a3b8";

const percent = (share: number) => (share < 1 ? "<1%" : `${Math.round(share)}%`);

/** Ring of session shares beside the list that names them. */
export function SourcesChart({ sources }: { sources: Ga4Report["sources"] }) {
  const items = sources.map((s, i) => ({
    ...s,
    color: colors[i] ?? otherColor,
    start: sources.slice(0, i).reduce((sum, x) => sum + x.share, 0),
  }));
  const gap = items.length > 1 ? 0.6 : 0;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-5">
      {/* The list beside it gives the same names and numbers. */}
      <svg viewBox="0 0 36 36" className="size-32 shrink-0 -rotate-90" aria-hidden>
        {items.map((s) => (
          <circle key={s.label} cx="18" cy="18" r="15" fill="none" stroke={s.color} strokeWidth="5" pathLength={100} strokeDasharray={`${Math.max(s.share - gap, 0.4)} 100`} strokeDashoffset={-s.start}>
            <title>{`${s.label}: ${percent(s.share)}`}</title>
          </circle>
        ))}
      </svg>
      <ul className="min-w-48 flex-1 space-y-2.5 text-sm">
        {items.map((s) => (
          <li key={s.label} className="flex items-center gap-2.5">
            <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
            <span className="min-w-0 flex-1 break-words text-slate-700">{s.label}</span>
            <span className="font-semibold tabular-nums text-navy-900">{percent(s.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
