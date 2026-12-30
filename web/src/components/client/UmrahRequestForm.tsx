"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { formatDay } from "@/lib/dates";
import { DEPARTURE_CITIES } from "../search/styles";
import { hotelLevels, roomSharing, travellersLine, umrahAirlines, umrahLimits, umrahNights, type HotelLevel, type RoomSharing, type UmrahRequest } from "@/lib/umrah-request";
import { ContactFields, contactErrors, emptyContact, FieldGroup, focusFirstError, RequestReceived, SelectField, SubmitRequest, TextField, today, useRequest, useToday, type Contact, type ContactErrors } from "./request-kit";

const level = (n: HotelLevel) => (n ? `${n}-star` : "No preference");

/** The request as staff read it in Admin → Bookings: in English, one line per choice (EasyTrip's payload). */
const leadDetails = (r: UmrahRequest, message: string): Record<string, string> => ({
  Request: "Customized Umrah package",
  Nights: r.nights,
  Travellers: travellersLine(r.adults, r.children, r.infants),
  "Travelling date": r.date ? formatDay(r.date) : "",
  "Departure city": r.city || "Any city",
  "Makkah hotel": level(r.makkah),
  "Madinah hotel": level(r.madinah),
  "Room sharing": r.sharing ? r.sharing[0].toUpperCase() + r.sharing.slice(1) : "No preference",
  Airline: r.airline || "Any airline",
  Budget: r.budget.trim(),
  Message: message,
});

/**
 * "Customize your Umrah package", step 2, as EasyTrip's umrah-customize-form.tsx: the choices from step 1, still
 * editable, and the visitor's contact details. Saved in Admin → Bookings. The email is optional, as on /enquiry.
 */
export function UmrahRequestForm({ t, s, search, initial, src, locale }: { t: Dictionary["enquiry"]; s: Dictionary["umrahSearch"]; search: Dictionary["search"]; initial: UmrahRequest; src: string; locale: "en" | "ur" }) {
  const minDate = useToday();
  const [r, setR] = useState(initial);
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [errors, setErrors] = useState<ContactErrors & { date?: string }>({});
  const { check, ...request } = useRequest("/api/leads");
  // A corrected field loses its error at once
  const clear = (patch: object) => setErrors((x) => ({ ...x, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  const set = (patch: Partial<UmrahRequest>) => {
    setR((x) => ({ ...x, ...patch }));
    clear(patch);
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: typeof errors = contactErrors(contact, t);
    if (!r.date) next.date = search.errDate;
    else if (r.date < today()) next.date = search.errPast;
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError(form);
    await request.send(
      {
        kind: "umrah",
        page: src,
        locale,
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        email: contact.email.trim(),
        website: `${new FormData(form).get("website") ?? ""}`,
        details: leadDetails(r, contact.message.trim()),
      },
      { type: "umrah", page: src },
    );
  }

  if (request.state === "done") {
    return (
      <RequestReceived
        t={t}
        text={s.thanks.replace("{name}", contact.name.trim())}
        reference={request.answer.ref}
        whatsapp={{ intro: "Assalam o Alaikum, I sent a customized Umrah request on your website", details: { Name: contact.name.trim(), ...leadDetails(r, "") }, source: "umrah_customize" }}
      />
    );
  }

  const hotels = hotelLevels.map((n) => [n, n ? search.starLevel.replace("{n}", n) : s.anySharing] as const);
  const count = (k: "adults" | "children" | "infants", max: number) => ({
    type: "number",
    inputMode: "numeric" as const,
    min: k === "adults" ? 1 : 0,
    max,
    value: r[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [k]: Math.max(k === "adults" ? 1 : 0, Math.min(max, Math.floor(Number(e.target.value) || 0))) }),
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-8">
      <FieldGroup legend={s.trip}>
        <SelectField id="umrah-nights" label={s.nights} required value={r.nights} onChange={(e) => set({ nights: e.target.value })} options={umrahNights.map((n) => [n, `${n} ${search.manyNights}`] as const)} />
        <TextField id="umrah-date" label={s.date} required error={errors.date} type="date" min={minDate} value={r.date} onChange={(e) => set({ date: e.target.value })} />
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <TextField id="umrah-adults" label={s.adults} required {...count("adults", umrahLimits.adults)} />
          <TextField id="umrah-children" label={s.children} {...count("children", umrahLimits.children)} />
          <TextField id="umrah-infants" label={s.infants} {...count("infants", r.adults)} />
        </div>
        <SelectField id="umrah-city" label={s.from} value={r.city} onChange={(e) => set({ city: e.target.value })} options={[["", s.anyCity], ...DEPARTURE_CITIES.map((c) => [c, c] as const)]} />
        <SelectField id="umrah-sharing" label={s.sharing} value={r.sharing} onChange={(e) => set({ sharing: e.target.value as RoomSharing })} options={roomSharing.map((k) => [k, s[k || "anySharing"]] as const)} />
        <SelectField id="umrah-makkah" label={s.makkahHotel} value={r.makkah} onChange={(e) => set({ makkah: e.target.value as HotelLevel })} options={hotels} />
        <SelectField id="umrah-madinah" label={s.madinahHotel} value={r.madinah} onChange={(e) => set({ madinah: e.target.value as HotelLevel })} options={hotels} />
        <SelectField id="umrah-airline" label={s.airline} value={r.airline} onChange={(e) => set({ airline: e.target.value })} options={[["", s.anyAirline], ...umrahAirlines.map((a) => [a, a] as const)]} />
        <TextField id="umrah-budget" label={s.budget} dir="auto" maxLength={umrahLimits.budget} placeholder={s.budgetPlaceholder} value={r.budget} onChange={(e) => set({ budget: e.target.value })} />
      </FieldGroup>

      <FieldGroup legend={s.contact}>
        <ContactFields prefix="umrah" t={t} value={contact} errors={errors} onChange={(patch) => { setContact((c) => ({ ...c, ...patch })); clear(patch); }} message={{ label: s.message, placeholder: s.messagePlaceholder }} />
      </FieldGroup>

      <SubmitRequest check={check} label={s.send} sending={t.sending} busy={request.state === "sending"} error={request.state === "error" ? t.failed : undefined} note={t.privacy} />
    </form>
  );
}
