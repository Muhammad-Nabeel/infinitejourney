"use client";

import { useId, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, BedDouble, Plane, PlaneTakeoff, Users, Wallet } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { isoDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { customizeUmrahPath, emptyUmrahRequest, hotelLevels, umrahAirlines, umrahLimits, umrahNights, type HotelLevel, type UmrahRequest } from "@/lib/umrah-request";
import { CountPopover } from "./CountPopover";
import { DateField, startOfToday } from "./DateField";
import { OptionField } from "./OptionField";
import { boxBorder, boxClass, boxInput, boxLabel, ChoicePills, controlsRow, DEPARTURE_CITIES, travellersText } from "./styles";

type Props = {
  t: Dictionary["search"];
  s: Dictionary["umrahSearch"];
  locale: "en" | "ur";
  /** Topic pages (/umrah-packages/21-nights, /from-karachi) start on their own choice. */
  preset?: { nights?: string; city?: string };
};

/**
 * "Customize your Umrah package", step 1, as EasyTrip's Umrah configurator (travel-app/src/components/features/umrah/
 * umrah-configurator.tsx) on our search styles: nights and travellers, then city, date, hotels, airline and budget,
 * with the three steps and the button beside them. We sell no ready-made packages, so there is no price or list here:
 * the choices go to /umrah-packages/customize, where a name and phone are added and the request is saved as a lead.
 * Every choice has a default, so the button always works.
 */
export function UmrahSearchForm({ t, s, locale, preset = {} }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [r, setR] = useState<UmrahRequest>({
    ...emptyUmrahRequest,
    nights: umrahNights.find((n) => n === preset.nights) ?? emptyUmrahRequest.nights,
    city: preset.city && DEPARTURE_CITIES.includes(preset.city) ? preset.city : "",
  });
  const [date, setDate] = useState<Date>();
  const set = (patch: Partial<UmrahRequest>) => setR((x) => ({ ...x, ...patch }));

  const hotels = (hints: Record<Exclude<HotelLevel, "">, string>) =>
    hotelLevels.map((n) => (n ? { value: n, label: t.starLevel.replace("{n}", n), hint: hints[n] } : { value: n, label: s.anyHotel, hint: s.anyHotelHint }));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    track("customize_umrah", { nights: r.nights });
    router.push(href(locale, customizeUmrahPath({ ...r, date: date ? isoDay(date) : "" }, pathname)));
  }

  return (
    <form onSubmit={submit} noValidate className="grid lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4 p-4 sm:p-6">
        <div className={controlsRow}>
          <ChoicePills legend={t.nights} name="nights" value={r.nights} onChange={(nights) => set({ nights })} options={umrahNights.map((n) => [n, `${n} ${t.manyNights}`] as const)} />
          <CountPopover
            id={fid("pax")}
            variant="pill"
            summary={travellersText(r.adults + r.children + r.infants, t)}
            icon={<Users className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={[
              { key: "adults", label: t.adults, hint: t.adultsHint, value: r.adults, min: 1, max: umrahLimits.adults, onChange: (adults) => set({ adults, infants: Math.min(r.infants, adults) }) },
              { key: "children", label: t.children, hint: t.childrenHint, value: r.children, min: 0, max: umrahLimits.children, onChange: (children) => set({ children }) },
              { key: "infants", label: t.infants, hint: t.infantsHint, value: r.infants, min: 0, max: r.adults, onChange: (infants) => set({ infants }) },
            ]}
          />
        </div>

        <div className="grid items-start gap-3 sm:grid-cols-2">
          <OptionField
            id={fid("city")}
            label={s.from}
            icon={<PlaneTakeoff className="size-4" />}
            value={r.city}
            options={[{ value: "", label: s.anyCity, hint: s.anyCityHint }, ...DEPARTURE_CITIES.map((c) => ({ value: c, label: c }))]}
            onChange={(city) => set({ city })}
          />
          <DateField id={fid("date")} label={s.date} placeholder={t.datePlaceholder} value={date} min={startOfToday()} onChange={setDate} dir={locale === "ur" ? "rtl" : "ltr"} />
          <OptionField id={fid("makkah")} label={s.makkahHotel} icon={<BedDouble className="size-4" />} value={r.makkah} options={hotels(s.makkah)} onChange={(v) => set({ makkah: v as HotelLevel })} />
          <OptionField id={fid("madinah")} label={s.madinahHotel} icon={<BedDouble className="size-4" />} value={r.madinah} options={hotels(s.madinah)} onChange={(v) => set({ madinah: v as HotelLevel })} />
          <OptionField
            id={fid("airline")}
            label={s.airline}
            icon={<Plane className="size-4" />}
            value={r.airline}
            options={[{ value: "", label: s.anyAirline }, ...umrahAirlines.map((a) => ({ value: a, label: a }))]}
            onChange={(airline) => set({ airline })}
          />
          <label className={`${boxClass} ${boxBorder()}`}>
            <span className={boxLabel}>{s.budget}</span>
            <span className="flex items-center gap-2">
              <Wallet className="size-4 shrink-0 text-slate-500" aria-hidden />
              <input dir="auto" value={r.budget} maxLength={umrahLimits.budget} onChange={(e) => set({ budget: e.target.value })} placeholder={s.budgetPlaceholder} className={boxInput} />
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-col rounded-b-[var(--radius-card)] bg-night p-5 text-white sm:p-6 lg:rounded-s-none lg:rounded-e-[var(--radius-card)]">
        <h2 className="text-xl font-bold">{s.cardTitle}</h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-white/85">
          {s.steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-horizon-to" aria-hidden>{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-auto pt-5">
          <button type="submit" className="btn-primary w-full">
            {s.submit} <ArrowRight className="btn-arrow size-5" aria-hidden />
          </button>
        </div>
      </div>
    </form>
  );
}
