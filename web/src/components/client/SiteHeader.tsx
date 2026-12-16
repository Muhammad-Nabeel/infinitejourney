"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

/**
 * Client parts of the site header (src/components/Chrome.tsx). The links themselves are server-rendered
 * children and appear in the HTML once (docs/FRONTEND_REDESIGN_PLAN.md §7.2): on large screens the panel is
 * `display: contents`, so its service list sits in the bar as a pill rail and the rest opens as a dropdown;
 * on phones the same panel opens as a bottom sheet.
 *
 * The header has no backdrop-filter or transform: either would trap the fixed sheet inside the header box.
 */

const NavContext = createContext<{ open: boolean; setOpen: (v: boolean) => void }>({ open: false, setOpen: () => {} });

export const NAV_PANEL_ID = "site-nav";
const TOGGLE_ID = "site-nav-toggle";

/** Sticky header: solid and more compact once scrolled; owns the menu's open state. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Close after navigating to another page.
  const [path, setPath] = useState(pathname);
  if (path !== pathname) {
    setPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const header = ref.current;
    const sheet = !window.matchMedia("(min-width: 1024px)").matches;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      document.getElementById(TOGGLE_ID)?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (header && !header.contains(e.target as Node)) close();
    };
    // Keyboard users: close when focus moves to something outside the header.
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && header && !header.contains(e.relatedTarget as Node)) close();
    };
    // Dropdown (large screens) closes on page scroll; the phone sheet locks the page instead.
    const onScroll = () => close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    header?.addEventListener("focusout", onFocusOut);
    if (sheet) document.documentElement.style.overflow = "hidden";
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      header?.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      ref={ref}
      data-scrolled={scrolled}
      data-open={open}
      className="group/header sticky z-40 border-b bg-white/95 transition-[background-color,box-shadow,border-color] duration-300 data-[open=true]:z-[70] data-[scrolled=false]:border-transparent data-[scrolled=true]:border-slate-200 data-[scrolled=true]:bg-white data-[scrolled=true]:shadow-md"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      <NavContext.Provider value={{ open, setOpen }}>{children}</NavContext.Provider>
    </header>
  );
}

/** "Menu" button: opens the sheet on phones and the "more" dropdown on large screens. */
export function NavToggle({ label, className = "" }: { label: string; className?: string }) {
  const { open, setOpen } = useContext(NavContext);
  return (
    <button id={TOGGLE_ID} type="button" aria-expanded={open} aria-controls={NAV_PANEL_ID} onClick={() => setOpen(!open)} className={className}>
      {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />} {label}
    </button>
  );
}

/** Close button inside the phone sheet. */
export function NavClose({ label, className = "" }: { label: string; className?: string }) {
  const { setOpen } = useContext(NavContext);
  return (
    <button type="button" onClick={() => { setOpen(false); document.getElementById(TOGGLE_ID)?.focus(); }} className={className} aria-label={label}>
      <X className="size-5" aria-hidden />
    </button>
  );
}

/** The panel holding every header link. Picking a link closes it. */
export function NavPanel({ className, children }: { className: string; children: React.ReactNode }) {
  const { setOpen } = useContext(NavContext);
  return (
    <div id={NAV_PANEL_ID} className={className} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
      {children}
    </div>
  );
}

/** Dimmed page behind the phone sheet; a tap closes the sheet. */
export function NavBackdrop({ className }: { className: string }) {
  const { setOpen } = useContext(NavContext);
  return <div aria-hidden className={className} onClick={() => setOpen(false)} />;
}

/**
 * Header link that marks the page you are on: aria-current="page" on the page itself, data-active on its
 * sub-pages too (so /flights stays highlighted on /flights/lahore-to-jeddah).
 */
export function NavLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  // While pages are prerendered the path is the internal /en/…; the public one has no /en (see LangSwitch).
  const pathname = (usePathname() || "/").replace(/^\/en(?=\/|$)/, "") || "/";
  const exact = pathname === href;
  const active = exact || (href !== "/" && href !== "/ur" && pathname.startsWith(`${href}/`));
  return (
    <Link href={href} aria-current={exact ? "page" : undefined} data-active={active} className={className}>
      {children}
    </Link>
  );
}
