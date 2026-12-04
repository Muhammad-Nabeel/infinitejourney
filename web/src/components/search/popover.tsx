"use client";

// shadcn/ui-style Popover on Radix: positioned next to its trigger, closes on Esc or an outside click,
// and returns focus to the trigger. Rendered in a portal so the search card can't clip it.
import * as PopoverPrimitive from "@radix-ui/react-popover";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({ className = "", align = "start", sideOffset = 6, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        // Above the sticky header (z-40) and the phone action bar (z-50)
        className={`z-[60] rounded-2xl border border-slate-200 bg-white p-3 text-navy-900 shadow-2xl outline-none ${className}`}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
