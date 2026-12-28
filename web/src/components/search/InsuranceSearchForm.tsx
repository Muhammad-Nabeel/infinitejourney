"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { isoDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { track } from "@/lib/client";
import { searchQuery, type InsuranceDuration, type InsuranceType } from "@/lib/insurance";
import { CountryField, type CountryOption } from "./CountryField";
import { DateField, startOfToday } from "./DateField";
import { OptionField } from "./OptionField";
import { ChoicePills, searchButton } from "./styles";

export type InsuranceFormInitial = { country?: string; duration?: InsuranceDuration; type?: InsuranceType; start?: string };

type Props = {
  t: Dictionary["search"];
  s: Dictionary["insuranceSearch"];
  locale: "en" | "ur";
  /** Active countries from Admin → Insurance Countries. */
  countries: CountryOption[];
  /** Trip lengths that have at least one plan (all of them while there are no plans). */
  durations: InsuranceDuration[];
  initial?: InsuranceFormInitial;
  /** Also ask for the type and duration: only when a search found nothing, so there are no filters beside the results. */
  choose?: boolean;
  /** "How it works" beside the fields (the hub). */
  steps?: boolean;
};

const fromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * The travel insurance search, as EasyTrip's (travel-app/src/components/features/insurance/insurance-search-card.tsx):
 * the country and the starting date. It opens /travel-insurance/search for one person and 15 days, where type,
 * duration, insurer and medical cover are chosen beside the plans.
 */
export function InsuranceSearchForm({ t, s, locale, countries, durations, initial = {}, choose = false, steps = false }: Props) {
  const router = useRouter();
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [type, setType] = useState<InsuranceType>(initial.type ?? "individual");
  const [country, setCountry] = useState(initial.country ?? "");
  const [duration, setDuration] = useState<InsuranceDuration>(initial.duration && durations.includes(initial.duration) ? initial.duration : durations.includes("15D") ? "15D" : durations[0]);
  const [start, setStart] = useState<Date | undefined>(initial.start ? fromIso(initial.start) : undefined);
  const [errors, setErrors] = useState<{ destination?: string; start?: string }>({});

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!country) next.destination = s.errDestination;
    if (!start) next.start = s.errStart;
    else if (start < startOfToday()) next.start = s.errPast;
    setErrors(next);
    if (!country || !start || next.start) {
      document.getElementById(fid(next.destination ? "destination" : "start"))?.focus();
      return;
    }
    track("search_insurance", { country, duration, plan_type: type });
    router.push(href(locale, `/travel-insurance/search?${searchQuery({ country: { code: country }, duration, type, start: isoDay(start) })}`));
  }

  return (
    <form onSubmit={submit} noValidate className={steps ? "grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}>
      <div className="grid content-center gap-4 p-4 sm:p-6">
        {choose ? (
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <ChoicePills legend={s.planType} name="insurance-type" value={type} onChange={setType} options={[["individual", s.individual], ["family", s.family]] as const} />
            <OptionField id={fid("length")} label={s.length} icon={<Clock className="size-4" />} value={duration} options={durations.map((d) => ({ value: d, label: s.durations[d] }))} onChange={(v) => setDuration(v as InsuranceDuration)} />
          </div>
        ) : null}
        <div className={`grid items-start gap-3 sm:grid-cols-2 ${steps ? "" : "lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]"}`}>
          <CountryField
            id={fid("destination")}
            label={s.goingTo}
            countries={countries}
            value={country}
            onChange={(code) => { setCountry(code); if (code) setErrors((x) => ({ ...x, destination: undefined })); }}
            placeholder={s.placeholder}
            noResults={s.noCountry}
            popularLabel={s.popular}
            error={errors.destination}
          />
          <DateField
            id={fid("start")}
            label={s.start}
            placeholder={t.datePlaceholder}
            value={start}
            min={startOfToday()}
            onChange={(d) => { setStart(d); setErrors((x) => ({ ...x, start: undefined })); }}
            error={errors.start}
            dir={locale === "ur" ? "rtl" : "ltr"}
          />
          <button type="submit" className={steps ? "btn-primary sm:col-span-2" : `${searchButton} sm:col-span-2 lg:col-span-1`}>
            {s.submit} <ArrowRight className="btn-arrow size-5" aria-hidden />
          </button>
        </div>
      </div>

      {steps ? (
        <div className="rounded-b-[var(--radius-card)] bg-night p-5 text-white sm:p-6 lg:rounded-s-none lg:rounded-e-[var(--radius-card)]">
          <h2 className="text-xl font-bold">{s.howTitle}</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-white/85">
            {s.steps.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-horizon-to" aria-hidden>{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </form>
  );
}
