"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Clock, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href } from "@/lib/i18n";
import { track } from "@/lib/client";
import { FAMILY, MAX_TRAVELLERS, type InsuranceDuration } from "@/lib/insurance";
import { CountPopover } from "./CountPopover";
import { CountryField, type CountryOption } from "./CountryField";
import { OptionField } from "./OptionField";
import { ChoicePills, controlsRow, pillGroup, searchButton, searchForm, travellersText, upcomingMonths } from "./styles";

type PlanType = "individual" | "family";

export type InsuranceFormInitial = { country?: string; duration?: InsuranceDuration; type?: PlanType; month?: string; a?: number; b1?: number; b2?: number; b3?: number; ad?: number; ch?: number };

type Props = {
  t: Dictionary["search"];
  s: Dictionary["insuranceSearch"];
  locale: "en" | "ur";
  /** Active countries from Admin → Insurance Countries. */
  countries: CountryOption[];
  /** Trip lengths that have at least one plan (all of them while there are no plans). */
  durations: InsuranceDuration[];
  initial?: InsuranceFormInitial;
};

/**
 * The travel insurance search, as EasyTrip's (travel-app/src/components/features/insurance/insurance-search-card.tsx)
 * on our search styles: plan type and travellers in the controls row; country, trip length and month in the fields
 * row. Individual plans are priced per person with extra charges by age, so travellers are counted by the price
 * sheet's age bands; a family plan is up to 2 adults and 3 children under 18. Goes to /travel-insurance/search.
 */
export function InsuranceSearchForm({ t, s, locale, countries, durations, initial = {} }: Props) {
  const router = useRouter();
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [plan, setPlan] = useState<PlanType>(initial.type ?? "individual");
  const [country, setCountry] = useState(initial.country ?? "");
  const [duration, setDuration] = useState<InsuranceDuration>(initial.duration && durations.includes(initial.duration) ? initial.duration : durations.includes("15D") ? "15D" : durations[0]);
  const [month, setMonth] = useState(initial.month ?? "");
  const [upTo65, setUpTo65] = useState(initial.a ?? 1);
  const [b1, setB1] = useState(initial.b1 ?? 0);
  const [b2, setB2] = useState(initial.b2 ?? 0);
  const [b3, setB3] = useState(initial.b3 ?? 0);
  const [adults, setAdults] = useState(initial.ad ?? 2);
  const [children, setChildren] = useState(initial.ch ?? 0);
  const [error, setError] = useState("");

  const total = plan === "family" ? adults + children : upTo65 + b1 + b2 + b3;
  /** Each row may grow while the booking has room (individual plans: 10 travellers). */
  const room = (value: number) => value + Math.max(0, MAX_TRAVELLERS - (upTo65 + b1 + b2 + b3));
  const durationOptions = durations.map((d) => ({ value: d, label: s.durations[d] }));
  const monthOptions = () => [{ value: "", label: t.flexibleMonth, hint: t.flexibleMonthHint }, ...upcomingMonths().map((m) => ({ value: m, label: m }))];

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!country) {
      setError(s.errDestination);
      document.getElementById(fid("destination"))?.focus();
      return;
    }
    const q = new URLSearchParams({ country, duration, type: plan });
    if (plan === "family") {
      q.set("ad", String(adults));
      if (children) q.set("ch", String(children));
    } else {
      q.set("a", String(upTo65));
      [b1, b2, b3].forEach((n, i) => n && q.set(`b${i + 1}`, String(n)));
    }
    if (month) q.set("month", month);
    track("search_insurance", { country, duration, plan_type: plan, travellers: total });
    router.push(href(locale, `/travel-insurance/search?${q}`));
  }

  return (
    <form onSubmit={submit} noValidate className={searchForm}>
      {/* Controls row: plan type at the start; travellers at the end */}
      <div className={controlsRow}>
        <ChoicePills legend={s.planType} name="insurance-plan" value={plan} onChange={setPlan} options={[["individual", s.individual], ["family", s.family]] as const} />
        <div className={pillGroup}>
          <CountPopover
            id={fid("pax")}
            variant="pill"
            summary={travellersText(total, t)}
            icon={<Users className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={
              plan === "family"
                ? [
                    { key: "adults", label: t.adults, hint: s.familyAdultsHint, value: adults, min: 1, max: FAMILY.maxAdults, onChange: setAdults },
                    { key: "children", label: s.children, hint: s.childrenHint, value: children, min: 0, max: FAMILY.maxChildren, onChange: setChildren },
                  ]
                : [
                    // At least one traveller in any band
                    { key: "a", label: s.upTo65, hint: s.upTo65Hint, value: upTo65, min: b1 + b2 + b3 ? 0 : 1, max: room(upTo65), onChange: setUpTo65 },
                    { key: "b1", label: s.band1, hint: s.bandHint, value: b1, min: 0, max: room(b1), onChange: setB1 },
                    { key: "b2", label: s.band2, hint: s.bandHint, value: b2, min: 0, max: room(b2), onChange: setB2 },
                    { key: "b3", label: s.band3, hint: s.bandHint, value: b3, min: 0, max: room(b3), onChange: setB3 },
                  ]
            }
          />
        </div>
      </div>

      {/* Fields row: country | trip length and month | button, on one line from 1024px */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto]">
        <CountryField
          id={fid("destination")}
          label={s.goingTo}
          countries={countries}
          value={country}
          onChange={(code) => { setCountry(code); if (code) setError(""); }}
          placeholder={s.placeholder}
          noResults={s.noCountry}
          popularLabel={s.popular}
          error={error}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <OptionField id={fid("length")} label={s.length} icon={<Clock className="size-4" />} value={duration} options={durationOptions} onChange={(v) => setDuration(v as InsuranceDuration)} />
          <OptionField id={fid("month")} label={t.month} icon={<CalendarDays className="size-4" />} value={month} display={month || t.flexibleMonth} options={monthOptions} onChange={setMonth} />
        </div>
        <button type="submit" className={searchButton}>
          {t.submitInsurance} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>
    </form>
  );
}
