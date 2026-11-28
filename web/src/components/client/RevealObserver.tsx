"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Reveals [data-reveal] elements once as they scroll into view.
 * - Never hides anything already on screen, and never runs for reduced-motion users.
 * - Fail-safe: anything still pending after 2.5s is shown, so content can't stay faded.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='shown'])"));
    const below = els.filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    below.forEach((el) => (el.dataset.reveal = "pending"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.reveal = "shown";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    below.forEach((el) => io.observe(el));

    const failSafe = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>("[data-reveal='pending']").forEach((el) => (el.dataset.reveal = "shown"));
    }, 2500);
    const onScroll = () => {
      // Fast scrolling or jumping to an anchor: reveal anything already passed.
      document.querySelectorAll<HTMLElement>("[data-reveal='pending']").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.dataset.reveal = "shown";
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.clearTimeout(failSafe);
      window.removeEventListener("scroll", onScroll);
      document.querySelectorAll<HTMLElement>("[data-reveal='pending']").forEach((el) => (el.dataset.reveal = "shown"));
    };
  }, [pathname]);

  return null;
}
