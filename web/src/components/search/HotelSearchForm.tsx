"use client";

import { useId, useState } from "react";
import { ArrowRight, BedDouble, MapPin } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { CountPopover } from "./CountPopover";
import { DateField, formatDate, startOfToday } from "./DateField";
import { useGoToEnquiry } from "./enquiry";
import { boxBorder, boxClass, boxInput, boxLabel, FieldError, searchButton } from "./styles";

type Errors = Record<string, string>;

const DAY = 86_400_000;
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
/** Whole nights between two midnights (rounded, so clock changes don't matter). */
const nightsBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

type Props = { t: Dictionary["search"]; locale: "en" | "ur" };

/** Hotel search: city, check-in / check-out on the same calendar as flights, rooms and guests. */
export function HotelSearchForm({ t, locale }: Props) {
  const goToEnquiry = useGoToEnquiry(locale);
  const uid = useId();
  const [city, setCity] = useState("");
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [checkIn, setCheckIn] = useState<Date>();
  const [checkOut, setCheckOut] = useState<Date>();
  const [errors, setErrors] = useState<Errors>({});
  const [today] = useState(startOfToday);
  const dir = locale === "ur" ? "rtl" : "ltr";
  const fid = (name: string) => `${uid}-${name}`;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const nightsText = nights ? `${nights} ${nights === 1 ? t.oneNight : t.manyNights}` : "";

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

    const details = {
      City: city.trim(),
      "Check-in": formatDate(checkIn!),
      "Check-out": formatDate(checkOut!),
      Nights: String(nights),
      Rooms: String(rooms),
      Guests: String(guests),
    };
    goToEnquiry("hotels", details, { city: details.City });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 p-4 sm:p-6">
      {/* One row from 1024px: City | Check-in | Check-out | Rooms & guests | button */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1.15fr)_auto]">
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

        <CountPopover
          id={fid("guests")}
          label={`${t.rooms} & ${t.travellers}`}
          summary={`${guests} ${guests === 1 ? t.traveller : t.travellers} · ${rooms} ${rooms === 1 ? t.room : t.rooms}`}
          icon={<BedDouble className="size-4" />}
          labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
          rows={[
            { key: "rooms", label: t.rooms, value: rooms, min: 1, max: 9, onChange: (n) => { setRooms(n); setGuests((g) => Math.max(g, n)); } },
            { key: "guests", label: t.travellers, hint: t.guestsHint, value: guests, min: rooms, max: 30, onChange: setGuests },
          ]}
        />

        <button type="submit" className={searchButton}>
          {t.submitHotels} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>
    </form>
  );
}
