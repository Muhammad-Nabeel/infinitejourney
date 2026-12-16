"use client";

import { WhatsAppIcon } from "../brand-icons";
import { enquireOnWhatsApp } from "@/lib/client";
import { useWaLink } from "@/components/client/ContactProvider";

/** Floating WhatsApp button on every page, pre-filled with the page the visitor is on. */
export function WhatsAppFloat({ label }: { label: string }) {
  const waLink = useWaLink();
  return (
    <button
      type="button"
      onClick={() => {
        const pageTitle = document.title.split("|")[0].trim();
        const msg = `Assalam o Alaikum, I'm on your page "${pageTitle}" and would like more details.\n(${location.href})`;
        enquireOnWhatsApp({ kind: "whatsapp", details: { "Page title": pageTitle } }, waLink(msg));
      }}
      className="btn-wa fixed bottom-5 end-5 z-50 hidden px-4 py-3 shadow-lg shadow-black/20 sm:flex"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label={label}
    >
      <WhatsAppIcon className="size-6" />
      <span>{label}</span>
    </button>
  );
}
