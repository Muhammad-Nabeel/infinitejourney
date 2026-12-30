"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/client";
import { FormCheck, type FormCheckHandle } from "./FormCheck";

export type QField = {
  name: string;
  label: string;
  type?: "text" | "number" | "month" | "date" | "select" | "textarea" | "tel" | "email";
  options?: string[];
  defaultValue?: string;
  required?: boolean;
  full?: boolean; // span both columns
  value?: string; // a select controlled by the parent
  onChange?: (value: string) => void;
};

type Props = {
  kind: string;
  title: string;
  fields: QField[];
  submitLabel: string;
  note?: string;
  /** Shown above the button, e.g. the total. */
  summary?: React.ReactNode;
  labels: { sending: string; thanks: string; error: string; ref: string };
};

function pretty(type: QField["type"], v: string) {
  if (type === "month" && v) {
    const [y, m] = v.split("-");
    return new Date(+y, +m - 1, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });
  }
  return v;
}

/**
 * Form on the visa and contact pages. It is saved in Admin → Bookings and shows a reference number; an
 * adviser then follows up on WhatsApp or by phone. Ask for a name and phone in `fields`.
 */
export function QuoteForm({ kind, title, fields, submitLabel, note, summary, labels }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");
  const check = useRef<FormCheckHandle>(null);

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

    setState("sending");
    try {
      const turnstile = await check.current?.token();
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, details, name, phone, email, page: location.pathname, locale: document.documentElement.lang, turnstile }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string };
      if (!res.ok || !data.ok) throw new Error();
      setRef(data.ref ?? "");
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
              <select name={f.name} {...(f.value === undefined ? { defaultValue: f.defaultValue } : { value: f.value })} onChange={(e) => f.onChange?.(e.target.value)} required={f.required} className="field">
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.type === "textarea" ? (
              <textarea name={f.name} rows={4} defaultValue={f.defaultValue} required={f.required} className="field" />
            ) : (
              <input name={f.name} type={f.type ?? "text"} defaultValue={f.defaultValue} onChange={(e) => f.onChange?.(e.target.value)} required={f.required} min={f.type === "number" ? 1 : undefined} {...(f.type === "tel" ? { pattern: "(\\D*\\d){7,}\\D*", title: "At least 7 digits", autoComplete: "tel" } : f.name === "name" ? { autoComplete: "name" } : {})} className="field" />
            )}
          </label>
        ))}
      </div>
      {summary}
      <FormCheck ref={check} />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} className="btn-primary">
          {state === "sending" ? labels.sending : submitLabel}
        </button>
        {note ? <span className="text-sm text-slate-500">{note}</span> : null}
      </div>
      <p role="status" className="mt-3 text-sm">
        {state === "done" ? <span className="text-wa-dark">{labels.thanks}{ref ? <> {labels.ref}: <span dir="ltr" className="font-mono font-semibold">{ref}</span></> : null}</span> : state === "error" ? <span className="text-red-600">{labels.error}</span> : null}
      </p>
    </form>
  );
}
