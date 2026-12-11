"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { logout } from "../login/actions";
import { NAV_COOKIE, adminNav } from "./nav";

/** Left menu: a column on desktop (collapsible to icons), a drawer on small screens. */
export function SideNav({ initialCollapsed }: { initialCollapsed: boolean }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [open, setOpen] = useState(false); // mobile drawer

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${NAV_COOKIE}=${next ? "collapsed" : "open"}; path=/admin; max-age=31536000; samesite=lax`;
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  // Labels hide only on desktop when collapsed; the mobile drawer always shows them.
  const label = collapsed ? "md:sr-only" : "";
  const rowCls = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors";

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-navy-900 px-4 py-3 text-white md:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded-lg p-1.5 hover:bg-white/10">
          <Menu className="size-5" aria-hidden />
        </button>
        <Image src="/images/logo-white.png" alt="Infinite Journey" width={532} height={318} className="h-8 w-auto" />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Admin</span>
      </div>

      {open ? <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setOpen(false)} aria-hidden /> : null}

      <aside
        // Following any link closes the mobile drawer.
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className={`fixed inset-y-0 start-0 z-50 flex w-64 flex-col bg-navy-900 text-white transition-transform md:sticky md:top-0 md:z-auto md:h-dvh md:shrink-0 md:translate-x-0 md:transition-[width] ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-16" : "md:w-64"}`}
      >
        <div className={`flex items-center gap-2 px-4 py-4 ${collapsed ? "md:justify-center md:px-2" : ""}`}>
          <Link href="/admin" className={`flex items-center gap-2 ${collapsed ? "md:hidden" : ""}`}>
            <Image src="/images/logo-white.png" alt="Infinite Journey" width={532} height={318} className="h-10 w-auto" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Admin</span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="ms-auto rounded-lg p-1.5 hover:bg-white/10 md:hidden">
            <X className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : "Collapse"}
            className={`hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white md:block ${collapsed ? "" : "ms-auto"}`}
          >
            {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : <PanelLeftClose className="size-5" aria-hidden />}
          </button>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-2 pb-4">
          {adminNav.map(({ group, items }) => (
            <div key={group} className="mt-4 first:mt-0">
              <p className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${label}`}>{group}</p>
              <ul className="space-y-0.5">
                {items.map(({ href, label: text, icon: Icon, built }) => {
                  const active = isActive(href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        title={collapsed ? text : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`${rowCls} ${collapsed ? "md:justify-center" : ""} ${
                          active ? "bg-white/10 font-medium text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden />
                        <span className={`flex-1 ${label}`}>{text}</span>
                        {!built ? <span className={`size-1.5 rounded-full bg-slate-500 ${collapsed ? "md:hidden" : ""}`} title="Not built yet" /> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-0.5 border-t border-white/10 px-2 py-3">
          <Link href="/" target="_blank" title={collapsed ? "View site" : undefined} className={`${rowCls} text-slate-300 hover:bg-white/5 hover:text-white ${collapsed ? "md:justify-center" : ""}`}>
            <ExternalLink className="size-4 shrink-0" aria-hidden /> <span className={label}>View site</span>
          </Link>
          <form action={logout}>
            <button type="submit" title={collapsed ? "Logout" : undefined} className={`${rowCls} w-full text-slate-300 hover:bg-white/5 hover:text-white ${collapsed ? "md:justify-center" : ""}`}>
              <LogOut className="size-4 shrink-0" aria-hidden /> <span className={label}>Logout</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
