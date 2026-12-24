import { useState } from "react";

// Opening an item closes whichever was open; tapping the open one closes it.
export const nextOpen = (open: number | null, tapped: number) => (open === tapped ? null : tapped);

// At most one item open at a time. Closing a long one above can carry the tapped
// item behind the header, so it is brought back into view once things settle
// (`settleMs` is how long the closing takes).
export function useOneOpen(initial: number | null, settleMs: number) {
  const [open, setOpen] = useState(initial);

  function toggle(tapped: number, item: Element) {
    setOpen((current) => nextOpen(current, tapped));
    window.setTimeout(() => item.scrollIntoView({ block: "nearest" }), settleMs);
  }

  return [open, toggle] as const;
}
