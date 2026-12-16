/**
 * Decorative motifs of the redesign (docs/FRONTEND_REDESIGN_PLAN.md §1). Both are aria-hidden, contain no text
 * and no ids (so repeating them on a page never creates duplicate ids), and flip for Urdu (RTL).
 */

/** Lucide's infinity path: the brand mark at the end of a section rule. */
const INFINITY = "M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z";

/** Thin gradient rule ending in ∞, under a section heading. */
export function InfinityRule({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex items-center gap-2 ${className}`}>
      <span className="h-0.5 w-14 rounded-full bg-gradient-to-r from-horizon-from to-horizon-to rtl:bg-gradient-to-l" />
      <svg viewBox="0 0 24 24" focusable="false" className="size-5 text-horizon-from" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={INFINITY} />
      </svg>
    </span>
  );
}

/**
 * Dashed flight path that loops like ∞, behind route cards and "how to book" steps.
 * Put it inside an element with data-reveal: it is then drawn once when that element scrolls into view
 * (globals.css). Without data-reveal, or with reduced motion, it is simply shown.
 */
export function FlightArc({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none" className={`flight-arc text-horizon-from rtl:-scale-x-100 ${className}`}>
      <path d="M4 66C70 66 96 14 150 14s66 52 100 52 60-52 100-52c24 0 38 10 46 20" stroke="currentColor" strokeWidth="2" strokeDasharray="5 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx="4" cy="66" r="4" fill="currentColor" />
      <circle cx="396" cy="34" r="4" fill="currentColor" />
    </svg>
  );
}
