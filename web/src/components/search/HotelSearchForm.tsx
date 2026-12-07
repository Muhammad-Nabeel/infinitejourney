"use client";

import { useId, useState } from "react";
import { BedDouble, MapPin } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { enquireOnWhatsApp, track } from "@/lib/client";
import { waMessage } from "@/lib/whatsapp";
import { useWaLink } from "@/components/client/ContactProvider";
import { WhatsAppIcon } from "../brand-icons";
import { DateField, formatDate, startOfToday } from "./DateField";
import { boxBorder, boxClass, boxInput, boxLabel, FieldError } from "./styles";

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
  const waLink = useWaLink();
  const uid = useId();
  const [city, setCity] = useState("");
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

    const f = new FormData(ev.currentTarget);
    const g = (k: string) => `${f.get(k) ?? ""}`.trim();
    const details = {
      City: city.trim(),
      "Check-in": formatDate(checkIn!),
      "Check-out": formatDate(checkOut!),
      Nights: String(nights),
      Rooms: g("rooms") || "1",
      Guests: g("travellers") || "2",
    };
    track("search_hotels", { city: details.City });
    enquireOnWhatsApp({ kind: "hotels", details }, waLink(waMessage("Assalam o Alaikum, I would like hotel rates.", details, location.pathname)));
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 p-4 sm:p-6">
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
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

        <div className="grid grid-cols-2 gap-3">
          <NumberBox name="rooms" label={t.rooms} defaultValue={1} />
          <NumberBox name="travellers" label={t.travellers} defaultValue={2} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-wa">
          <WhatsAppIcon /> {t.submitHotels}
        </button>
        <span className="text-xs text-slate-500">{t.opensWhatsapp}</span>
      </div>
    </form>
  );
}

function NumberBox({ name, label, defaultValue }: { name: string; label: string; defaultValue: number }) {
  return (
    <label className={`${boxClass} ${boxBorder()}`}>
      <span className={boxLabel}>{label}</span>
      <span className="flex items-center gap-2">
        {name === "rooms" ? <BedDouble className="size-4 shrink-0 text-slate-500" aria-hidden /> : null}
        <input name={name} type="number" inputMode="numeric" min={1} max={20} defaultValue={defaultValue} className={boxInput} />
      </span>
    </label>
  );
}
