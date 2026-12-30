"use client";

import { useId, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";
import { FormCheck, type FormCheckHandle } from "./FormCheck";

type Props = {
  t: Dictionary["enquiry"];
  kind: string;
  kindLabel: string;
  details: Record<string, string>;
  /** Page the search was made on: stored as the lead's page so the tracking report credits it. */
  src: string;
  locale: "en" | "ur";
};

type Field = "name" | "phone" | "email";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
// At least 7 digits, so "0300" or a stray letter isn't accepted as a number we can call
const phoneOk = (v: string) => v.replace(/\D/g, "").length >= 7;

/** Second step after a search: contact details, saved as a lead with a reference number. */
export function EnquiryForm({ t, kind, kindLabel, details, src, locale }: Props) {
  const uid = useId();
  const waLink = useWaLink();
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");
  const check = useRef<FormCheckHandle>(null);
  const id = (f: string) => `${uid}-${f}`;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k in errors) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const next: Partial<Record<Field, string>> = {};
    if (!name) next.name = t.errName;
    if (!phoneOk(phone)) next.phone = t.errPhone;
    if (email && !emailOk(email)) next.email = t.errEmail;
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }

    setState("sending");
    try {
      const website = `${new FormData(e.currentTarget).get("website") ?? ""}`;
      const turnstile = await check.current?.token();
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, page: src, locale, name, phone, email, website, turnstile, details: { ...details, Message: form.message.trim() } }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string };
      if (!res.ok || !data.ok) throw new Error();
      setRef(data.ref ?? "");
      setState("done");
      track("generate_lead", { lead_type: kind, page: src });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    const intro = `Assalam o Alaikum, I sent a ${kindLabel.toLowerCase()} enquiry on your website${ref ? ` (Ref ${ref})` : ""}.`;
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
        <CheckCircle2 className="size-12 text-wa-dark" aria-hidden />
        <div>
          <h2 className="text-2xl font-bold">{t.thanksTitle}</h2>
          <p className="mt-2 text-slate-700">{t.thanksText.replace("{name}", form.name.trim())}</p>
          {ref ? (
            <p className="mt-4 inline-block rounded-full bg-accent-soft px-4 py-1.5 text-sm font-semibold text-navy-900">
              {t.ref}: <span dir="ltr" className="font-mono">{ref}</span>
            </p>
          ) : null}
        </div>
        <a
          href={waLink(waMessage(intro, { Name: form.name.trim(), ...details }))}
          target="_blank"
          rel="noopener"
          data-track-source={`${kind}_enquiry`}
          className="btn-wa"
        >
          <WhatsAppIcon /> {t.chatNow}
        </a>
      </div>
    );
  }

  const input = (f: Field) =>
    `field h-12 ${errors[f] ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`;
  const err = (f: Field) =>
    errors[f] ? <p id={`${id(f)}-error`} role="alert" className="mt-1 text-sm text-red-600">{errors[f]}</p> : null;
  const a11y = (f: Field) => ({ "aria-invalid": errors[f] ? true : undefined, "aria-describedby": errors[f] ? `${id(f)}-error` : undefined });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <div>
        <h2 className="text-xl font-bold">{t.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{t.intro}</p>
      </div>
      {/* Honeypot: real visitors never see or fill this */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div>
        <label htmlFor={id("name")} className="label">{t.name} <span className="text-red-600" aria-hidden>*</span></label>
        <input id={id("name")} value={form.name} onChange={set("name")} autoComplete="name" required className={input("name")} {...a11y("name")} />
        {err("name")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("phone")} className="label">{t.phone} <span className="text-red-600" aria-hidden>*</span></label>
          <input id={id("phone")} type="tel" dir="ltr" value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" placeholder="03XX XXXXXXX" required className={`${input("phone")} text-start`} {...a11y("phone")} />
          {err("phone")}
        </div>
        <div>
          <label htmlFor={id("email")} className="label">{t.email}</label>
          <input id={id("email")} type="email" dir="ltr" value={form.email} onChange={set("email")} autoComplete="email" className={`${input("email")} text-start`} {...a11y("email")} />
          {err("email")}
        </div>
      </div>

      <div>
        <label htmlFor={id("message")} className="label">{t.message}</label>
        <textarea id={id("message")} rows={3} value={form.message} onChange={set("message")} placeholder={t.messagePlaceholder} className="field resize-none" />
      </div>

      {state === "error" ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{t.failed}</p> : null}

      <div>
        <FormCheck ref={check} />
        <button type="submit" disabled={state === "sending"} className="btn-primary h-12 w-full">
          {state === "sending" ? <><Loader2 className="size-4 animate-spin" aria-hidden /> {t.sending}</> : <><Send className="size-4" aria-hidden /> {t.submit}</>}
        </button>
      </div>
      <p className="text-center text-xs text-slate-500">{t.privacy}</p>
    </form>
  );
}
