import { Fragment, type ReactNode } from "react";

// The pictures on the cards: each one shows the thing you walk away with.
// Decoration only, so the words under a picture have to carry the meaning.

const CONSISTENT_POSTS = ["Meet the maker", "How we make it", "Order yours"];
const PACKAGE = ["Sales page", "Email sequence", "A clear price"];
const CALENDAR = ["bg-blue", "bg-lime", "bg-surface", "bg-coral", "bg-lime", "bg-violet", "bg-surface", "bg-amber"];
const STEPS = ["New enquiry", "Reply sent", "Follow-up booked"];
const EVERYONE_ELSE = ["Another studio", "Someone else"];
// Where the money goes once it has somewhere to go.
const SPLIT = [
  { label: "Costs", tone: "bg-coral", width: "w-[40%]" },
  { label: "Your pay", tone: "bg-blue", width: "w-[25%]" },
  { label: "Savings", tone: "bg-amber", width: "w-[15%]" },
  { label: "Growth", tone: "bg-lime", width: "w-[20%]" },
];

function Blank({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`whitespace-nowrap rounded-xl px-3 py-0.5 text-ink ${tone}`}>{children}</span>;
}

export type SceneName = "first" | "position" | "brand" | "offer" | "content" | "system" | "split";

const SCENES: Record<SceneName, { stage: string; art: ReactNode }> = {
  // The search from the first problem, with you at the top of it this time.
  first: {
    stage: "bg-paper",
    art: (
      <div className="flex h-full flex-col justify-center gap-2 px-5 max-sm:px-3">
        <p className="flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-4 py-2 font-mono text-xs">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 flex-none" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="7" cy="7" r="5" />
            <path d="m11 11 4 4" />
          </svg>
          who’s best for this?
        </p>
        <p className="flex items-center justify-between rounded-2xl border-2 border-ink bg-lime px-4 py-3 text-lg font-semibold">
          <span className="flex items-center gap-3">
            <span className="h-5 w-5 flex-none rounded-full bg-ink" />
            You
          </span>
          <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-xs text-lime">1st</span>
        </p>
        {EVERYONE_ELSE.map((name) => (
          <p key={name} className="flex items-center gap-3 rounded-xl border-2 border-ink/25 px-4 py-1.5 text-sm text-[color:var(--label)]">
            <span className="h-4 w-4 flex-none rounded-full bg-ink/25" />
            {name}
          </p>
        ))}
      </div>
    ),
  },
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
          <span className="font-mono text-[11px] uppercase tracking-[0.12em]">1 video ad</span>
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
  split: {
    stage: "bg-paper",
    art: (
      <div className="flex h-full flex-col justify-center gap-4 px-5 max-sm:px-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[color:var(--label)]">Where your money goes</p>
        <div className="flex h-10 overflow-hidden rounded-xl border-2 border-ink">
          {SPLIT.map(({ label, tone, width }) => (
            <span key={label} className={`h-full ${tone} ${width}`} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {SPLIT.map(({ label, tone }) => (
            <p key={label} className="flex items-center gap-2 text-sm font-semibold">
              <span className={`h-3.5 w-3.5 flex-none rounded-full border-2 border-ink ${tone}`} />
              {label}
            </p>
          ))}
        </div>
      </div>
    ),
  },
};

// `small`: the card is half width on a phone, so its picture is drawn smaller there.
export function Scene({ name, small = false }: { name: SceneName; small?: boolean }) {
  return (
    <div
      data-scene={name}
      aria-hidden="true"
      className={`h-52 overflow-hidden rounded-2xl sm:h-56 ${small ? "max-sm:[zoom:0.6]" : ""} ${SCENES[name].stage}`}
    >
      {SCENES[name].art}
    </div>
  );
}
