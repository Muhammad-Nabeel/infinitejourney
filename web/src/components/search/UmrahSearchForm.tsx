"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, CalendarDays, PlaneTakeoff, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { href } from "@/lib/i18n";
import type { UmrahChoice } from "@/lib/packages";
import { Price } from "../client/switchers";
import { CountPopover } from "./CountPopover";
import { useGoToEnquiry } from "./enquiry";
import { OptionField } from "./OptionField";
import { ChoicePills, controlsRow, DEPARTURE_CITIES, paxText, pillGroup, PillSelect, searchButton, searchForm, travellersText, upcomingMonths } from "./styles";

const NIGHTS = ["7", "14", "21", "28"];
const SHARING = ["quad", "triple", "double"] as const;
const STARS = ["3", "4", "5"] as const;
type Stars = (typeof STARS)[number];
const RAMADAN = "Ramadan";

type Props = {
  t: Dictionary["search"];
  s: Dictionary["umrahSearch"];
  c: Dictionary["common"];
  locale: "en" | "ur";
  /** Topic pages (/umrah-packages/21-nights, /ramadan, /from-karachi) start on their own choice. */
  preset?: { nights?: string; month?: string; city?: string };
  /** The packages shown on the website (Admin → Umrah Packages). With none, the search goes straight to the enquiry. */
  packages: UmrahChoice[];
};

/**
 * The Umrah search, built like the flight search (EasyTrip's Umrah configurator has the same choices): nights at the
 * start of the controls row, travellers and room sharing at the end; departure city, month and the Makkah and Madinah
 * hotel levels in the fields row. Every choice has a default. While there are packages, the search lists them under the
 * form, the closest length of stay first; otherwise it goes straight to the enquiry step. The URL never changes, and
 * every package is also linked in the page's own cards (docs/FRONTEND_REDESIGN_PLAN.md §7 rules 6 and 15).
 */
