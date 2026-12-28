"use client";

import { useId, useRef, useState } from "react";
import type { PanelProps } from "./popover";

/**
 * State and trigger props for a field that opens a popover whose code loads on demand.
 * The trigger is a plain button (same markup and ARIA as a Radix trigger), so nothing heavy ships with the page.
 * `load` starts fetching the panel's code on hover, touch or focus, so it is usually there by the click.
 */
export function useLazyPopover(load: () => Promise<unknown>) {
  const [open, setOpen] = useState(false);
  // Becomes true on the first click and stays, so the panel's code is only asked for once it's wanted
  const [armed, setArmed] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const id = useId();
  const preload = () => void load().catch(() => {});

  const trigger = {
    ref: anchor,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    "data-state": open ? "open" : "closed",
    onPointerEnter: preload,
    onTouchStart: preload,
    onFocus: preload,
    onClick: () => {
      setArmed(true);
      setOpen((o) => !o);
    },
  };
  const panel: PanelProps = { id, open, onOpenChange: setOpen, anchor };

  return { open, setOpen, armed, trigger, panel };
}
