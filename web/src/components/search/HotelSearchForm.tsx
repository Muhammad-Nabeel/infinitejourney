"use client";

import { useId, useState } from "react";
import { ArrowRight, BedDouble, MapPin, PlaneTakeoff } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { CountPopover } from "./CountPopover";
import { DateField, formatDate, startOfToday } from "./DateField";
import { useGoToEnquiry } from "./enquiry";
import { OptionField } from "./OptionField";
import { boxBorder, boxClass, boxInput, boxLabel, ChoicePills, controlsRow, DEPARTURE_CITIES, FieldError, paxText, pillGroup, PillSelect, searchButton, searchForm, travellersText } from "./styles";

type Stay = "hotel" | "flight";
type Errors = Record<string, string>;

const LEVELS = ["", "3", "4", "5"];
const DAY = 86_400_000;
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
/** Whole nights between two midnights (rounded, so clock changes don't matter). */
const nightsBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

type Props = { t: Dictionary["search"]; s: Dictionary["hotelSearch"]; locale: "en" | "ur" };

/**
 * The hotel search, built like the flight search (EasyTrip's hotel search has the same choices): hotel only or
 * hotel + flight at the start of the controls row; rooms and guests, and the hotel level, at the end. The fields row
 * is the city and the check-in and check-out dates, on the same calendar as flights; hotel + flight adds the city
 * the visitor flies from.
 */
export function HotelSearchForm({ t, s, locale }: Props) {
  const goToEnquiry = useGoToEnquiry(locale);
  const uid = useId();
  const [stay, setStay] = useState<Stay>("hotel");
  const [from, setFrom] = useState("Lahore");
  const [city, setCity] = useState("");
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [level, setLevel] = useState("");
  const [checkIn, setCheckIn] = useState<Date>();
  const [checkOut, setCheckOut] = useState<Date>();
  const [errors, setErrors] = useState<Errors>({});
  const [today] = useState(startOfToday);
  const dir = locale === "ur" ? "rtl" : "ltr";
  const fid = (name: string) => `${uid}-${name}`;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const nightsText = nights ? `${nights} ${nights === 1 ? t.oneNight : t.manyNights}` : "";
  const star = (n: string) => t.starLevel.replace("{n}", n);

  const clearError = (key: string) =>
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });

  function chooseCheckIn(d: Date) {
    setCheckIn(d);
    // Check-out must be at least one night later: clear it if it no longer is
    setCheckOut((o) => (o && o <= d ? undefined : o));
    clearError("checkin");
  }

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const now = startOfToday();
    const e: Errors = {};
    if (!city.trim()) e.city = t.errCity;
    if (!checkIn) e.checkin = t.errCheckIn;
    else if (checkIn < now) e.checkin = t.errPast;
    if (!checkOut) e.checkout = t.errCheckOut;
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(fid(first))?.focus();
      return;
    }

    // In English for the team, as on the flight search
    const details = {
      Stay: stay === "flight" ? "Hotel + flight" : "Hotel only",
      "Flying from": stay === "flight" ? from : "",
      City: city.trim(),
      "Check-in": formatDate(checkIn!),
      "Check-out": formatDate(checkOut!),
      Nights: String(nights),
      Rooms: String(rooms),
      Guests: paxText(adults, children),
      "Hotel level": level ? `${level}-star` : "",
    };
    goToEnquiry("hotels", details, { city: details.City, stay });
  }

  const cityField = (
    <div className="min-w-0">
      <div className={`${boxClass} ${boxBorder(Boolean(errors.city))}`}>
        <label htmlFor={fid("city")} className={boxLabel}>{t.city}</label>
        <div className="flex items-center gap-2">
          <MapPin className="size-[18px] shrink-0 text-slate-500" aria-hidden />
          <input
            id={fid("city")}
            value={city}
            onChange={(e) => { setCity(e.target.value); clearError("city"); }}
            placeholder={t.hotelCityPlaceholder}
            className={boxInput}
            autoComplete="off"
            aria-invalid={errors.city ? true : undefined}
            aria-describedby={errors.city ? `${fid("city")}-error` : undefined}
          />
        </div>
      </div>
      <FieldError id={`${fid("city")}-error`} message={errors.city} />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className={searchForm}>
      {/* Controls row: hotel only or hotel + flight at the start; rooms and guests, and hotel level, at the end */}
      <div className={controlsRow}>
        <ChoicePills legend={s.stay} name="stay" value={stay} onChange={setStay} options={[["hotel", s.hotelOnly], ["flight", s.hotelFlight]] as const} />
        <div className={pillGroup}>
          <CountPopover
            id={fid("guests")}
            variant="pill"
            label={`${t.rooms} & ${t.travellers}`}
            summary={`${travellersText(adults + children, t)} · ${rooms} ${rooms === 1 ? t.room : t.rooms}`}
            icon={<BedDouble className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={[
              // Every room needs an adult
              { key: "rooms", label: t.rooms, value: rooms, min: 1, max: 9, onChange: (n) => { setRooms(n); setAdults((a) => Math.max(a, n)); } },
              { key: "adults", label: t.adults, hint: t.adultsHint, value: adults, min: rooms, max: 30, onChange: setAdults },
              { key: "children", label: t.children, hint: t.childrenHint, value: children, min: 0, max: 20, onChange: setChildren },
            ]}
          />
          <PillSelect label={t.hotelStars} value={level} onChange={setLevel} options={LEVELS.map((n) => ({ value: n, label: n ? star(n) : s.anyLevel }))} />
        </div>
      </div>

      {/* Fields row, laid out like the flight search: (flying from and) city | check-in and check-out | button */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto]">
        {stay === "flight" ? (
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <OptionField
              id={fid("from")}
              label={s.flyingFrom}
              icon={<PlaneTakeoff className="size-[18px]" />}
              value={from}
              options={DEPARTURE_CITIES.map((c) => ({ value: c, label: c }))}
              onChange={setFrom}
            />
            {cityField}
          </div>
        ) : (
          cityField
        )}

        <div className="grid grid-cols-2 items-start gap-3">
          <DateField
            id={fid("checkin")}
            label={t.checkIn}
            placeholder={t.datePlaceholder}
            value={checkIn}
            onChange={chooseCheckIn}
            min={today}
            error={errors.checkin}
            dir={dir}
          />
          <DateField
            id={fid("checkout")}
            label={nightsText ? `${t.checkOut} · ${nightsText}` : t.checkOut}
            placeholder={t.datePlaceholder}
            value={checkOut}
            onChange={(d) => { setCheckOut(d); clearError("checkout"); }}
            min={addDays(checkIn ?? today, 1)}
            error={errors.checkout}
            dir={dir}
          />
        </div>

        <button type="submit" className={searchButton}>
          {t.submitHotels} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>
    </form>
  );
}
