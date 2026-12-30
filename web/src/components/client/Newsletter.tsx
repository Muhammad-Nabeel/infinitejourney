"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/client";
import { FormCheck, type FormCheckHandle } from "./FormCheck";

export function Newsletter({ placeholder, button, thanks, error }: { placeholder: string; button: string; thanks: string; error: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const check = useRef<FormCheckHandle>(null);
  return (
    <form
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:flex-wrap"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const v = `${new FormData(form).get("contact") ?? ""}`.trim();
        if (!v) return;
        setState("sending");
        const isEmail = v.includes("@");
        try {
          const turnstile = await check.current?.token();
          const res = await fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "newsletter", page: location.pathname, email: isEmail ? v : "", phone: isEmail ? "" : v, details: { Wants: "Fare alerts and offers" }, turnstile }),
          });
          if (!res.ok) throw new Error();
          track("newsletter_signup", { page: location.pathname });
          setState("done");
          form.reset();
        } catch {
          setState("error");
        }
      }}
    >
      <label className="sr-only" htmlFor="news-contact">{placeholder}</label>
      <input id="news-contact" name="contact" required placeholder={placeholder} className="field flex-1" />
      <button className="btn-primary" disabled={state === "sending"}>{button}</button>
      <div className="sm:basis-full">
        <FormCheck ref={check} />
        <p role="status" className="text-sm">{state === "done" ? thanks : state === "error" ? error : ""}</p>
      </div>
    </form>
  );
}
