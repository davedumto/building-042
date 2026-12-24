// The header's links, shared by the desktop tabs and the phone menu, and the
// rule for which one is lit.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// `section` names a part of the home page: its link lights up while that part is
// being read. The others light up on their own page.
export const LINKS = [
  { href: "/#services", label: "Services", section: "services" },
  { href: "/#course", label: "The course", section: "course" },
  { href: "/about", label: "About" },
] as const;

export const SECTIONS = LINKS.flatMap((link) => ("section" in link ? [link.section] : []));

// The link for where the reader is, if any of them is.
export function activeHref(pathname: string | null, section: string | null) {
  const link = LINKS.find((l) => ("section" in l ? pathname === "/" && l.section === section : l.href === pathname));
  return link?.href ?? null;
}

// Which of those sections is under a line 40% of the way down the screen.
function useSectionInView(enabled: boolean) {
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        setSection(SECTIONS.find((id) => inView.has(id)) ?? null);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const id of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [enabled]);

  return section;
}

export function useActiveHref() {
  const pathname = usePathname();
  return activeHref(pathname, useSectionInView(pathname === "/"));
}

// Next does not scroll when a link names the part of the page already in the
// address, so a link to a part of this page scrolls there itself.
export function scrollToPart(link: HTMLAnchorElement) {
  if (link.pathname === window.location.pathname && link.hash) document.querySelector(link.hash)?.scrollIntoView();
}

// What a lit link tells a screen reader: a part of this page, or this page.
export const currentKind = (link: (typeof LINKS)[number]) => ("section" in link ? "location" : "page");
