"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BedDouble, Landmark, Map, Plane, Stamp } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { enquireOnWhatsApp, track } from "@/lib/client";
import { waLink, waMessage } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../brand-icons";
import { FlightSearchForm } from "../search/FlightSearchForm";

type Tab = "flights" | "umrah" | "hotels" | "visa" | "tours";
type Opt = { value: string; label: string };

type Props = {
  t: Dictionary["search"];
  visaOptions: Opt[]; // value = path
  tourOptions: string[];
  departureCities: string[];
  initialTab?: Tab;
  presetFrom?: string;
  presetTo?: string;
  tabs?: Tab[];
  locale: "en" | "ur";
};

const icons = { flights: Plane, umrah: Landmark, hotels: BedDouble, visa: Stamp, tours: Map };

function fmtMonth(v: string) {
  if (!v) return "";
  const [y, m] = v.split("-");
  return new Date(+y, +m - 1, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });
}

export function SearchBox({ t, visaOptions, tourOptions, departureCities, initialTab = "flights", presetFrom = "", presetTo = "", tabs = ["flights", "umrah", "hotels", "visa", "tours"], locale }: Props) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const router = useRouter();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => `${f.get(k) ?? ""}`.trim();

    if (tab === "visa") {
      const path = g("country");
      track("search_visa", { country: path });
      if (path) router.push(locale === "ur" ? `/ur${path}` : path);
      return;
    }

    let intro = "";
    let details: Record<string, string> = {};
    if (tab === "umrah") {
      intro = "Assalam o Alaikum, I would like an Umrah quote.";
      details = { Month: fmtMonth(g("month")) || "Flexible", Nights: g("nights"), "Departure city": g("city"), Travellers: g("travellers"), Hotels: g("stars") };
      track("search_umrah", { nights: g("nights") });
    } else if (tab === "hotels") {
      intro = "Assalam o Alaikum, I would like hotel rates.";
      details = { City: g("city"), "Check-in": g("checkin"), "Check-out": g("checkout"), Rooms: g("rooms"), Guests: g("travellers") };
      track("search_hotels", { city: g("city") });
    } else {
      intro = "Assalam o Alaikum, I would like a tour quote.";
      details = { Destination: g("destination"), Month: fmtMonth(g("month")), Travellers: g("travellers") };
      track("search_tours", { destination: g("destination") });
    }
    enquireOnWhatsApp({ kind: tab, details }, waLink(waMessage(intro, details, location.pathname)));
  }

  const submitLabel = { flights: "", umrah: t.submitUmrah, hotels: t.submitHotels, visa: t.submitVisa, tours: t.submitTours }[tab];

  return (
    // No overflow-hidden on the card: it would cut off the airport dropdown. The tab bar rounds its own top corners.
    <div className="card text-navy-900 shadow-xl">
      {tabs.length > 1 ? (
        <div role="tablist" className="flex overflow-x-auto rounded-t-[var(--radius-card)] border-b border-slate-200 bg-slate-50">
          {tabs.map((k) => {
            const Icon = icons[k];
            return (
              <button
                key={k}
                role="tab"
                type="button"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-semibold sm:px-5 ${tab === k ? "border-b-2 border-brand bg-white text-brand-dark" : "text-slate-600 hover:text-navy-900"}`}
              >
                <Icon className="size-4" aria-hidden /> {t.tabs[k]}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Flights: one shared form for the homepage, /flights and every route page */}
      {tab === "flights" ? (
        <FlightSearchForm t={t} locale={locale} presetFrom={presetFrom} presetTo={presetTo} />
      ) : (
      <form onSubmit={submit} className="p-4 sm:p-6" key={tab}>
        {tab === "umrah" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label={t.month}><input name="month" type="month" className="field" /></Field>
            <Field label={t.nights}>
              <select name="nights" defaultValue="14" className="field">{["7", "14", "21", "28"].map((n) => <option key={n}>{n}</option>)}</select>
            </Field>
            <Field label={t.departureCity}>
              <select name="city" className="field">{departureCities.map((c) => <option key={c}>{c}</option>)}</select>
            </Field>
            <Field label={t.travellers}><input name="travellers" type="number" min={1} defaultValue={2} className="field" /></Field>
            <Field label={t.hotelStars}>
              <select name="stars" defaultValue="4-star" className="field"><option>3-star</option><option>4-star</option><option>5-star</option></select>
            </Field>
          </div>
        )}

        {tab === "hotels" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label={t.city}><input name="city" required className="field" placeholder="Makkah, Madinah, Dubai…" /></Field>
            <Field label={t.checkIn}><input name="checkin" type="date" required className="field" /></Field>
            <Field label={t.checkOut}><input name="checkout" type="date" required className="field" /></Field>
            <Field label={t.rooms}><input name="rooms" type="number" min={1} defaultValue={1} className="field" /></Field>
            <Field label={t.travellers}><input name="travellers" type="number" min={1} defaultValue={2} className="field" /></Field>
          </div>
        )}

        {tab === "visa" && (
          <div className="grid gap-3 sm:max-w-md">
            <Field label={t.country}>
              <select name="country" className="field">{visaOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            </Field>
          </div>
        )}

        {tab === "tours" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t.destination}>
              <select name="destination" className="field">{tourOptions.map((o) => <option key={o}>{o}</option>)}</select>
            </Field>
            <Field label={t.month}><input name="month" type="month" className="field" /></Field>
            <Field label={t.travellers}><input name="travellers" type="number" min={1} defaultValue={2} className="field" /></Field>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" className={tab === "visa" ? "btn-primary" : "btn-wa"}>
            {tab === "visa" ? null : <WhatsAppIcon />} {submitLabel}
          </button>
          {tab !== "visa" ? <span className="text-xs text-slate-500">{t.opensWhatsapp}</span> : null}
        </div>
      </form>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
