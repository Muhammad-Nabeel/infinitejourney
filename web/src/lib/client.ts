"use client";

type Payload = {
  kind: string;
  details: Record<string, string | number | undefined>;
  name?: string;
  phone?: string;
  email?: string;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

/** Analytics event to GA4 (directly or through Google Tag Manager) and Meta Pixel (no-op if not configured). */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (window.gtag) window.gtag("event", event, params);
  else if (window.dataLayer) {
    window.dataLayer.push({ event, ...params });
    // Tag Manager keeps every value until it is replaced: clear them, or a lead's details would be sent with the next click.
    window.dataLayer.push(Object.fromEntries(Object.keys(params).map((k) => [k, undefined])));
  }
  if (event === "generate_lead") window.fbq?.("track", "Lead", params);
}

function currentLocale() {
  return document.documentElement.lang === "ur" ? "ur" : "en";
}

/** Saves a WhatsApp tap in Bookings. No generate_lead: it has no contact details, so it is not a conversion. Uses sendBeacon so it survives opening WhatsApp. */
export function logLead(p: Payload) {
  const details: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.details)) if (v !== undefined && `${v}` !== "") details[k] = `${v}`;
  const body = JSON.stringify({ ...p, details, page: location.pathname, locale: currentLocale() });
  const blob = new Blob([body], { type: "application/json" });
  if (!navigator.sendBeacon?.("/api/leads", blob)) {
    fetch("/api/leads", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }
}

/** Log the lead, then open WhatsApp with the message typed. Call inside the click/submit handler. */
export function enquireOnWhatsApp(p: Payload, waUrl: string) {
  logLead(p);
  track("whatsapp_click", { source: p.kind });
  window.open(waUrl, "_blank", "noopener");
}
