/**
 * Decorative motifs of the redesign (docs/FRONTEND_REDESIGN_PLAN.md §1). All are aria-hidden, contain no text
 * and no ids (so repeating them on a page never creates duplicate ids), and flip for Urdu (RTL).
 */

/** Lucide's infinity path: the brand mark at the end of a section rule. */
const INFINITY = "M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z";

/**
 * Thin gradient rule ending in ∞, under a section heading.
 * `mono`: all in the current text colour, for the horizon-gradient panel, where the gradient would not show.
 */
export function InfinityRule({ className = "", mono = false }: { className?: string; mono?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex items-center gap-2 ${className}`}>
      <span className={`h-0.5 w-14 rounded-full ${mono ? "bg-current" : "bg-gradient-to-r from-horizon-from to-horizon-to rtl:bg-gradient-to-l"}`} />
      <svg viewBox="0 0 24 24" focusable="false" className={`size-5 ${mono ? "" : "text-horizon-from"}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

/** A drawn mountain landscape at dawn, for a card whose photo staff have not added yet. */
export function MountainArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 0h300v200H0z" className="fill-[#bfe3fb]" />
      <circle cx="222" cy="62" r="24" className="fill-[#ffe3a8]" />
      <path d="M0 130 52 78l30 28 48-58 50 60 34-30 86 74v48H0z" className="fill-[#7fb6de]" />
      <path d="m130 48 21 25-13-4-9 8-8-7-9 1zM52 78l14 13-9-1-6 5-9-7z" className="fill-white" />
      <path d="m0 160 60-36 52 30 62-44 58 42 68-30v78H0z" className="fill-[#3d83bd]" />
      <path d="M0 182c60-26 104 4 160-8s92-22 140-6v32H0z" className="fill-[#143f75]" />
    </svg>
  );
}
