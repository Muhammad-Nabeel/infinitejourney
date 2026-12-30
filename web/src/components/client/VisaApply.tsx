"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { lowestPrice, type Visa } from "@/lib/visas";
import { Amount } from "../insurance/Amount";
import { QuoteForm, type QField } from "./QuoteForm";

/*
 * The visa type a customer picks on a visa page. The price card, the phone bar and the application form share it, so the
 * price follows the choice everywhere. Until a type is picked they show the lowest price ("From …"), which is also what
 * the server HTML has.
 */

type Options = Visa["options"];
/** Sent to staff as it is, so it stays in English. */
const NOT_SURE = "Not sure yet";
type Labels = { from: string; askPrice: string; below: string; type: string; notSure: string; perPerson: string; confirmed: string; total: string };

const VisaTypeContext = createContext<{ options: Options; type: string; setType: (t: string) => void; l: Labels } | null>(null);

function useVisaType() {
  const c = useContext(VisaTypeContext);
  if (!c) throw new Error("Use inside VisaTypeProvider");
  const picked = c.options.length === 1 ? c.options[0] : c.options.find((o) => o.name === c.type);
  const low = lowestPrice(c.options);
  // A picked type without a price is on request, not "From" the price of another type.
  const price = picked ? (picked.price === null ? null : { price: picked.price, currency: picked.currency }) : low;
  return { ...c, picked, price };
}

export function VisaTypeProvider({ options, labels: l, children }: { options: Options; labels: Labels; children: React.ReactNode }) {
  const [type, setType] = useState("");
  const value = useMemo(() => ({ options, type, setType, l }), [options, type, l]);
  return <VisaTypeContext.Provider value={value}>{children}</VisaTypeContext.Provider>;
}

/** The price of the picked type, or the lowest one. */
export function VisaPriceNow() {
  const { options, picked, price, l } = useVisaType();
  return <span aria-live="polite">{price ? <Amount value={price.price} currency={price.currency} /> : options.length > 1 && !picked ? l.below : l.askPrice}</span>;
}

/** The line above the price: the picked type, or "From". */
export function VisaPriceLabel() {
  const { options, picked, price, l } = useVisaType();
  return options.length > 1 ? <span dir="auto">{picked ? picked.name : price ? l.from : l.type}</span> : null;
}

/** The line below the price. */
export function VisaPriceBasis() {
  const { price, l } = useVisaType();
  return <>{price ? l.perPerson : l.confirmed}</>;
}

/** The type selector in the price card. Nothing to choose with one type. */
export function VisaTypeSelect() {
  const { options, type, setType, l } = useVisaType();
  if (options.length < 2) return null;
  return (
    <label className="mb-4 block">
      <span className="label">{l.type}</span>
      <select value={type} onChange={(e) => setType(e.target.value)} className="field">
        <option value="">{l.notSure}</option>
        {options.map((o) => <option key={o.name}>{o.name}</option>)}
      </select>
    </label>
  );
}

/** The application form: the visa type is the shared one, and the total follows the type and the number of travellers. */
export function VisaApplyForm({ fields, ...form }: Omit<React.ComponentProps<typeof QuoteForm>, "kind" | "summary">) {
  const { options, type, setType, picked, price, l } = useVisaType();
  const [travellers, setTravellers] = useState(1);
  const typeField: QField[] = options.length > 1
    ? [{ name: "type", label: "Visa type", type: "select", options: [NOT_SURE, ...options.map((o) => o.name)], full: true, value: type || NOT_SURE, onChange: (v) => setType(v === NOT_SURE ? "" : v) }]
    : [];
  const all = [...typeField, ...fields.map((f) => (f.name === "travellers" ? { ...f, onChange: (v: string) => setTravellers(Math.max(1, Math.floor(+v || 1))) } : f))];

  return (
    // The form empties itself after it is sent
    <div onReset={() => { setType(""); setTravellers(1); }}>
      <QuoteForm
        {...form}
        kind="visa"
        fields={all}
        summary={picked && price ? (
          <p aria-live="polite" className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 rounded-xl bg-accent-soft/70 px-4 py-3">
            <span className="text-sm text-slate-700"><span dir="auto">{picked.name}</span>: <Amount value={price.price} currency={price.currency} /> × {travellers}</span>
            <span className="font-semibold">{l.total}: <span className="text-lg font-bold"><Amount value={price.price * travellers} currency={price.currency} /></span></span>
          </p>
        ) : null}
      />
    </div>
  );
}
