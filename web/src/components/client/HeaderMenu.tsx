"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The header "Menu" dropdown. Closes by itself when the visitor taps or clicks anywhere else,
 * scrolls, presses Escape, picks a link, or moves to another page.
 */
export function HeaderMenu({ summary, children }: { summary: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  // Close after navigating to another page
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const close = () => { el.open = false; };
    const onPointer = (e: PointerEvent) => { if (el.open && !el.contains(e.target as Node)) close(); };
    const onScroll = () => { if (el.open) close(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) { close(); el.querySelector("summary")?.focus(); }
    };
    const onClickInside = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("a")) close(); };
    // Keyboard users: close when focus leaves the menu
    // (only when focus moves to another element, so a tap on the menu's own padding doesn't close it)
    const onFocusOut = (e: FocusEvent) => { if (el.open && e.relatedTarget && !el.contains(e.relatedTarget as Node)) close(); };

    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    el.addEventListener("click", onClickInside);
    el.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      el.removeEventListener("click", onClickInside);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <details ref={ref} className="group relative">
      {summary}
      {children}
    </details>
  );
}
