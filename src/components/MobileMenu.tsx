"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { LINKS, currentKind, scrollToPart, useActiveHref } from "@/components/navLinks";

// Sets an item's place in the queue as the menu pours out.
const order = (i: number) => ({ "--i": i }) as CSSProperties;

// The phone menu: a hamburger that opens a quarter circle of ink from the
// top-right corner, with the page blurred behind it. It is a modal <dialog>, so
// focus stays inside and the page cannot be used until it closes. The drop's
// movement is in globals.css under "phone menu".
export function MobileMenu() {
  const active = useActiveHref();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const leaving = useRef(false);

  function show() {
    dialog.current!.showModal();
    setOpen(true);
  }

  // Plays the closing animation, then really closes.
  async function hide() {
    const menu = dialog.current;
    if (!menu?.open || menu.dataset.closing !== undefined) return;
    menu.dataset.closing = "";
    await Promise.allSettled(menu.getAnimations({ subtree: true }).map((animation) => animation.finished));
    delete menu.dataset.closing;
    menu.close();
  }

  // A link to another page would swap the page and cut the closing animation
  // off, so close first and then click it again. A link to a part of this page
  // scrolls there while the menu closes.
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (leaving.current) return;
    const link = event.currentTarget;
    if (link.pathname === window.location.pathname) {
      scrollToPart(link);
      return void hide();
    }
    event.preventDefault();
    hide().then(() => {
      leaving.current = true;
      link.click();
      leaving.current = false;
    });
  }

  // Turning a phone sideways can reach the desktop layout, which has no menu.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const closeIfWide = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", closeIfWide);
    return () => wide.removeEventListener("change", closeIfWide);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="menu-button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={show}
      >
        <span />
        <span />
        <span />
      </button>

      <dialog
        ref={dialog}
        id="site-menu"
        className="menu-drop"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        // the Escape key
        onCancel={(event) => {
          event.preventDefault();
          hide();
        }}
      >
        {/* tapping the blurred page closes the menu */}
        <div className="menu-veil" aria-hidden="true" onClick={hide} />
        <div className="menu-ripple" aria-hidden="true" />
        {/* one layer stretches across and the other down, which is what makes it wobble like liquid */}
        <div className="menu-ink-x" aria-hidden="true">
          <div className="menu-ink-y" />
        </div>

        <button type="button" className="menu-close" aria-label="Close menu" onClick={hide}>
          <span />
          <span />
        </button>

        <nav className="menu-links" aria-label="Main">
          <ul>
            {LINKS.map((link, i) => (
              <li key={link.href} style={order(i)}>
                <Link href={link.href} className="menu-link" aria-current={link.href === active ? currentKind(link) : undefined} onClick={follow}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li style={order(LINKS.length)}>
              <Link href="/inquiry" className="menu-link menu-link-cta" onClick={follow}>
                Start here
              </Link>
            </li>
          </ul>
        </nav>
      </dialog>
    </>
  );
}
