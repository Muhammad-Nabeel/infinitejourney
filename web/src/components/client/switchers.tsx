"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useSyncExternalStore } from "react";

/* ---------- Language switch: same page in the other language ---------- */
export function LangSwitch({ label }: { label: string }) {
  // While pages are prerendered, the path is the internal one the proxy rewrote to (/en/visa); the public URL is /visa.
  const pathname = (usePathname() || "/").replace(/^\/en(?=\/|$)/, "") || "/";
  const isUr = pathname === "/ur" || pathname.startsWith("/ur/");
  const target = isUr ? pathname.replace(/^\/ur/, "") || "/" : pathname === "/" ? "/ur" : `/ur${pathname}`;
  return (
    <Link href={target} hrefLang={isUr ? "en" : "ur"} className="rounded-full px-2 py-1 font-semibold hover:bg-white/10" prefetch={false}>
      {label}
    </Link>
  );
}

/* ---------- Currency: PKR default, GBP / AED / SAR for overseas Pakistanis ---------- */
type Cur = "PKR" | "GBP" | "AED" | "SAR";
const KEY = "ij-currency";
const EVT = "ij-currency";

function readCurrency(): Cur {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "GBP" || v === "AED" || v === "SAR") return v;
  } catch {}
  return "PKR";
}
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
const useCurrency = () => useSyncExternalStore(subscribe, readCurrency, () => "PKR" as Cur);

/** PKR per 1 unit, from Admin → Settings → Business Details (set once in the layout). */
type Rates = Record<Exclude<Cur, "PKR">, number | null>;
const RatesContext = createContext<Rates>({ GBP: null, AED: null, SAR: null });
export function RatesProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

export function CurrencySwitch({ label }: { label: string }) {
  const cur = useCurrency();
  const rates = useContext(RatesContext);
  const available = (Object.entries(rates) as [Exclude<Cur, "PKR">, number | null][]).filter(([, r]) => r);
  if (!available.length) return null; // hidden until staff set exchange rates in admin
  return (
    <label className="flex items-center gap-1">
      <span className="sr-only">{label}</span>
      <select
        value={cur}
        onChange={(e) => {
          try {
            localStorage.setItem(KEY, e.target.value);
          } catch {}
          window.dispatchEvent(new Event(EVT));
        }}
        className="rounded-md bg-transparent px-1 py-0.5 font-semibold focus:outline-none [&>option]:text-navy-900"
      >
        <option value="PKR">PKR</option>
        {available.map(([c]) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </label>
  );
}

/** Price in PKR, or approximately converted if the visitor picked another currency. */
export function Price({ pkr, className = "" }: { pkr: number; className?: string }) {
  const cur = useCurrency();
  const rates = useContext(RatesContext);
  const rate = cur === "PKR" ? null : rates[cur];
  if (!rate) return <span className={className}>PKR {pkr.toLocaleString("en-PK")}</span>;
  return (
    <span className={className} title={`PKR ${pkr.toLocaleString("en-PK")}`}>
      ≈ {cur} {Math.round(pkr / rate).toLocaleString("en-GB")}
    </span>
  );
}
