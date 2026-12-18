import { Children, isValidElement } from "react";

/**
 * A list of cards: a swipeable row on phones, a grid from sm up, optionally "bento" (first card 2×2 on large
 * screens; give its cards ratio="bento"; use a multiple of 3 cards: other counts leave an empty cell). Every card is in the server HTML: there is no carousel script
 * (rules 5–6, 22 in docs/FRONTEND_REDESIGN_PLAN.md §7). Each child becomes an <li> of one <ul>.
 */

const COLS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export function SnapGrid({ children, cols = 3, bento = false, stack = false, className = "" }: { children: React.ReactNode; cols?: keyof typeof COLS; bento?: boolean; /** A page's main listing: stacked on phones instead of a swipeable row. */ stack?: boolean; className?: string }) {
  const items = Children.toArray(children);
  if (!items.length) return null;
  return (
    <ul className={`${stack ? "grid gap-4" : "snap-row"} lg:gap-6 ${COLS[cols]} ${bento ? "lg:auto-rows-[15rem] lg:[&>li:first-child]:col-span-2 lg:[&>li:first-child]:row-span-2" : ""} ${className}`}>
      {items.map((child, i) => (
        <li key={isValidElement(child) && child.key != null ? child.key : i}>{child}</li>
      ))}
    </ul>
  );
}