export function UmrahSearchForm({ t, s, c, locale, preset = {}, packages }: Props) {
  const goToEnquiry = useGoToEnquiry(locale);
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [nights, setNights] = useState(preset.nights && NIGHTS.includes(preset.nights) ? preset.nights : "14");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [sharing, setSharing] = useState<string>("quad");
  const [city, setCity] = useState(preset.city && DEPARTURE_CITIES.includes(preset.city) ? preset.city : "Lahore");
  // "" = flexible. A preset month has no year ("December"): the team reads it as the next one.
  const [month, setMonth] = useState(preset.month ?? "");
  const [makkah, setMakkah] = useState<Stars>("4");
  const [madinah, setMadinah] = useState<Stars>("4");

  const [listed, setListed] = useState(false);
  const results = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (listed) results.current?.focus();
  }, [listed]);

  const star = (n: string) => t.starLevel.replace("{n}", n);
  const hotelOptions = (hints: Record<Stars, string>) => STARS.map((n) => ({ value: n, label: star(n), hint: hints[n] }));
  // Built when the list opens, in the browser: a page built last month must not offer last month
  const monthOptions = () => [
    { value: "", label: t.flexibleMonth, hint: t.flexibleMonthHint },
    { value: RAMADAN, label: s.ramadan, hint: s.ramadanHint },
    ...upcomingMonths().map((m) => ({ value: m, label: m })),
  ];

  /** The enquiry with these choices filled in, for one package or for the visitor's own trip. In English for the team, as on the flight search. */
  function enquire(p?: UmrahChoice) {
    const own = { "Makkah hotel": `${makkah}-star`, "Madinah hotel": `${madinah}-star` };
    goToEnquiry(
      "umrah",
      {
        ...(p ? { Package: p.name, Duration: p.durationLabel } : { Nights: nights }),
        Month: month || "Flexible",
        "Departure city": city,
        Travellers: paxText(adults, children, infants),
        "Room sharing": { quad: "Quad", triple: "Triple", double: "Double" }[sharing] ?? sharing,
        ...(p ? {} : own),
      },
      { nights },
    );
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!packages.length) return enquire();
    track("list_umrah_packages", { nights });
    setListed(true);
    results.current?.focus();
  }

  const away = (p: UmrahChoice) => Math.abs(p.nights - Number(nights));
  const closest = [...packages].sort((a, b) => away(a) - away(b));

  return (
    <form onSubmit={submit} noValidate className={searchForm}>
      {/* Controls row: nights at the start; travellers and room sharing at the end */}
      <div className={controlsRow}>
        <ChoicePills legend={t.nights} name="nights" value={nights} onChange={setNights} options={NIGHTS.map((n) => [n, `${n} ${t.manyNights}`] as const)} />
        <div className={pillGroup}>
          <CountPopover
            id={fid("pax")}
            variant="pill"
            summary={travellersText(adults + children + infants, t)}
            icon={<Users className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={[
              { key: "adults", label: t.adults, hint: t.adultsHint, value: adults, min: 1, max: 30, onChange: (n) => { setAdults(n); setInfants((x) => Math.min(x, n)); } },
              { key: "children", label: t.children, hint: t.childrenHint, value: children, min: 0, max: 20, onChange: setChildren },
              { key: "infants", label: t.infants, hint: t.infantsHint, value: infants, min: 0, max: adults, onChange: setInfants },
            ]}
          />
          <PillSelect label={s.sharing} value={sharing} onChange={setSharing} options={SHARING.map((k) => ({ value: k, label: s[k] }))} />
        </div>
      </div>

      {/* Fields row: departure city and month | Makkah and Madinah hotels | button, on one line from 1024px */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="grid grid-cols-2 items-start gap-3">
          <OptionField
            id={fid("city")}
            label={t.departureCity}
            icon={<PlaneTakeoff className="size-4" />}
            value={city}
            options={DEPARTURE_CITIES.map((c) => ({ value: c, label: c }))}
            onChange={setCity}
          />
          <OptionField
            id={fid("month")}
            label={t.month}
            icon={<CalendarDays className="size-4" />}
            value={month}
            display={month === "" ? t.flexibleMonth : month === RAMADAN ? s.ramadan : month}
            options={monthOptions}
            onChange={setMonth}
          />
        </div>
        <div className="grid grid-cols-2 items-start gap-3">
          <OptionField id={fid("makkah")} label={s.makkahHotel} icon={<BedDouble className="size-4" />} value={makkah} options={hotelOptions(s.makkah)} onChange={(v) => setMakkah(v as Stars)} />
          <OptionField id={fid("madinah")} label={s.madinahHotel} icon={<BedDouble className="size-4" />} value={madinah} options={hotelOptions(s.madinah)} onChange={(v) => setMadinah(v as Stars)} />
        </div>
        <button type="submit" className={searchButton}>
          {packages.length ? s.showPackages : t.submitUmrah} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>

      {listed ? (
        <div className="border-t border-slate-200 pt-4">
          <h2 ref={results} tabIndex={-1} className="scroll-mt-28 text-lg font-semibold outline-none">{s.results.replace("{n}", nights)}</h2>
          <ul className="mt-3 grid gap-3">
            {closest.map((p) => (
              <li key={p.key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-slate-200 p-4">
                <div className="min-w-0">
                  <Link href={href(locale, p.path)} dir="auto" className="font-semibold text-navy-900 underline-offset-4 hover:text-brand-dark hover:underline">{p.name}</Link>
                  <p dir="auto" className="text-sm text-slate-600">{[p.durationLabel, p.stars ? star(String(p.stars)) : ""].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <p className="text-sm text-slate-600">
                    {p.fromPKR ? <>{c.from} <strong className="text-lg text-navy-900"><Price pkr={p.fromPKR} /></strong> <span dir="auto">{p.priceBasis}</span></> : c.askPrice}
                  </p>
                  <button type="button" onClick={() => enquire(p)} className="btn-primary">{c.getQuote}</button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-600">
            {s.ownTrip}{" "}
            <button type="button" onClick={() => enquire()} className="cursor-pointer font-semibold text-brand-dark underline underline-offset-4">{s.ownTripLink}</button>
          </p>
        </div>
      ) : null}
    </form>
  );
}
