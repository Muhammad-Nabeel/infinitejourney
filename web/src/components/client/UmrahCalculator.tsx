"use client";

import { useState } from "react";
import type { calculatorRates as Rates } from "@/data/umrah";
import { enquireOnWhatsApp } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";
import { Price } from "./switchers";

type Stars = 3 | 4 | 5;
const sharingSize = { double: 2, triple: 3, quad: 4 } as const;

export function UmrahCalculator({ rates }: { rates: typeof Rates }) {
  const waLink = useWaLink();
  const [travellers, setTravellers] = useState(4);
  const [makkahNights, setMakkahNights] = useState(7);
  const [madinahNights, setMadinahNights] = useState(7);
  const [makkahStars, setMakkahStars] = useState<Stars>(4);
  const [madinahStars, setMadinahStars] = useState<Stars>(4);
  const [sharing, setSharing] = useState<keyof typeof sharingSize>("quad");

  const rooms = Math.max(1, Math.ceil(travellers / sharingSize[sharing]));
  const mk = rates.roomPerNight.makkah[makkahStars];
  const md = rates.roomPerNight.madinah[madinahStars];
  const ready = [rates.flightPerPerson, rates.visaPerPerson, rates.transportPerPerson, mk, md].every((v) => typeof v === "number");

  const total = ready
    ? travellers * (rates.flightPerPerson! + rates.visaPerPerson! + rates.transportPerPerson!) + rooms * (makkahNights * mk! + madinahNights * md!)
    : null;

  const details = {
    Travellers: travellers,
    "Room sharing": sharing,
    Makkah: `${makkahNights} nights, ${makkahStars}-star`,
    Madinah: `${madinahNights} nights, ${madinahStars}-star`,
    Estimate: total ? `PKR ${Math.round(total / travellers).toLocaleString("en-PK")} per person` : "",
  };

  const num = (v: string, min = 0) => Math.max(min, Math.floor(+v || 0));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="card grid gap-4 p-6 sm:grid-cols-2">
        <label className="block"><span className="label">Travellers</span><input type="number" min={1} value={travellers} onChange={(e) => setTravellers(num(e.target.value, 1))} className="field" /></label>
        <label className="block"><span className="label">Room sharing</span>
          <select value={sharing} onChange={(e) => setSharing(e.target.value as keyof typeof sharingSize)} className="field">
            <option value="double">Double (2 per room)</option><option value="triple">Triple (3 per room)</option><option value="quad">Quad (4 per room)</option>
          </select>
        </label>
        <label className="block"><span className="label">Nights in Makkah</span><input type="number" min={0} value={makkahNights} onChange={(e) => setMakkahNights(num(e.target.value))} className="field" /></label>
        <label className="block"><span className="label">Makkah hotel</span>
          <select value={makkahStars} onChange={(e) => setMakkahStars(+e.target.value as Stars)} className="field"><option value={3}>3-star</option><option value={4}>4-star</option><option value={5}>5-star</option></select>
        </label>
        <label className="block"><span className="label">Nights in Madinah</span><input type="number" min={0} value={madinahNights} onChange={(e) => setMadinahNights(num(e.target.value))} className="field" /></label>
        <label className="block"><span className="label">Madinah hotel</span>
          <select value={madinahStars} onChange={(e) => setMadinahStars(+e.target.value as Stars)} className="field"><option value={3}>3-star</option><option value={4}>4-star</option><option value={5}>5-star</option></select>
        </label>
      </div>

      <div className="card flex flex-col p-6">
        <p className="text-sm text-slate-600">Estimated cost</p>
        {total ? (
          <>
            <p className="mt-1 text-4xl font-bold"><Price pkr={Math.round(total / travellers)} /></p>
            <p className="text-sm text-slate-600">per person · total <Price pkr={total} /> for {travellers} travellers, {rooms} room{rooms > 1 ? "s" : ""}</p>
            <p className="mt-3 text-xs text-slate-500">An estimate from typical rates{rates.checked ? ` checked ${rates.checked}` : ""}. Your final price depends on dates, flights and hotel availability.</p>
          </>
        ) : (
          <p className="mt-2 text-slate-700">Our team is updating this season&apos;s rates. Send your choices and we will reply with an exact quote.</p>
        )}
        <button
          type="button"
          className="btn-wa mt-auto"
          onClick={() => enquireOnWhatsApp({ kind: "umrah-calculator", details }, waLink(waMessage("Assalam o Alaikum, I used your Umrah calculator and would like an exact quote.", details, location.pathname)))}
        >
          <WhatsAppIcon /> Get my exact quote
        </button>
      </div>
    </div>
  );
}
