"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Users, Luggage } from "lucide-react";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { findTransport, transportPlaces, vehicleMisfit, type TransportLocation, type TransportRoute } from "@/lib/transport";
import { boxBorder, boxClass, boxInput, boxLabel, searchForm } from "../search/styles";
import { Price } from "./switchers";

const Places = ({ list }: { list: TransportLocation[] }) => (
  <>
    <option value="">Choose…</option>
    {[...new Set(list.map((l) => l.city))].map((city) => (
      <optgroup key={city} label={city}>
        {list.filter((l) => l.city === city).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
      </optgroup>
    ))}
  </>
);

/** Pick-up and drop-off → every vehicle with its fixed price. "Book" opens the enquiry form with the journey filled in. */
export function TransportSearch({ routes, locale }: { routes: TransportRoute[]; locale: "en" | "ur" }) {
  const uid = useId();
  const [f, setF] = useState({ from: "", to: "", date: "", passengers: "2", bags: "2" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value, ...(k === "from" ? { to: "" } : {}) }));
  const pickups = transportPlaces(routes);
  const drops = f.from ? transportPlaces(routes, f.from) : [];
  const route = f.from && f.to ? findTransport(routes, f.from, f.to) : undefined;
  const place = (id: string) => pickups.concat(drops).find((l) => l.id === id)?.name ?? "";
  const passengers = Math.max(1, Number(f.passengers) || 1);
  const bags = Math.max(0, Number(f.bags) || 0);
  const box = `${boxClass} ${boxBorder()}`;

  return (
    <div className={searchForm}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.4fr_1fr_0.7fr_0.7fr]">
        <label className={box}><span className={boxLabel}>Pick-up</span><select value={f.from} onChange={set("from")} className={boxInput}><Places list={pickups} /></select></label>
        <label className={box}><span className={boxLabel}>Drop-off</span><select value={f.to} onChange={set("to")} disabled={!f.from} className={boxInput}><Places list={drops} /></select></label>
        <label className={box}><span className={boxLabel}>Date (optional)</span><input type="date" value={f.date} onChange={set("date")} className={boxInput} /></label>
        <label className={box}><span className={boxLabel}>Passengers</span><input type="number" min={1} max={60} value={f.passengers} onChange={set("passengers")} className={boxInput} /></label>
        <label className={box}><span className={boxLabel}>Large bags</span><input type="number" min={0} max={60} value={f.bags} onChange={set("bags")} className={boxInput} /></label>
      </div>
      <div aria-live="polite" id={`${uid}-results`}>
        {route ? (
          <>
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {route.fares.map(({ vehicle: v, price }) => {
                const misfit = vehicleMisfit(v, passengers, bags);
                return (
                  <li key={v.id} className={`flex flex-wrap items-center justify-between gap-3 p-4 ${misfit ? "bg-slate-50 text-slate-500" : ""}`}>
                    <div>
                      <p className="font-semibold">{v.name}</p>
                      <p className="flex gap-4 text-sm text-slate-600"><span className="inline-flex items-center gap-1"><Users className="size-4" aria-hidden /> {v.seats} passengers</span><span className="inline-flex items-center gap-1"><Luggage className="size-4" aria-hidden /> {v.bags} bags</span></p>
                      {misfit ? <p className="text-sm font-medium">{misfit}</p> : null}
                    </div>
                    <div className="flex items-center gap-4">
                      <strong className="text-lg"><Price pkr={price} /></strong>
                      {misfit ? null : (
                        <Link rel="nofollow" href={href(locale, enquiryPath("transport", href(locale, "/transport"), { "Pick-up": place(f.from), "Drop-off": place(f.to), Date: f.date, Passengers: passengers, Bags: bags, Vehicle: v.name, Price: `PKR ${price.toLocaleString("en-PK")}` }))} aria-label={`Book ${v.name}`} className="btn-primary px-4 py-2 text-sm">
                          Book <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            {route.notes ? <p className="mt-3 text-sm text-slate-600">{route.notes}</p> : null}
          </>
        ) : (
          <p className="text-sm text-slate-600">Choose a pick-up and a drop-off to see the vehicles and their fixed prices.</p>
        )}
      </div>
    </div>
  );
}
