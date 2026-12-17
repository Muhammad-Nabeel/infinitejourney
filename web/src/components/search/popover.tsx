"use client";

// shadcn/ui-style Popover on Radix: positioned next to its trigger, closes on Esc or an outside click,
// and returns focus to the trigger. Rendered in a portal so the search card can't clip it.
// The trigger button lives in the field itself (see lazy-popover.tsx), so this file and Radix
// load only when someone reaches for a field, not with the page.
import { useRef } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

export type PanelProps = {
  /** id of the panel, which the trigger's aria-controls points to */
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The field's own button: the panel is placed next to it and gives focus back to it. */
  anchor: React.RefObject<HTMLButtonElement | null>;
};

type Props = PanelProps & {
  label: string;
  className?: string;
  onOpenAutoFocus?: (e: Event) => void;
  children: React.ReactNode;
};

export function PopoverPanel({ id, open, onOpenChange, anchor, label, className = "", onOpenAutoFocus, children }: Props) {
  // Closed by a click or focus elsewhere: leave focus where the visitor put it
  const leftOutside = useRef(false);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Anchor virtualRef={anchor as React.RefObject<HTMLButtonElement>} />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          id={id}
          aria-label={label}
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={onOpenAutoFocus}
          onInteractOutside={(e) => {
            // A click on the field's own button toggles the panel there; don't also close it here
            if (anchor.current?.contains(e.target as Node)) e.preventDefault();
            else leftOutside.current = true;
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (!leftOutside.current) anchor.current?.focus();
            leftOutside.current = false;
          }}
          // Above the sticky header (z-40) and the phone action bar (z-50)
          className={`z-[60] rounded-2xl border border-slate-200 bg-white p-3 text-navy-900 shadow-2xl outline-none ${className}`}
        >
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
