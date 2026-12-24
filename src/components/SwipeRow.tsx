"use client";

import { Children, useState, type ReactNode, type UIEvent } from "react";

// Which card a row is showing, from how far along it has been scrolled.
export const cardAt = (scrolled: number, scrollable: number, cards: number) =>
  scrollable > 0 ? Math.round((scrolled / scrollable) * (cards - 1)) : 0;

// A set of cards. On a phone it is one row you swipe, with the next card peeking
// in and dots to show how many there are; wider screens get the grid named in
// className. The phone layout lives in globals.css under "swipe rows".
export function SwipeRow({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const [current, setCurrent] = useState(0);

  function onScroll({ currentTarget: row }: UIEvent<HTMLUListElement>) {
    setCurrent(cardAt(row.scrollLeft, row.scrollWidth - row.clientWidth, Children.count(children)));
  }

  return (
    <>
      <ul className={`swipe-row ${className}`} aria-label={label} onScroll={onScroll}>
        {children}
      </ul>
      <div className="swipe-dots" aria-hidden="true">
        {Children.map(children, (_, i) => (
          <span data-on={i === current} />
        ))}
      </div>
    </>
  );
}
