"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { LINKS, currentKind, scrollToPart, useActiveHref } from "@/components/navLinks";

// The tabs in the header from md up, with a pill that slides to the active one.
// Phones get MobileMenu instead. The look is in globals.css under "header tabs".
export function MainNav() {
  const active = useActiveHref();
  const nav = useRef<HTMLElement>(null);
  const [pill, setPill] = useState({ x: 0, width: 0, on: false });

  // Put the pill behind the active link, and keep it there as fonts load or the
  // window changes. A resize observer also reports once as soon as it starts.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const link = nav.current?.querySelector<HTMLElement>("[aria-current]");
      // with nothing to point at it fades out where it is
      setPill((was) => (link?.offsetWidth ? { x: link.offsetLeft, width: link.offsetWidth, on: true } : { ...was, on: false }));
    });
    observer.observe(nav.current!);
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav ref={nav} className="nav-tabs hidden items-center gap-1 md:flex" aria-label="Main">
      {/* not rendered until there is somewhere to put it, so it never slides in from the edge */}
      {pill.width > 0 && (
        <span aria-hidden="true" className="nav-pill" data-on={pill.on} style={{ width: pill.width, translate: `${pill.x}px` }} />
      )}
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="nav-tab"
          aria-current={link.href === active ? currentKind(link) : undefined}
          onClick={(event) => scrollToPart(event.currentTarget)}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
