"use client";

import { useState } from "react";
import { enquireOnWhatsApp, track } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";

export type QField = {
  name: string;
  label: string;
  type?: "text" | "number" | "month" | "date" | "select" | "textarea" | "tel" | "email";
  options?: string[];
  defaultValue?: string;
  required?: boolean;
  full?: boolean; // span both columns
};

type Props = {
  kind: string;
  title: string;
  intro: string; // first line of the WhatsApp message
  fields: QField[];
  submitLabel: string;
  note?: string;
  /** "whatsapp": open WhatsApp with details (default). "direct": send to staff and show a thank-you. */
  mode?: "whatsapp" | "direct";
  labels?: { sending: string; thanks: string; error: string };
};

function pretty(type: QField["type"], v: string) {
  if (type === "month" && v) {
    const [y, m] = v.split("-");
    return new Date(+y, +m - 1, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });
  }
  return v;
}

/** "Get a quote" form used on Umrah, tour, hotel, visa and contact pages. */
export function QuoteForm({ kind, title, intro, fields, submitLabel, note, mode = "whatsapp", labels }: Props) {
  const waLink = useWaLink();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (`${fd.get("website") ?? ""}`) return; // honeypot
    const details: Record<string, string> = {};
    let name = "", phone = "", email = "";
    for (const f of fields) {
      const v = pretty(f.type, `${fd.get(f.name) ?? ""}`.trim());
      if (f.name === "name") name = v;
      else if (f.name === "phone") phone = v;
      else if (f.name === "email") email = v;
      else if (v) details[f.label] = v;
    }

    if (mode === "whatsapp") {
      enquireOnWhatsApp({ kind, details, name, phone, email }, waLink(waMessage(intro, { Name: name, ...details }, location.pathname)));
      return;
    }

    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, details, name, phone, email, page: location.pathname, locale: document.documentElement.lang }),
      });
      if (!res.ok) throw new Error();
      track("generate_lead", { lead_type: kind, page: location.pathname });
      setState("done");
      form.reset();
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.name} className={`block ${f.full || f.type === "textarea" ? "sm:col-span-2" : ""}`}>
            <span className="label">{f.label}</span>
            {f.type === "select" ? (
              <select name={f.name} defaultValue={f.defaultValue} required={f.required} className="field">
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.type === "textarea" ? (
              <textarea name={f.name} rows={4} defaultValue={f.defaultValue} required={f.required} className="field" />
            ) : (
              <input name={f.name} type={f.type ?? "text"} defaultValue={f.defaultValue} required={f.required} min={f.type === "number" ? 1 : undefined} className="field" />
            )}
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} className={mode === "whatsapp" ? "btn-wa" : "btn-primary"}>
          {mode === "whatsapp" ? <WhatsAppIcon /> : null}
          {state === "sending" ? labels?.sending ?? "Sending…" : submitLabel}
        </button>
        {note ? <span className="text-sm text-slate-500">{note}</span> : null}
      </div>
      <p role="status" className="mt-3 text-sm">
        {state === "done" ? <span className="text-wa-dark">{labels?.thanks}</span> : state === "error" ? <span className="text-red-600">{labels?.error}</span> : null}
      </p>
    </form>
  );
}
