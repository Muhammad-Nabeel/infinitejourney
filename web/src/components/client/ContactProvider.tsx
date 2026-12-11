"use client";

import { createContext, useCallback, useContext } from "react";
import { defaultContact } from "@/lib/contact-info";
import { waLink } from "@/lib/whatsapp";

/** The WhatsApp number from admin (Contact Details), handed to browser components by the layout. */
const WhatsAppNumber = createContext(defaultContact.whatsapp);

export function ContactProvider({ whatsapp, children }: { whatsapp: string; children: React.ReactNode }) {
  return <WhatsAppNumber.Provider value={whatsapp}>{children}</WhatsAppNumber.Provider>;
}

/** Returns waLink() bound to the current WhatsApp number. */
export function useWaLink() {
  const number = useContext(WhatsAppNumber);
  return useCallback((message: string) => waLink(number, message), [number]);
}
