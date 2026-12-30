"use client";

import { createContext, useContext, useEffect, useImperativeHandle, useRef } from "react";

/*
 * Cloudflare Turnstile on the public forms (Admin → Settings → Spam protection). The script loads when the visitor
 * first enters a form, never with the page. Most visitors see nothing; a checkbox appears only when Cloudflare asks
 * for one. The server checks the token: src/lib/form-protection.ts.
 */

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
const turnstile = () => (window as unknown as { turnstile?: Turnstile }).turnstile;

/** The site key from admin, handed over by the layout. Empty = protection is off. */
const SiteKey = createContext("");

export function FormCheckProvider({ siteKey, children }: { siteKey: string; children: React.ReactNode }) {
  return <SiteKey.Provider value={siteKey}>{children}</SiteKey.Provider>;
}

let script: Promise<void> | null = null;

function loadScript() {
  script ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      script = null; // the next try loads it again
      reject(new Error("Turnstile did not load"));
    };
    document.head.append(s);
  });
  return script;
}

/** How long sending waits for Cloudflare. Not counted while the visitor has a checkbox to tick. */
const WAIT_MS = 20_000;

export type FormCheckHandle = {
  /** A token for one request; "" when there is none (protection off, or the check failed). */
  token: () => Promise<string>;
};

/** Goes inside the <form>, above the button. Call ref.current.token() when sending and add it to the body as `turnstile`. */
export function FormCheck({ ref }: { ref: React.Ref<FormCheckHandle> }) {
  const siteKey = useContext(SiteKey);
  const box = useRef<HTMLDivElement>(null);
  const check = useRef<FormCheckHandle | null>(null);
  useImperativeHandle(ref, () => ({ token: async () => (await check.current?.token()) ?? "" }), []);

  useEffect(() => {
    const el = box.current;
    if (!siteKey || !el) return;
    let id = "";
    let token = "";
    let gone = false;
    let waiting: ((token: string) => void) | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const answer = (value: string) => {
      clearTimeout(timer);
      if (waiting) {
        waiting(value);
        waiting = null;
      } else token = value;
    };

    const start = async () => {
      try {
        await loadScript();
      } catch {
        return answer("");
      }
      if (gone || id) return;
      id = turnstile()?.render(el, {
        sitekey: siteKey,
        appearance: "interaction-only",
        size: "flexible",
        theme: "light",
        language: document.documentElement.lang || "auto",
        "response-field": false,
        callback: answer,
        "expired-callback": () => (token = ""),
        "error-callback": () => answer(""),
        "unsupported-callback": () => answer(""),
        "before-interactive-callback": () => clearTimeout(timer),
      }) ?? "";
      if (!id) answer("");
    };

    let used = false;
    check.current = {
      token: () =>
        new Promise((resolve) => {
          // A token counts once: ask for a new one after the first try
          if (used && !token && id) turnstile()?.reset(id);
          used = true;
          if (token) {
            resolve(token);
            token = "";
            return;
          }
          waiting = resolve;
          timer = setTimeout(() => answer(""), WAIT_MS);
          if (!id) void start();
        }),
    };

    const form = el.closest("form");
    const onFocus = () => void start();
    form?.addEventListener("focusin", onFocus, { once: true });
    return () => {
      gone = true;
      form?.removeEventListener("focusin", onFocus);
      answer("");
      check.current = null;
      if (id) turnstile()?.remove(id);
    };
  }, [siteKey]);

  return siteKey ? <div ref={box} /> : null;
}
