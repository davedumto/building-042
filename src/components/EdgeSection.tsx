import type { ReactNode } from "react";
import { SectionHead } from "@/components/Sections";
import { EDGE } from "@/lib/site";

const TILES: Record<(typeof EDGE)[number]["scene"], { tone: string; icon: ReactNode }> = {
  target: {
    tone: "bg-lime",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v5M12 18v5M1 12h5M18 12h5" />
      </>
    ),
  },
  tools: {
    tone: "bg-surface",
    icon: (
      <>
        <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
        <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
        <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
        <path d="M17.25 13.5V21M13.5 17.25H21" />
      </>
    ),
  },
  link: {
    tone: "bg-coral",
    icon: (
      <>
        <circle cx="6" cy="18" r="3.5" />
        <circle cx="18" cy="6" r="3.5" />
        <path d="m8.5 15.5 7-7" />
      </>
    ),
  },
};

export function EdgeSection() {
  return (
    <section className="border-t-2 border-ink bg-ink text-ink-inv">
      <div className="container-page section">
        <SectionHead dark eyebrow="Why Velu" title="What you get with us" />
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-6 md:grid-cols-3">
          {EDGE.map((edge, i) => {
            // On a phone the first tile runs the full width and the other two share a row.
            const wide = i === 0;
            return (
              <li
                key={edge.title}
                className={`rounded-[22px] text-ink sm:p-7 ${wide ? "col-span-2 p-5 md:col-span-1" : "p-3.5"} ${TILES[edge.scene].tone}`}
              >
                <svg
                  data-scene={edge.scene}
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className={`sm:h-12 sm:w-12 ${wide ? "h-10 w-10" : "h-8 w-8"}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  {TILES[edge.scene].icon}
                </svg>
                <h3 className={`mt-4 font-semibold leading-tight sm:mt-10 sm:text-2xl ${wide ? "text-xl" : "text-base"}`}>
                  {edge.title}
                </h3>
                <p className={`mt-2 sm:mt-4 sm:text-base sm:leading-relaxed ${wide ? "leading-relaxed" : "text-[13px] leading-snug"}`}>
                  {edge.body}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
