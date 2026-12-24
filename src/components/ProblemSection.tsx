import type { ReactNode } from "react";
import { SectionHead, accentStyle } from "@/components/Sections";
import { SwipeRow } from "@/components/SwipeRow";
import { PROBLEMS } from "@/lib/site";

const RIVALS = ["Another studio", "Some other freelancer", "A louder brand"];
const FOLLOW_UPS = ["Hi! Are you still interested?", "Just checking in.", "Following up again…"];
const AI_NOISE = [
  { text: "New AI tool just dropped", place: "-rotate-2" },
  { text: "10× your output", place: "ml-auto rotate-2" },
  { text: "This changes everything", place: "ml-4 -rotate-1" },
];

// A small scene that acts out each problem. They are decoration: the sentence
// under each one carries the meaning, so screen readers skip them.
const SCENES: Record<(typeof PROBLEMS)[number]["scene"], ReactNode> = {
  // Everyone turns up in the search except you.
  search: (
    <div className="flex h-full flex-col justify-center gap-1.5 px-3 sm:gap-2 sm:px-5">
      <p className="flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-4 py-2 font-mono text-xs">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 flex-none" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="7" cy="7" r="5" />
          <path d="m11 11 4 4" />
        </svg>
        who can help me with my brand?
      </p>
      {RIVALS.map((name) => (
        <p key={name} className="flex items-center gap-3 rounded-xl border-2 border-ink bg-surface px-3 py-1 text-[13px] font-medium sm:py-1.5 sm:text-sm">
          <span className="h-4 w-4 flex-none rounded-full bg-ink" />
          {name}
        </p>
      ))}
      <p className="rounded-xl border-2 border-dashed border-ink/40 px-3 py-1.5 text-sm text-[color:var(--label)]">
        You · page 9
      </p>
    </div>
  ),
  // Three posts, three different personalities.
  posts: (
    <div className="relative h-full">
      <p className="absolute left-[5%] top-5 w-[52%] -rotate-6 rounded-2xl border-2 border-ink bg-lime p-3 font-mono text-sm font-bold uppercase leading-snug">
        Flash sale!!! 50% off today only
      </p>
      <p className="absolute right-[5%] top-14 w-[44%] rotate-6 rounded-2xl border-2 border-ink bg-violet p-4 text-lg italic leading-snug text-white">
        just vibes ✦
      </p>
      <p className="absolute bottom-6 left-[16%] w-[68%] -rotate-2 rounded-2xl border-2 border-ink bg-surface p-3 text-sm font-semibold leading-snug">
        Your trusted partner for innovative solutions.
      </p>
    </div>
  ),
  chase: (
    <div className="flex h-full flex-col justify-center gap-2 px-5">
      {FOLLOW_UPS.map((message) => (
        <p key={message} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-2 text-sm text-ink-inv">
          {message}
        </p>
      ))}
      <p className="ml-auto font-mono text-[11px] uppercase tracking-[0.12em] text-[color:var(--label)]">
        Seen ✓✓ · no reply
      </p>
    </div>
  ),
  noise: (
    <div className="flex h-full flex-col justify-center gap-2 px-5">
      {AI_NOISE.map((note) => (
        <p key={note.text} className={`w-fit rounded-full border-2 border-ink bg-surface px-3 py-1 text-sm font-medium ${note.place}`}>
          ✦ {note.text}
        </p>
      ))}
      <p className="mt-2 flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-ink-inv">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em]">Sales from AI</span>
        <span className="text-4xl font-semibold leading-none text-lime">0</span>
      </p>
    </div>
  ),
};

function Fix({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap rounded-full bg-ink px-3.5 py-1 text-lime">{children}</span>;
}

export function ProblemSection() {
  return (
    <section className="bg-ink text-ink-inv">
      <div className="container-page section">
        <SectionHead dark eyebrow="The problem" title="You are good at what you do. But:" />

        <SwipeRow label="The problems" className="mt-8 grid gap-5 sm:mt-14 sm:gap-10 md:grid-cols-2 md:pb-8">
          {PROBLEMS.map((problem, i) => (
            <li
              key={problem.text}
              className={`card p-3 text-ink transition-[rotate] duration-200 hover:rotate-0 ${i % 2 ? "md:translate-y-8 md:rotate-1" : "md:-rotate-1"}`}
              style={accentStyle(problem.accent)}
            >
              <div data-scene={problem.scene} aria-hidden="true" className="h-60 overflow-hidden rounded-2xl bg-paper">
                {SCENES[problem.scene]}
              </div>
              <p className="px-2 pb-1 pt-4 text-lg font-semibold leading-snug sm:px-3 sm:pb-3 sm:pt-5 sm:text-xl md:text-2xl">{problem.text}</p>
            </li>
          ))}
        </SwipeRow>

        <div className="mt-6 rounded-[28px] bg-lime p-5 text-ink sm:mt-16 sm:p-8 md:p-12" style={{ boxShadow: "10px 10px 0 0 var(--color-coral)" }}>
          <p className="display text-[clamp(2rem,5vw,4rem)]">The gap is rarely talent.</p>
          <p className="mt-4 max-w-3xl text-lg font-medium leading-loose sm:mt-6 sm:text-xl md:text-2xl md:leading-loose">
            It is <Fix>positioning</Fix>, <Fix>a clear offer</Fix>, and <Fix>a system</Fix> that works without you doing
            everything by hand.
          </p>
        </div>
      </div>
    </section>
  );
}
