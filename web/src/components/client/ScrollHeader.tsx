"use client";

import { useEffect, useState } from "react";

/** Header that becomes solid and more compact once the page is scrolled. */
export function ScrollHeader({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      data-scrolled={scrolled}
      className="group/header sticky z-40 border-b transition-[background-color,box-shadow,border-color] duration-300 data-[scrolled=false]:border-transparent data-[scrolled=false]:bg-white/85 data-[scrolled=false]:backdrop-blur data-[scrolled=true]:border-slate-200 data-[scrolled=true]:bg-white data-[scrolled=true]:shadow-md"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      {children}
    </header>
  );
}
