"use client";

import { Children, isValidElement, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A row of cards that scrolls sideways: swiped on phones, with arrow buttons on large screens, four cards at a time.
 * Every card is in the server HTML; only the arrows need JavaScript. An arrow is hidden when there is nothing that way.
 */
export function Slider({ label, labels, children }: { /** Names the list for screen readers. */ label: string; labels: { prev: string; next: string }; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // scrollLeft is negative in Urdu (right to left).
    const at = Math.abs(el.scrollLeft);
    const next = { prev: at > 4, next: at + el.clientWidth < el.scrollWidth - 4 };
    setMore((m) => (m.prev === next.prev && m.next === next.next ? m : next));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(update);
    watch.observe(el);
    return () => watch.disconnect();
  }, [update]);

  const go = (step: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: step * rtl * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-lg transition hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:grid";

  return (
    <div className="relative">
      <ul ref={ref} onScroll={update} aria-label={label} className="slider-row">
        {Children.toArray(children).map((child, i) => (
          <li key={isValidElement(child) && child.key != null ? child.key : i}>{child}</li>
        ))}
      </ul>
      {more.prev ? <button type="button" onClick={() => go(-1)} aria-label={`${labels.prev}: ${label}`} className={`${arrow} -start-6`}><ChevronLeft className="size-6 rtl:rotate-180" aria-hidden /></button> : null}
      {more.next ? <button type="button" onClick={() => go(1)} aria-label={`${labels.next}: ${label}`} className={`${arrow} -end-6`}><ChevronRight className="size-6 rtl:rotate-180" aria-hidden /></button> : null}
    </div>
  );
}
