"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { isoDay } from "@/lib/dates";
import { waMessage } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../brand-icons";
import { useWaLink } from "./ContactProvider";
import { FormCheck, type FormCheckHandle } from "./FormCheck";

/*
 * Shared parts of the two full request forms: the customized Umrah (/umrah-packages/customize) and the travel
 * insurance booking (/travel-insurance/book). Both follow EasyTrip's service-request-form-kit: labelled fields with
 * the error under each one, the visitor's contact details, one submit button, then a reference number.
 */

/* ---------- Fields ---------- */

type FieldProps = { id: string; label: string; required?: boolean; error?: string; hint?: string; className?: string };

const control = (error?: string) => `field h-12 ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`;
const aria = ({ id, error, hint }: FieldProps) => ({ "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined });

function Labelled({ id, label, required, error, hint, className, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label} {required ? <span className="text-red-600" aria-hidden>*</span> : null}
      </label>
      {children}
      {error ? <p id={`${id}-error`} className="mt-1 text-sm text-red-600">{error}</p> : hint ? <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function TextField({ id, label, required, error, hint, className, inputClass = "", ...input }: FieldProps & { inputClass?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "className">) {
  const p = { id, label, required, error, hint, className };
  return (
    <Labelled {...p}>
      <input id={id} required={required} className={`${control(error)} ${inputClass}`} {...aria(p)} {...input} />
    </Labelled>
  );
}

export function SelectField({ id, label, required, error, hint, className, options, ...select }: FieldProps & { options: readonly (readonly [value: string, label: string])[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "className">) {
  const p = { id, label, required, error, hint, className };
  return (
    <Labelled {...p}>
      <select id={id} required={required} className={control(error)} {...aria(p)} {...select}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Labelled>
  );
}

/** A titled group of fields. */
export function FieldGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 text-lg font-bold">{legend}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Today as YYYY-MM-DD in the visitor's time zone; "" in the server HTML, so the two never disagree. */
export const useToday = () => useSyncExternalStore(noStore, today, () => "");
const noStore = () => () => {};
export const today = () => isoDay(new Date());

/* ---------- The visitor's contact details ---------- */

export type Contact = { name: string; phone: string; email: string; message: string };
export type ContactErrors = Partial<Record<"name" | "phone" | "email", string>>;
export const emptyContact: Contact = { name: "", phone: "", email: "", message: "" };

export function contactErrors(c: Contact, t: Dictionary["enquiry"], { emailRequired = false } = {}): ContactErrors {
  const errors: ContactErrors = {};
  const email = c.email.trim();
  if (!c.name.trim()) errors.name = t.errName;
  // At least 7 digits, so "0300" or a stray letter isn't accepted as a number we can call
  if (c.phone.replace(/\D/g, "").length < 7) errors.phone = t.errPhone;
  if (email ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) : emailRequired) errors.email = emailRequired ? t.errEmailRequired : t.errEmail;
  return errors;
}

export function ContactFields({ prefix, t, value, errors, onChange, emailRequired, message }: {
  prefix: string;
  t: Dictionary["enquiry"];
  value: Contact;
  errors: ContactErrors;
  onChange: (patch: Partial<Contact>) => void;
  emailRequired?: boolean;
  /** Label and example of the message box. */
  message: { label: string; placeholder: string };
}) {
  const on = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ [k]: e.target.value });
  return (
    <>
      <TextField className="sm:col-span-2" id={`${prefix}-name`} label={t.name} required error={errors.name} value={value.name} onChange={on("name")} autoComplete="name" />
      <TextField id={`${prefix}-phone`} label={t.phone} required error={errors.phone} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="03XX XXXXXXX" inputClass="text-start" value={value.phone} onChange={on("phone")} />
      <TextField id={`${prefix}-email`} label={emailRequired ? t.emailRequired : t.email} required={emailRequired} error={errors.email} type="email" autoComplete="email" dir="ltr" inputClass="text-start" value={value.email} onChange={on("email")} />
      <Labelled className="sm:col-span-2" id={`${prefix}-message`} label={message.label}>
        <textarea id={`${prefix}-message`} rows={3} value={value.message} onChange={on("message")} placeholder={message.placeholder} className="field resize-none" />
      </Labelled>
      {/* Honeypot: real visitors never see or fill this */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
    </>
  );
}

/* ---------- Sending ---------- */

/** What the server answers. `error` is a message for the visitor; `total` is the price it worked out (insurance). */
type Answer = { ok?: boolean; ref?: string; error?: string; total?: number };

/** Posts the request and keeps its state and the server's answer. */
export function useRequest(url: string) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [answer, setAnswer] = useState<Answer>({});
  const check = useRef<FormCheckHandle>(null);

  async function send(body: Record<string, unknown>, lead: { type: string; page: string }) {
    if (state === "sending") return;
    setState("sending");
    setAnswer({});
    try {
      const turnstile = await check.current?.token();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, turnstile }) });
      const data = (await res.json().catch(() => ({}))) as Answer;
      const saved = res.ok && Boolean(data.ok);
      setAnswer(data);
      setState(saved ? "done" : "error");
      if (saved) track("generate_lead", { lead_type: lead.type, page: lead.page });
    } catch {
      setState("error");
    }
  }
  return { state, answer, send, check };
}

/** Moves to the first field with an error, so nobody has to look for it. Call after the errors are on the screen. */
export const focusFirstError = (form: HTMLFormElement) => requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

export function SubmitRequest({ check, label, sending, error, busy, note }: { /** From useRequest. */ check: React.Ref<FormCheckHandle>; label: string; sending: string; error?: string; busy: boolean; note?: string }) {
  return (
    <div>
      {error ? <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
      <FormCheck ref={check} />
      <button type="submit" disabled={busy} className="btn-primary h-12 w-full">
        {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> {sending}</> : <><Send className="size-4" aria-hidden /> {label}</>}
      </button>
      {note ? <p className="mt-3 text-center text-sm text-slate-600">{note}</p> : null}
    </div>
  );
}

/** The confirmation: much shorter than the form, so the page moves back up to it. */
export function RequestReceived({ t, text, reference, whatsapp, children }: {
  t: Dictionary["enquiry"];
  text: string;
  reference?: string;
  /** What the WhatsApp button types for the visitor. Never passport or CNIC numbers. */
  whatsapp: { intro: string; details: Record<string, string>; source: string; label?: string };
  children?: React.ReactNode;
}) {
  const waLink = useWaLink();
  return (
    <div ref={toTop} role="status" className="scroll-mt-28">
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <CheckCircle2 className="size-12 text-wa-dark" aria-hidden />
        <div>
          <h2 className="text-2xl font-bold">{t.thanksTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-700">{text}</p>
          {reference ? (
            <p className="mt-4 inline-block rounded-full bg-accent-soft px-4 py-1.5 text-sm font-semibold text-navy-900">
              {t.ref}: <span dir="ltr" className="font-mono">{reference}</span>
            </p>
          ) : null}
        </div>
      </div>
      {children}
      <p className="text-center">
        <a
          href={waLink(waMessage(`${whatsapp.intro}${reference ? ` (Ref ${reference})` : ""}.`, whatsapp.details))}
          target="_blank"
          rel="noopener"
          data-track-source={whatsapp.source}
          className="btn-wa"
        >
          <WhatsAppIcon /> {whatsapp.label ?? t.chatNow}
        </a>
      </p>
    </div>
  );
}

const toTop = (el: HTMLElement | null) => el?.scrollIntoView({ block: "start" });
