"use client";

import { useId, useState } from "react";
import { ArrowLeftRight, ArrowRight, ChevronDown, PlaneLanding, PlaneTakeoff, Plus, Users, X } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { AirportField } from "./AirportField";
import { CountPopover } from "./CountPopover";
import { DateField, formatDate, startOfToday } from "./DateField";
import { useGoToEnquiry } from "./enquiry";
import { searchButton } from "./styles";

type Trip = "oneway" | "return" | "multi";
type Leg = { from: string; to: string; date?: Date };
type Errors = Record<string, string>;

const MAX_LEGS = 5;
const CABINS = ["Economy", "Premium economy", "Business", "First"] as const;

/** "Lahore (LHE)" -> "lahore", so Dubai (DXB) and Dubai (DWC) count as the same city. */
const cityOf = (s: string) => s.replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase();
const later = (a: Date, b?: Date) => (b && b > a ? b : a);

type Props = {
  t: Dictionary["search"];
  locale: "en" | "ur";
  presetFrom?: string;
  presetTo?: string;
};

/** The flight search used on the homepage, /flights and every route page. */
export function FlightSearchForm({ t, locale, presetFrom = "", presetTo = "" }: Props) {
  const goToEnquiry = useGoToEnquiry(locale);
  const uid = useId();
  const [trip, setTrip] = useState<Trip>("return");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabin, setCabin] = useState<(typeof CABINS)[number]>("Economy");
  const [direct, setDirect] = useState(false);
  const [flexible, setFlexible] = useState(false);
  const [legs, setLegs] = useState<Leg[]>([{ from: presetFrom, to: presetTo }]);
  const [returnDate, setReturnDate] = useState<Date>();
  const [errors, setErrors] = useState<Errors>({});
  // Taken once on the client; only used inside the calendars, which never render on the server
  const [today] = useState(startOfToday);
  const dir = locale === "ur" ? "rtl" : "ltr";
  const fid = (name: string, i = 0) => `${uid}-${name}-${i}`;

  const clearError = (...keys: string[]) =>
    setErrors((e) => {
      if (!keys.some((k) => e[k])) return e;
      const next = { ...e };
      keys.forEach((k) => delete next[k]);
      return next;
    });

  function updateLeg(i: number, patch: Partial<Leg>) {
    setLegs((ls) =>
      ls.map((l, j) => {
        if (j === i) return { ...l, ...patch };
        // A later flight can't be before this one: clear its date if it now is
        if (j > i && patch.date && l.date && l.date < patch.date) return { ...l, date: undefined };
        return l;
      }),
    );
    if (i === 0 && patch.date) setReturnDate((r) => (r && r < patch.date! ? undefined : r));
    clearError(...Object.keys(patch).map((k) => `${k}-${i}`));
  }

  function swap(i: number) {
    const l = legs[i];
    updateLeg(i, { from: l.to, to: l.from });
  }

  function chooseTrip(next: Trip) {
    setTrip(next);
    setErrors({});
    // Multi-city starts with two flights; the second leaves from where the first lands
    if (next === "multi" && legs.length < 2) setLegs((ls) => [...ls, { from: ls[0].to, to: "" }]);
  }

  function addLeg() {
    setLegs((ls) => (ls.length >= MAX_LEGS ? ls : [...ls, { from: ls[ls.length - 1].to, to: "" }]));
  }

  function removeLeg(i: number) {
    setLegs((ls) => ls.filter((_, j) => j !== i));
    setErrors({});
  }

  function validate(active: Leg[]): Errors {
    const e: Errors = {};
    const now = startOfToday();
    active.forEach((l, i) => {
      if (!l.from.trim()) e[`from-${i}`] = t.errFrom;
      if (!l.to.trim()) e[`to-${i}`] = t.errTo;
      else if (l.from.trim() && cityOf(l.from) === cityOf(l.to)) e[`to-${i}`] = t.errSame;
      if (!l.date) e[`date-${i}`] = t.errDate;
      else if (l.date < now) e[`date-${i}`] = t.errPast;
    });
    if (trip === "return") {
      if (!returnDate) e["return-0"] = t.errReturn;
      else if (returnDate < now) e["return-0"] = t.errPast;
    }
    return e;
  }

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const active = trip === "multi" ? legs : legs.slice(0, 1);
    const found = validate(active);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      const [name, i] = first.split("-");
      document.getElementById(fid(name, +i))?.focus();
      return;
    }

    const pax = [`${adults} adult(s)`, children ? `${children} child(ren)` : "", infants ? `${infants} infant(s)` : ""].filter(Boolean).join(", ");
    const extras = {
      Passengers: pax,
      Cabin: cabin,
      "Direct only": direct ? "Yes" : "",
      "Flexible dates": flexible ? "Yes (±3 days)" : "",
    };

    let details: Record<string, string>;
    if (trip === "multi") {
      details = { Trip: "Multi-city" };
      active.forEach((l, i) => (details[`Flight ${i + 1}`] = `${l.from} → ${l.to}, ${formatDate(l.date!)}`));
      details = { ...details, ...extras };
    } else {
      const l = active[0];
      details = {
        Trip: trip === "oneway" ? "One-way" : "Return",
        From: l.from,
        To: l.to,
        Depart: formatDate(l.date!),
        Return: trip === "return" && returnDate ? formatDate(returnDate) : "",
        ...extras,
      };
    }
    goToEnquiry("flights", details, { from: active[0].from, to: active[active.length - 1].to, trip });
  }

  const route = (l: Leg, i: number) => (
    <div className="flex flex-col items-stretch sm:flex-row sm:items-start sm:gap-2">
      <AirportField
        id={fid("from", i)}
        label={t.from}
        icon={<PlaneTakeoff className="size-[18px]" />}
        value={l.from}
        onChange={(v) => updateLeg(i, { from: v })}
        placeholder={t.fromPlaceholder}
        noResults={t.noAirport}
        error={errors[`from-${i}`]}
      />
      <SwapButton label={t.swap} onClick={() => swap(i)} />
      <AirportField
        id={fid("to", i)}
        label={t.to}
        icon={<PlaneLanding className="size-[18px]" />}
        value={l.to}
        onChange={(v) => updateLeg(i, { to: v })}
        placeholder={t.toPlaceholder}
        noResults={t.noAirport}
        error={errors[`to-${i}`]}
      />
    </div>
  );

  const travellers = adults + children + infants;
  const submitButton = (
    <button type="submit" className={searchButton}>
      {t.submitFlights} <ArrowRight className="btn-arrow size-5" aria-hidden />
    </button>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 p-4 sm:p-6">
      {/* Controls row, as on EasyTrip: trip type on the left; direct, flexible, travellers and cabin on the right */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{t.tripType}</legend>
          {([["oneway", t.oneWay], ["return", t.return], ["multi", t.multiCity]] as const).map(([v, l]) => (
            <label
              key={v}
              className="cursor-pointer rounded-full border border-slate-300 px-4 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:border-logo-navy has-[:checked]:border-logo-navy has-[:checked]:bg-logo-navy has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40"
            >
              <input type="radio" name="trip" value={v} checked={trip === v} onChange={() => chooseTrip(v)} className="sr-only" /> {l}
            </label>
          ))}
        </fieldset>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={direct} onChange={(e) => setDirect(e.target.checked)} className="size-4 accent-navy-900" /> {t.directOnly}</label>
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} className="size-4 accent-navy-900" /> {t.flexible}</label>
          <div className="flex items-center gap-2">
          <CountPopover
            id={fid("pax")}
            variant="pill"
            summary={`${travellers} ${travellers === 1 ? t.traveller : t.travellers}`}
            icon={<Users className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={[
              { key: "adults", label: t.adults, hint: t.adultsHint, value: adults, min: 1, max: 9, onChange: (n) => { setAdults(n); setInfants((x) => Math.min(x, n)); } },
              { key: "children", label: t.children, hint: t.childrenHint, value: children, min: 0, max: 9, onChange: setChildren },
              // One infant per adult: each sits on an adult's lap
              { key: "infants", label: t.infants, hint: t.infantsHint, value: infants, min: 0, max: adults, onChange: setInfants },
            ]}
          />
          <label className="relative inline-flex items-center rounded-full border border-slate-300 bg-white hover:border-slate-400 focus-within:ring-2 focus-within:ring-brand/30">
            <span className="sr-only">{t.cabin}</span>
            <select value={cabin} onChange={(e) => setCabin(e.target.value as (typeof CABINS)[number])} className="cursor-pointer appearance-none rounded-full bg-transparent py-1.5 ps-3.5 pe-8 text-sm font-medium text-navy-900 outline-none">
              {CABINS.map((c, i) => <option key={c} value={c}>{[t.economy, t.premiumEconomy, t.business, t.first][i]}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 size-3.5 text-slate-500" aria-hidden />
          </label>
          </div>
        </div>
      </div>

      {trip !== "multi" ? (
        // Fields row: From ⇄ To | Depart | Return | button, on one line from 1024px
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto]">
          {route(legs[0], 0)}
          <div className="grid grid-cols-2 items-start gap-3">
            <DateField
              id={fid("date")}
              label={t.depart}
              placeholder={t.datePlaceholder}
              value={legs[0].date}
              onChange={(d) => updateLeg(0, { date: d })}
              min={today}
              error={errors["date-0"]}
              dir={dir}
            />
            {/* Stays in place on one-way trips: picking a date here makes it a return trip */}
            <DateField
              id={fid("return")}
              label={t.returnDate}
              placeholder={trip === "return" ? t.datePlaceholder : t.addReturn}
              value={trip === "return" ? returnDate : undefined}
              onChange={(d) => { setReturnDate(d); if (trip !== "return") chooseTrip("return"); clearError("return-0"); }}
              min={later(today, legs[0].date)}
              error={errors["return-0"]}
              dir={dir}
            />
          </div>
          {submitButton}
        </div>
      ) : (
        <div className="grid gap-3">
          {legs.map((l, i) => (
            <div key={i} role="group" aria-labelledby={fid("leg", i)} className="grid items-start gap-3 lg:grid-cols-[4.5rem_minmax(0,2.4fr)_minmax(0,1fr)_2.5rem]">
              <h3 id={fid("leg", i)} className="text-sm font-semibold text-navy-900 lg:pt-5">{t.flight} {i + 1}</h3>
              {route(l, i)}
              <DateField
                id={fid("date", i)}
                label={t.depart}
                placeholder={t.datePlaceholder}
                value={l.date}
                onChange={(d) => updateLeg(i, { date: d })}
                min={later(today, i > 0 ? legs[i - 1].date : undefined)}
                error={errors[`date-${i}`]}
                dir={dir}
              />
              {i >= 2 ? (
                <button type="button" onClick={() => removeLeg(i)} aria-label={`${t.removeFlight} ${i + 1}`} className="inline-flex size-10 items-center justify-center justify-self-end rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-brand lg:mt-2">
                  <X className="size-4" aria-hidden />
                </button>
              ) : <span className="hidden lg:block" />}
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {legs.length < MAX_LEGS ? (
              <button type="button" onClick={addLeg} className="inline-flex w-fit items-center gap-2 rounded-full border border-dashed border-slate-400 px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:border-brand hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-brand">
                <Plus className="size-4" aria-hidden /> {t.addFlight}
              </button>
            ) : <span />}
            {submitButton}
          </div>
        </div>
      )}
    </form>
  );
}

/** Round ⇄ button between From and To (⇅ when the fields are stacked on phones). Spins half a turn on each click. */
function SwapButton({ label, onClick }: { label: string; onClick: () => void }) {
  const [turns, setTurns] = useState(0);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => { setTurns((n) => n + 1); onClick(); }}
      className="relative z-10 my-1 inline-flex size-10 shrink-0 items-center justify-center self-center rounded-full border border-slate-300 bg-white text-navy-900 shadow-sm transition-colors hover:border-brand hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:my-0 sm:mt-[9px]"
    >
      <span className="inline-flex transition-transform duration-300 ease-out" style={{ transform: `rotate(${turns * 180}deg)` }}>
        <ArrowLeftRight className="size-[18px] max-sm:rotate-90" aria-hidden />
      </span>
    </button>
  );
}
