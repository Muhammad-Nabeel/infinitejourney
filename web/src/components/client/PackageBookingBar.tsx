"use client";

import { Phone } from "lucide-react";

/**
 * Booking bar on phones for a package page (docs/FRONTEND_REDESIGN_PLAN.md §4b): the price, Call and a button to
 * the booking card (#book), where the visitor picks a date and travellers and sends the request. It replaces the site-wide Call/WhatsApp bar on these pages: globals.css
 * hides [data-action-bar] when [data-booking-bar] is on the page. Same height, so the body padding still fits.
 */
export function PackageBookingBar({ price, phone, phoneLabel, callLabel, quoteLabel, quoteHref = "#book" }: { /** Server-rendered price line. */ price: React.ReactNode; phone: string; phoneLabel: string; callLabel: string; quoteLabel: string; /** Section the button jumps to. */ quoteHref?: string }) {
  return (
    <div
      data-booking-bar
      className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-3 pt-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div dir="auto" className="min-w-0 flex-1 text-sm leading-tight">{price}</div>
      <a href={`tel:${phone}`} data-track-source="booking_bar" className="btn-primary size-11 shrink-0 p-0" aria-label={`${callLabel} ${phoneLabel}`}>
        <Phone className="size-5" aria-hidden />
      </a>
      <a href={quoteHref} className="btn-primary shrink-0 whitespace-nowrap px-4 py-2.5">{quoteLabel}</a>
    </div>
  );
}
