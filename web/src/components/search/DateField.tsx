"use client";

import { useState, useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { boxBorder, boxClass, boxLabel, FieldError } from "./styles";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Fri, 4 Dec 2026" */
export const formatDate = (d: Date) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/** Midnight today, in the visitor's own time zone. */
export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Two months side by side from 768px up, one on phones
const wideQuery = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(wideQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(wideQuery).matches, () => false);

type Props = {
  id: string;
  label: string;
  placeholder: string;
  value?: Date;
  onChange: (d: Date) => void;
  /** Earliest date allowed (today, or the date of the flight before). */
  min: Date;
  error?: string;
  dir?: "ltr" | "rtl";
};

export function DateField({ id, label, placeholder, value, onChange, min, error, dir }: Props) {
  const [open, setOpen] = useState(false);
  const wide = useWide();
  const errId = `${id}-error`;

  return (
    <div className="min-w-0">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            aria-describedby={error ? errId : undefined}
            className={`${boxClass} ${boxBorder(Boolean(error))} cursor-pointer focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none`}
          >
            <span className={boxLabel}>{label}</span>
            <span className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-slate-500" aria-hidden />
              <span className={`truncate text-[15px] ${value ? "font-medium text-navy-900" : "text-slate-500"}`}>{value ? formatDate(value) : placeholder}</span>
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent aria-label={label} onOpenAutoFocus={(e) => e.preventDefault()}>
          <Calendar
            mode="single"
            required
            selected={value}
            onSelect={(d) => {
              onChange(d);
              setOpen(false);
            }}
            disabled={{ before: min }}
            startMonth={min}
            defaultMonth={value && value >= min ? value : min}
            numberOfMonths={wide ? 2 : 1}
            weekStartsOn={1}
            dir={dir}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      <FieldError id={errId} message={error} />
    </div>
  );
}
