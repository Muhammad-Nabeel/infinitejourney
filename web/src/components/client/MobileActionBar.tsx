"use client";

import { Phone } from "lucide-react";
import { enquireOnWhatsApp, track } from "@/lib/client";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";

/** Sticky WhatsApp / Call bar on phones (hidden from 640px up, where the floating button shows). Package pages swap it for PackageBookingBar (globals.css). */
export function MobileActionBar({ phone, phoneLabel, callLabel, waLabel }: { phone: string; phoneLabel: string; callLabel: string; waLabel: string }) {
  const waLink = useWaLink();
  return (
    <div
      data-action-bar
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white/95 px-3 pt-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <a href={`tel:${phone}`} onClick={() => track("phone_click", { source: "mobile_bar" })} className="btn-primary whitespace-nowrap px-3 py-2.5" aria-label={`${callLabel} ${phoneLabel}`}>
        <Phone className="size-5" aria-hidden /> {callLabel}
      </a>
      <button
        type="button"
        onClick={() => {
          const title = document.title.split("|")[0].trim();
          enquireOnWhatsApp({ kind: "whatsapp", details: { "Page title": title } }, waLink(`Assalam o Alaikum, I'm on your page "${title}" and would like more details.\n(${location.href})`));
        }}
        className="btn-wa whitespace-nowrap px-3 py-2.5"
      >
        <WhatsAppIcon className="size-5" /> {waLabel}
      </button>
    </div>
  );
}
