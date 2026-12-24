"use client";

import { useId, useState } from "react";
import { ArrowRight, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { CountPopover } from "./CountPopover";
import { useGoToEnquiry } from "./enquiry";
import { OptionField } from "./OptionField";
import { ChoicePills, controlsRow, paxText, pillGroup, searchButton, searchForm, travellersText, upcomingMonths } from "./styles";

export type TourKind = "islamic" | "abroad" | "pakistan";
type Kind = "all" | TourKind;
type Length = "" | "short" | "mid" | "long";
export type TourChoice = { name: string; kind: TourKind; nights: number };

const ELSEWHERE = "elsewhere";
// The enquiry is read by the team, so its details stay in English, as on the flight search
const kindEn: Record<TourKind, string> = { islamic: "Islamic heritage", abroad: "Holidays abroad", pakistan: "Northern Pakistan" };
const lengthEn: Record<Exclude<Length, "">, string> = { short: "Up to 5 nights", mid: "6–7 nights", long: "8 nights or more" };

type Props = {
  t: Dictionary["search"];
  s: Dictionary["tourSearch"];
  locale: "en" | "ur";
  tours: TourChoice[];
  /** Narrow the page's tour cards (those marked data-tour) as the trip type and length change. */
  filterCards?: boolean;
};

/**
 * Hides the tour cards that don't match. Every card stays in the HTML, so every tour link stays crawlable, and the
 * URL never changes, so there are no new indexable URLs (docs/FRONTEND_REDESIGN_PLAN.md §7 rules 6 and 15).
 * A card carries data-tour="type:islamic length:mid"; a list marked data-tour-list hides its whole section when
 * none of its cards is left.
 */
function narrowCards(picked: Record<string, string>) {
  let shown = 0;
  const cards = [...document.querySelectorAll<HTMLElement>("[data-tour]")];
  for (const card of cards) {
    const tags = (card.dataset.tour ?? "").split(" ");
    const match = Object.entries(picked).every(([k, v]) => !v || tags.includes(`${k}:${v}`));
    (card.closest("li") ?? card).hidden = !match;
    if (match) shown++;
  }
  for (const list of document.querySelectorAll<HTMLElement>("[data-tour-list]")) {
    const any = [...list.querySelectorAll<HTMLElement>("[data-tour]")].some((c) => !(c.closest("li") ?? c).hidden);
    (list.closest("section") ?? list).hidden = !any;
  }
  return { shown, total: cards.length };
}

/**
 * The tour search, built like the flight search (EasyTrip's tour search has the same choices): trip type at the start
 * of the controls row and travellers at the end; destination, month and length in the fields row. On /tours the
 * trip type and length also narrow the tour cards below, as EasyTrip's search narrows its package list.
 */
export function TourSearchForm({ t, s, locale, tours, filterCards = false }: Props) {
  const goToEnquiry = useGoToEnquiry(locale);
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const [kind, setKind] = useState<Kind>("all");
  const [destination, setDestination] = useState("");
  const [month, setMonth] = useState("");
  const [length, setLength] = useState<Length>("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const listed = tours.filter((x) => kind === "all" || x.kind === kind);
  const destinationOptions = [
    ...listed.map((x) => ({ value: x.name, label: x.name, hint: `${x.nights} ${t.manyNights}` })),
    { value: ELSEWHERE, label: s.elsewhere, hint: s.elsewhereHint },
  ];
  const lengthOptions = [
    { value: "", label: s.anyLength },
    { value: "short", label: s.short },
    { value: "mid", label: s.mid },
    { value: "long", label: s.long },
  ];
  const monthOptions = () => [{ value: "", label: t.flexibleMonth, hint: t.flexibleMonthHint }, ...upcomingMonths().map((m) => ({ value: m, label: m }))];

  function narrow(nextKind: Kind, nextLength: Length) {
    if (!filterCards) return;
    const { shown, total } = narrowCards({ type: nextKind === "all" ? "" : nextKind, length: nextLength });
    const filtered = nextKind !== "all" || nextLength !== "";
    setStatus(!filtered ? "" : shown ? s.showing.replace("{shown}", String(shown)).replace("{total}", String(total)) : s.none);
  }

  function chooseKind(next: Kind) {
    setKind(next);
    // A tour of another type no longer fits: let the visitor choose again
    if (next !== "all" && destination !== ELSEWHERE && tours.some((x) => x.name === destination && x.kind !== next)) setDestination("");
    narrow(next, length);
  }

  function chooseLength(next: Length) {
    setLength(next);
    narrow(kind, next);
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!destination) {
      setError(s.errTour);
      document.getElementById(fid("destination"))?.focus();
      return;
    }
    const elsewhere = destination === ELSEWHERE;
    goToEnquiry(
      "tours",
      {
        Destination: elsewhere ? "Somewhere else" : destination,
        "Trip type": elsewhere && kind !== "all" ? kindEn[kind] : "",
        Month: month || "Flexible",
        Length: length ? lengthEn[length] : "",
        Travellers: paxText(adults, children),
      },
      { destination: elsewhere ? "elsewhere" : destination },
    );
  }

  return (
    <form onSubmit={submit} noValidate className={searchForm}>
      {/* Controls row: trip type at the start; travellers at the end */}
      <div className={controlsRow}>
        <ChoicePills
          legend={s.tripType}
          name="tour-type"
          value={kind}
          onChange={chooseKind}
          options={[["all", s.all], ["islamic", s.islamic], ["abroad", s.abroad], ["pakistan", s.pakistan]] as const}
        />
        <div className={pillGroup}>
          <CountPopover
            id={fid("pax")}
            variant="pill"
            summary={travellersText(adults + children, t)}
            icon={<Users className="size-4" />}
            labels={{ increase: t.increase, decrease: t.decrease, done: t.done }}
            rows={[
              { key: "adults", label: t.adults, hint: t.adultsHint, value: adults, min: 1, max: 30, onChange: setAdults },
              { key: "children", label: t.children, hint: t.childrenHint, value: children, min: 0, max: 20, onChange: setChildren },
            ]}
          />
        </div>
      </div>

      {/* Fields row: destination | month and length | button, on one line from 1024px */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto]">
        <OptionField
          id={fid("destination")}
          label={t.destination}
          icon={<MapPin className="size-4" />}
          value={destination}
          placeholder={s.tourPlaceholder}
          options={destinationOptions}
          onChange={(v) => { setDestination(v); setError(""); }}
          error={error}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <OptionField
            id={fid("month")}
            label={t.month}
            icon={<CalendarDays className="size-4" />}
            value={month}
            display={month || t.flexibleMonth}
            options={monthOptions}
            onChange={setMonth}
          />
          <OptionField id={fid("length")} label={s.length} icon={<Clock className="size-4" />} value={length} options={lengthOptions} onChange={(v) => chooseLength(v as Length)} />
        </div>
        <button type="submit" className={searchButton}>
          {t.submitTours} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>

      {filterCards ? (
        // How many cards are left; takes no room while empty
        <p role="status" className="-mt-1 text-sm text-slate-600 empty:sr-only">{status}</p>
      ) : null}
    </form>
  );
}
