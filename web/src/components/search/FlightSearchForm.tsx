"use client";

import { useId, useState } from "react";
import { ArrowLeftRight, PlaneLanding, PlaneTakeoff, Plus, X } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { enquireOnWhatsApp, track } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";
import { AirportField } from "./AirportField";
import { DateField, formatDate, startOfToday } from "./DateField";
import { boxClass, boxBorder, boxInput, boxLabel } from "./styles";

type Trip = "oneway" | "return" | "multi";
type Leg = { from: string; to: string; date?: Date };
type Errors = Record<string, string>;

const MAX_LEGS = 5;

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
  const waLink = useWaLink();
  const uid = useId();
  const [trip, setTrip] = useState<Trip>("return");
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

    const f = new FormData(ev.currentTarget);
    const g = (k: string) => `${f.get(k) ?? ""}`.trim();
    const pax = [`${g("adults") || 1} adult(s)`, +g("children") ? `${g("children")} child(ren)` : "", +g("infants") ? `${g("infants")} infant(s)` : ""].filter(Boolean).join(", ");
    const extras = {
      Passengers: pax,
      Cabin: g("cabin"),
      "Direct only": f.get("direct") ? "Yes" : "",
      "Flexible dates": f.get("flexible") ? "Yes (±3 days)" : "",
    };

    let intro: string;
    let details: Record<string, string>;
    if (trip === "multi") {
      intro = `Assalam o Alaikum, I want a multi-city fare (${active.length} flights).`;
      details = { Trip: "Multi-city" };
      active.forEach((l, i) => (details[`Flight ${i + 1}`] = `${l.from} → ${l.to}, ${formatDate(l.date!)}`));
      details = { ...details, ...extras };
    } else {
      const l = active[0];
      intro = `Assalam o Alaikum, I want a ${l.from} to ${l.to} fare.`;
      details = {
        Trip: trip === "oneway" ? "One-way" : "Return",
        From: l.from,
        To: l.to,
        Depart: formatDate(l.date!),
        Return: trip === "return" && returnDate ? formatDate(returnDate) : "",
        ...extras,
      };
    }
    track("search_flights", { from: active[0].from, to: active[active.length - 1].to, trip });
    enquireOnWhatsApp({ kind: "flights", details }, waLink(waMessage(intro, details, location.pathname)));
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

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 p-4 sm:p-6">
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        <legend className="sr-only">Trip type</legend>
        {([["oneway", t.oneWay], ["return", t.return], ["multi", t.multiCity]] as const).map(([v, l]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2">
            <input type="radio" name="trip" value={v} checked={trip === v} onChange={() => chooseTrip(v)} className="size-4 accent-navy-900" /> {l}
          </label>
        ))}
      </fieldset>

      {trip !== "multi" ? (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          {route(legs[0], 0)}
          <div className={`grid gap-3 ${trip === "return" ? "grid-cols-2" : "grid-cols-1 sm:max-w-[50%] lg:max-w-none"}`}>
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
            {trip === "return" ? (
              <DateField
                id={fid("return")}
                label={t.returnDate}
                placeholder={t.datePlaceholder}
                value={returnDate}
                onChange={(d) => { setReturnDate(d); clearError("return-0"); }}
                min={later(today, legs[0].date)}
                error={errors["return-0"]}
                dir={dir}
              />
            ) : null}
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {legs.map((l, i) => (
            <div key={i} role="group" aria-labelledby={fid("leg", i)} className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
              <div className="flex items-center justify-between">
                <h3 id={fid("leg", i)} className="text-sm font-semibold text-navy-900">{t.flight} {i + 1}</h3>
                {i >= 2 ? (
                  <button type="button" onClick={() => removeLeg(i)} aria-label={`${t.removeFlight} ${i + 1}`} className="inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-brand">
                    <X className="size-4" aria-hidden />
                  </button>
                ) : null}
              </div>
              <div className="grid gap-3 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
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
              </div>
            </div>
          ))}
          {legs.length < MAX_LEGS ? (
            <button type="button" onClick={addLeg} className="inline-flex w-fit items-center gap-2 rounded-full border border-dashed border-slate-400 px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:border-brand hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-brand">
              <Plus className="size-4" aria-hidden /> {t.addFlight}
            </button>
          ) : null}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <NumberBox name="adults" label={t.adults} min={1} defaultValue={1} />
        <NumberBox name="children" label={t.children} min={0} defaultValue={0} />
        <NumberBox name="infants" label={t.infants} min={0} defaultValue={0} />
        <label className={`${boxClass} ${boxBorder()}`}>
          <span className={boxLabel}>{t.cabin}</span>
          <select name="cabin" className={`${boxInput} -ms-1 cursor-pointer`}>
            <option>{t.economy}</option><option>{t.premiumEconomy}</option><option>{t.business}</option><option>{t.first}</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="direct" className="size-4 accent-navy-900" /> {t.directOnly}</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="flexible" className="size-4 accent-navy-900" /> {t.flexible}</label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-wa">
          <WhatsAppIcon /> {t.submitFlights}
        </button>
        <span className="text-xs text-slate-500">{t.opensWhatsapp}</span>
      </div>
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

function NumberBox({ name, label, min, defaultValue }: { name: string; label: string; min: number; defaultValue: number }) {
  return (
    <label className={`${boxClass} ${boxBorder()}`}>
      <span className={boxLabel}>{label}</span>
      <input name={name} type="number" inputMode="numeric" min={min} max={9} defaultValue={defaultValue} className={boxInput} />
    </label>
  );
}
