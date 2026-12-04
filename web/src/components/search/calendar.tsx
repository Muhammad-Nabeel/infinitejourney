"use client";

// shadcn/ui-style Calendar on react-day-picker, in the brand colours:
// navy for the selected day, a light sky tint for today, round cells with a hover state.
import { DayPicker, type DayPickerProps } from "react-day-picker";

export function Calendar({ classNames, ...props }: DayPickerProps) {
  return (
    <DayPicker
      classNames={{
        root: "relative w-fit",
        months: "flex flex-col gap-4 md:flex-row md:gap-8",
        month: "flex flex-col gap-2",
        month_caption: "flex h-10 items-center justify-center",
        caption_label: "text-[15px] font-semibold text-navy-900",
        nav: "absolute inset-x-0 top-0 z-10 flex h-10 items-center justify-between",
        button_previous: "inline-flex size-10 items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand aria-disabled:pointer-events-none aria-disabled:opacity-25",
        button_next: "inline-flex size-10 items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand aria-disabled:pointer-events-none aria-disabled:opacity-25",
        chevron: "size-4 fill-current",
        month_grid: "border-collapse",
        weekdays: "",
        weekday: "size-10 text-xs font-medium text-slate-500",
        week: "",
        day: "size-10 p-0.5 text-center text-sm",
        day_button:
          "inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-navy-900 transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand",
        today: "[&>button]:bg-accent-soft [&>button]:font-bold [&>button]:text-brand-dark",
        selected: "[&>button]:bg-navy-900! [&>button]:font-semibold [&>button]:text-white! [&>button]:shadow-sm",
        // Past dates: greyed out and not clickable
        disabled: "[&>button]:cursor-not-allowed [&>button]:bg-transparent! [&>button]:font-normal! [&>button]:text-slate-300!",
        outside: "[&>button]:text-slate-400",
        hidden: "invisible",
        ...classNames,
      }}
      {...props}
    />
  );
}
