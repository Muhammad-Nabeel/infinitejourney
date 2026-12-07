"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { enquireOnWhatsApp } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

/** WhatsApp button that pre-fills the package name, travel date and number of travellers. */
export function PackageEnquiry({ packageName, departures, priceBasis }: { packageName: string; departures: string[]; priceBasis: string }) {
  const waLink = useWaLink();
  const upcoming = departures.filter((d) => new Date(d) >= new Date(new Date().toDateString()));
  const [date, setDate] = useState(upcoming[0] ?? "");
  const [own, setOwn] = useState(upcoming.length === 0);
  const [travellers, setTravellers] = useState(2);

  function send() {
    const details = {
      Package: packageName,
      Date: date ? fmt(date) : "Flexible",
      Travellers: travellers,
    };
    enquireOnWhatsApp(
      { kind: "package", details },
      waLink(waMessage(`Assalam o Alaikum, I'm interested in the ${packageName} package.`, details, location.pathname)),
    );
  }

  return (
    <div className="grid gap-3">
      {upcoming.length ? (
        <label className="block">
          <span className="label">Departure</span>
          <select
            className="field"
            value={own ? "own" : date}
            onChange={(e) => {
              if (e.target.value === "own") { setOwn(true); setDate(""); }
              else { setOwn(false); setDate(e.target.value); }
            }}
          >
            {upcoming.map((d) => <option key={d} value={d}>{fmt(d)}</option>)}
            <option value="own">Choose my own date</option>
          </select>
        </label>
      ) : null}
      {own ? (
        <label className="block">
          <span className="label">Travel date</span>
          <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      ) : null}
      <label className="block">
        <span className="label">Travellers</span>
        <input type="number" min={1} max={50} className="field" value={travellers} onChange={(e) => setTravellers(Math.max(1, Math.floor(+e.target.value || 1)))} />
      </label>
      <button type="button" onClick={send} className="btn-wa group mt-1 w-full">
        <WhatsAppIcon /> Ask on WhatsApp <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
      </button>
      <p className="text-xs text-slate-500">Opens WhatsApp with “{packageName}”, your date and {travellers} traveller{travellers > 1 ? "s" : ""} filled in. Prices are {priceBasis}.</p>
    </div>
  );
}
