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
      className="fixed bottom-5 end-5 z-50 hidden items-center gap-2 rounded-full bg-wa-dark px-4 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:brightness-110 sm:flex"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label={label}
    >
      <WhatsAppIcon className="size-6" />
      <span>{label}</span>
    </button>
  );
}
