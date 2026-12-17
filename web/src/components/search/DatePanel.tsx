"use client";

// The calendar panel of a DateField. Loaded on demand: react-day-picker and its date libraries
// stay out of the page's first JavaScript.
import { useSyncExternalStore } from "react";
import { Calendar } from "./calendar";
import { PopoverPanel, type PanelProps } from "./popover";

// Two months side by side from 768px up, one on phones
const wideQuery = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(wideQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(wideQuery).matches, () => false);

type Props = PanelProps & {
  label: string;
  value?: Date;
  onSelect: (d: Date) => void;
  min: Date;
  dir?: "ltr" | "rtl";
};

export default function DatePanel({ label, value, onSelect, min, dir, ...panel }: Props) {
  const wide = useWide();
  return (
    <PopoverPanel {...panel} label={label} onOpenAutoFocus={(e) => e.preventDefault()}>
      <Calendar
        mode="single"
        required
        selected={value}
        onSelect={onSelect}
        disabled={{ before: min }}
        startMonth={min}
        defaultMonth={value && value >= min ? value : min}
        numberOfMonths={wide ? 2 : 1}
        weekStartsOn={1}
        dir={dir}
        autoFocus
      />
    </PopoverPanel>
  );
}
