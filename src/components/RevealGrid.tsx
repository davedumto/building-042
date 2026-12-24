"use client";

import { Fragment, useId, type CSSProperties, type ReactNode } from "react";
import { useOneOpen } from "@/components/useOneOpen";

export type RevealTile = {
  title: string;
  body: string;
  head?: ReactNode; // a picture or a number above the title
  alwaysOpen?: boolean; // wide enough to keep its text showing on a phone
  style?: CSSProperties;
  className: string; // the card: its look and how many columns it takes
  textClassName?: string;
  titleClassName: string;
  bodyClassName: string;
};

// A grid of cards. On a phone they sit side by side showing their titles, and a
// tap anywhere on a card opens its text, one card at a time. Wider screens show
// everything. The phone behaviour is in globals.css under "reveal grids".
export function RevealGrid({ className, tiles }: { className: string; tiles: RevealTile[] }) {
  const [open, toggle] = useOneOpen(null, 0);
  const id = useId();

  return (
    <>
      {/* without JavaScript nothing can be tapped open, so show all the text */}
      <noscript>
        <style>{`.reveal-body{display:block!important}.reveal-plus{display:none!important}`}</style>
      </noscript>

      <ul className={`reveal-grid ${className}`}>
        {tiles.map((tile, i) => (
          <li
            key={tile.title}
            className={`relative ${tile.className}`}
            style={tile.style}
            data-open={tile.alwaysOpen || open === i}
          >
            {/* keyed, or React warns about an element handed over by a server component */}
            <Fragment key="head">{tile.head}</Fragment>
            <div className={tile.textClassName}>
              <h3 className={tile.titleClassName}>
                {tile.alwaysOpen ? (
                  tile.title
                ) : (
                  <>
                    <span className="max-sm:hidden">{tile.title}</span>
                    <button
                      type="button"
                      className="reveal-button w-full cursor-pointer text-left sm:hidden"
                      aria-expanded={open === i}
                      aria-controls={`${id}-${i}`}
                      onClick={(event) => toggle(i, event.currentTarget.closest("li")!)}
                    >
                      {tile.title}
                      <span aria-hidden="true" className="reveal-plus">
                        +
                      </span>
                    </button>
                  </>
                )}
              </h3>
              <p id={`${id}-${i}`} className={`reveal-body ${tile.bodyClassName}`}>
                {tile.body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
