"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowRight, BedDouble, CalendarDays, Landmark, Map, MapPin, Moon, Plane, Stamp, Star, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { FlightSearchForm } from "../search/FlightSearchForm";
import { useGoToEnquiry } from "../search/enquiry";
import { InputBox, searchButton, SelectBox } from "../search/styles";

// Only /hotels shows the hotel form (server-rendered there); the flight pages never load its code
const HotelSearchForm = dynamic(() => import("../search/HotelSearchForm").then((m) => m.HotelSearchForm));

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
  const goToEnquiry = useGoToEnquiry(locale);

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

    if (tab === "umrah") {
      goToEnquiry("umrah", { Month: fmtMonth(g("month")) || "Flexible", Nights: g("nights"), "Departure city": g("city"), Travellers: g("travellers"), Hotels: g("stars") }, { nights: g("nights") });
    } else {
      goToEnquiry("tours", { Destination: g("destination"), Month: fmtMonth(g("month")) || "Flexible", Travellers: g("travellers") }, { destination: g("destination") });
    }
  }

  const submitLabel = { flights: "", umrah: t.submitUmrah, hotels: "", visa: t.submitVisa, tours: t.submitTours }[tab];

  return (
    // No overflow-hidden on the card: it would cut off the airport dropdown. The tab bar rounds its own top corners.
    <div className="card text-navy-900 shadow-xl">
      {/* Tabs on phones and tablets only: on desktop the header already links to each service, which has its own search */}
      {tabs.length > 1 ? (
        <div role="tablist" className="flex overflow-x-auto lg:hidden rounded-t-[var(--radius-card)] border-b border-slate-200 bg-slate-50">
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

      {/* Flights: one shared form for the homepage, /flights and every route page. Hotels uses the same calendar. */}
      {tab === "flights" ? (
        <FlightSearchForm t={t} locale={locale} presetFrom={presetFrom} presetTo={presetTo} />
      ) : tab === "hotels" ? (
        <HotelSearchForm t={t} locale={locale} />
      ) : (
      // Fields and button on one row from 1024px, like the flight search
      <form onSubmit={submit} className="p-4 sm:p-6" key={tab}>
        {tab === "umrah" && (
          <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
            <InputBox label={t.month} name="month" type="month" icon={<CalendarDays className="size-4" />} />
            <SelectBox label={t.nights} name="nights" defaultValue="14" icon={<Moon className="size-4" />}>
              {["7", "14", "21", "28"].map((n) => <option key={n}>{n}</option>)}
            </SelectBox>
            <SelectBox label={t.departureCity} name="city" icon={<MapPin className="size-4" />}>
              {departureCities.map((c) => <option key={c}>{c}</option>)}
            </SelectBox>
            <InputBox label={t.travellers} name="travellers" type="number" inputMode="numeric" min={1} max={50} defaultValue={2} icon={<Users className="size-4" />} />
            <SelectBox label={t.hotelStars} name="stars" defaultValue="4-star" icon={<Star className="size-4" />}>
              <option>3-star</option><option>4-star</option><option>5-star</option>
            </SelectBox>
            <SubmitButton label={submitLabel} />
          </div>
        )}

        {tab === "visa" && (
          <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,28rem)_auto] lg:justify-start">
            <SelectBox label={t.country} name="country" icon={<Stamp className="size-4" />}>
              {visaOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </SelectBox>
            <SubmitButton label={submitLabel} />
          </div>
        )}

        {tab === "tours" && (
          <div className="grid items-start gap-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
            <SelectBox label={t.destination} name="destination" icon={<Map className="size-4" />}>
              {tourOptions.map((o) => <option key={o}>{o}</option>)}
            </SelectBox>
            <InputBox label={t.month} name="month" type="month" icon={<CalendarDays className="size-4" />} />
            <InputBox label={t.travellers} name="travellers" type="number" inputMode="numeric" min={1} max={50} defaultValue={2} icon={<Users className="size-4" />} />
            <SubmitButton label={submitLabel} />
          </div>
        )}
      </form>
      )}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  return (
    <button type="submit" className={`${searchButton} sm:col-span-full lg:col-span-1`}>
      {label} <ArrowRight className="btn-arrow size-5" aria-hidden />
    </button>
  );
}
