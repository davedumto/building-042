import { Fragment, type ReactNode } from "react";
import { RevealGrid } from "@/components/RevealGrid";
import { SectionHead, accentStyle } from "@/components/Sections";
import { OUTCOMES } from "@/lib/site";

const CONSISTENT_POSTS = ["Same voice.", "Same look.", "Same message."];
const PACKAGE = ["Sales page", "Email sequence", "A clear price"];
const CALENDAR = ["bg-blue", "bg-lime", "bg-surface", "bg-coral", "bg-lime", "bg-violet", "bg-surface", "bg-amber"];
const STEPS = ["New enquiry", "Reply sent", "Follow-up booked"];

function Blank({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`whitespace-nowrap rounded-xl px-3 py-0.5 text-ink ${tone}`}>{children}</span>;
}

// Each outcome is drawn as the thing you walk away with. Decoration only: the
// title and sentence under it carry the meaning.
const SCENES: Record<(typeof OUTCOMES)[number]["scene"], { stage: string; art: ReactNode }> = {
  position: {
    stage: "bg-ink text-ink-inv",
    art: (
      <div className="flex h-full items-center px-4 sm:px-6 md:px-10">
        <p className="text-xl font-semibold leading-[1.75] sm:text-2xl sm:leading-[1.75] md:text-3xl md:leading-[1.75]">
          I help <Blank tone="bg-lime">new founders</Blank> win <Blank tone="bg-coral">their first clients</Blank> with{" "}
          <Blank tone="bg-amber">a clear offer</Blank>.
        </p>
      </div>
    ),
  },
  brand: {
    stage: "bg-paper",
    // In a half-width card the three posts lie across instead of standing side by side.
    art: (
      <div className="flex h-full items-center gap-2 px-4 max-sm:flex-col max-sm:justify-center max-sm:px-2.5">
        {CONSISTENT_POSTS.map((line) => (
          <p key={line} className="flex h-36 flex-1 flex-col justify-between rounded-2xl border-2 border-ink bg-lime p-2.5 max-sm:h-auto max-sm:w-full max-sm:flex-none max-sm:flex-row max-sm:items-center max-sm:justify-start max-sm:gap-2">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-ink text-xs font-semibold text-lime">Y</span>
            <span className="text-sm font-semibold leading-tight">{line}</span>
          </p>
        ))}
      </div>
    ),
  },
  offer: {
    stage: "bg-paper",
    art: (
      <div className="flex h-full flex-col justify-center gap-3 px-5 max-sm:px-2.5">
        <div className="rounded-2xl border-2 border-ink bg-surface px-4 py-3 max-sm:px-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[color:var(--label)]">Your package</p>
          {PACKAGE.map((item) => (
            <p key={item} className="mt-1.5 flex items-center gap-2 text-sm font-medium">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] text-lime">✓</span>
              {item}
            </p>
          ))}
        </div>
        <p className="w-fit -rotate-2 rounded-2xl rounded-bl-sm border-2 border-ink bg-coral px-4 py-2 text-sm font-semibold">
          Yes, let’s do it.
        </p>
      </div>
    ),
  },
  content: {
    stage: "bg-paper",
    art: (
      <div className="flex h-full flex-col justify-center gap-3 px-5 max-sm:px-3">
        {/* a month of posts */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 30 }, (_, day) => (
            <span key={day} className={`h-5 rounded-md border-2 border-ink ${CALENDAR[day % CALENDAR.length]}`} />
          ))}
        </div>
        <p className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-2.5 text-ink-inv max-sm:gap-2 max-sm:px-3">
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-lime text-xs text-ink">▶</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">1 AI video ad</span>
        </p>
      </div>
    ),
  },
  system: {
    stage: "bg-lime",
    art: (
      <div className="flex h-full flex-col items-center justify-center gap-1">
        {STEPS.map((step, i) => (
          <Fragment key={step}>
            {i > 0 && <span className="text-lg font-semibold leading-none">↓</span>}
            <span className="w-48 max-w-[90%] rounded-full border-2 border-ink bg-surface py-1.5 text-center text-sm font-semibold">
              {step}
            </span>
          </Fragment>
        ))}
        <span className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="h-2 w-2 rounded-full bg-ink motion-safe:animate-pulse" />
          Running by itself
        </span>
      </div>
    ),
  },
};

export function OutcomesSection() {
  return (
    <section>
      <div className="container-page section">
        <SectionHead eyebrow="Outcomes" title="What you will be able to do after Velu" />

        <RevealGrid
          className="mt-8 grid grid-cols-2 gap-4 sm:mt-14 sm:gap-8 lg:grid-cols-6"
          tiles={OUTCOMES.map((outcome) => {
            // The first card is the wide one.
            const wide = outcome.scene === "position";
            return {
              title: outcome.title,
              body: outcome.body,
              alwaysOpen: wide,
              style: accentStyle(outcome.accent),
              className: `card flex flex-col sm:p-3 ${wide ? "col-span-2 p-3 lg:col-span-4" : "p-2 lg:col-span-2"}`,
              // In a half-width card on a phone the picture is drawn smaller.
              head: (
                <div
                  data-scene={outcome.scene}
                  aria-hidden="true"
                  className={`h-52 overflow-hidden rounded-2xl sm:h-56 ${wide ? "" : "max-sm:[zoom:0.6]"} ${SCENES[outcome.scene].stage}`}
                >
                  {SCENES[outcome.scene].art}
                </div>
              ),
              textClassName: "px-1.5 pb-1 pt-3 sm:px-3 sm:pb-3 sm:pt-5",
              titleClassName: `font-semibold leading-tight sm:text-2xl ${wide ? "text-xl" : "text-[15px]"}`,
              bodyClassName: `mt-2 text-[color:var(--muted)] sm:mt-3 sm:text-base sm:leading-relaxed ${wide ? "leading-relaxed" : "text-[13px] leading-snug"}`,
            };
          })}
        />
      </div>
    </section>
  );
}
