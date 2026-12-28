"use client";

import { lazy, Suspense } from "react";
import { CalendarDays } from "lucide-react";
import { useLazyPopover } from "./lazy-popover";
import { boxBorder, boxClass, boxLabel, FieldError } from "./styles";

// The calendar (react-day-picker, date libraries, Radix) loads when a date field is first reached for
const loadDatePanel = () => import("./DatePanel");
const DatePanel = lazy(loadDatePanel);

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
  const { setOpen, armed, trigger, panel } = useLazyPopover(loadDatePanel);
  const errId = `${id}-error`;

  return (
    <div className="min-w-0">
      <button
        type="button"
        id={id}
        {...trigger}
        aria-describedby={error ? errId : undefined}
        className={`${boxClass} ${boxBorder(Boolean(error))} cursor-pointer focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none`}
      >
        <span className={boxLabel}>{label}</span>
        <span className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-slate-500" aria-hidden />
          <span className={`truncate text-[15px] ${value ? "font-medium text-navy-900" : "text-slate-500"}`}>{value ? formatDate(value) : placeholder}</span>
        </span>
      </button>
      {armed ? (
        <Suspense fallback={null}>
          <DatePanel
            {...panel}
            label={label}
            value={value}
            min={min}
            dir={dir}
            onSelect={(d) => {
              onChange(d);
              setOpen(false);
            }}
          />
        </Suspense>
      ) : null}
      <FieldError id={errId} message={error} />
    </div>
  );
}
