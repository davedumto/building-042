import Link from "next/link";
import type { CSSProperties } from "react";
import { Face, type FaceProps } from "@/components/Face";
import { FACES } from "@/lib/site";

// The headline, ringed by people whose work is paying off. On load the circles
// rise from the bottom of the screen into place. A wide screen scatters them
// around the words; a narrow one sets a row above and a row below.

// x, y and wide place and size a face on a wide screen. size, and drop (how far
// it hangs below its neighbours), do the same on a narrow one. The top row also
// follows the screen's height, so the button stays in view on a short phone.
type Spot = Omit<FaceProps, "style"> & {
  x: string;
  y: string;
  wide: string;
  size: string;
  drop?: string;
};

const TOP: Spot[] = [
  {
    photo: FACES.bandana, accent: "var(--color-lime)", chip: "Client booked", chipAt: "start", delay: 0.25,
    x: "3.5%", y: "11%", wide: "clamp(84px, 10vw, 144px)", size: "clamp(56px, min(18vw, 11svh), 120px)", drop: "16px",
  },
  {
    photo: FACES.locs, accent: "var(--color-sky)", delay: 0.5,
    x: "15%", y: "38%", wide: "clamp(60px, 6.8vw, 96px)", size: "clamp(46px, min(14vw, 9svh), 92px)",
  },
  {
    photo: FACES.strawHat, accent: "var(--color-lime)", chip: "Sold out", chipAt: "right", delay: 0.1,
    x: "calc(50% - var(--size-lg) / 2)", y: "28px", wide: "clamp(112px, 10.5vw, 144px)",
    size: "clamp(68px, min(23vw, 14svh), 144px)",
  },
  {
    photo: FACES.headwrap, accent: "var(--color-amber)", chip: "They said yes", chipOnMobile: false, delay: 0.55,
    x: "83%", y: "9%", wide: "clamp(80px, 9vw, 128px)", size: "clamp(52px, min(16vw, 10svh), 108px)", drop: "18px",
  },
];

const BOTTOM: Spot[] = [
  {
    photo: FACES.redBraids, accent: "var(--color-coral)", chip: "First client!", chipAt: "start", delay: 0.65,
    x: "5%", y: "61%", wide: "clamp(80px, 9.5vw, 136px)", size: "clamp(68px, 23vw, 132px)", drop: "12px",
  },
  {
    photo: FACES.earring, accent: "var(--color-violet)", delay: 0.85,
    x: "19%", y: "79%", wide: "clamp(56px, 6.4vw, 92px)", size: "clamp(52px, 18vw, 100px)", drop: "34px",
  },
  {
    photo: FACES.yellow, accent: "var(--color-blue)", chip: "Sales are up", delay: 0.35,
    x: "83.5%", y: "62%", wide: "clamp(88px, 10.5vw, 152px)", size: "clamp(72px, 24vw, 136px)",
  },
  {
    photo: FACES.shortHair, accent: "var(--color-coral)", chip: "Fully booked", chipOnMobile: false, delay: 0.75,
    x: "76.5%", y: "37%", wide: "clamp(68px, 8vw, 112px)", size: "clamp(52px, 18vw, 100px)", drop: "30px",
  },
];

// Small coloured tokens between the faces, a few out of focus for depth.
const TOKENS = [
  { name: "growth", accent: "var(--color-lime)", x: "23%", y: "14%", px: 52, delay: 0.7, soft: false,
    path: "M4 16l6-6 4 4 6-7M15 7h5v5" },
  { name: "love", accent: "var(--color-coral)", x: "72%", y: "13%", px: 40, delay: 0.95, soft: true,
    path: "M12 19s-7-4.4-7-9.4A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.6c0 5-7 9.4-7 9.4z" },
  { name: "review", accent: "var(--color-amber)", x: "2%", y: "42%", px: 36, delay: 1.05, soft: true,
    path: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z" },
  { name: "done", accent: "var(--color-sky)", x: "90.5%", y: "38%", px: 44, delay: 0.9, soft: false,
    path: "M5 13l4.5 4.5L19 7" },
  { name: "order", accent: "var(--color-violet)", x: "73%", y: "81%", px: 56, delay: 0.6, soft: false,
    path: "M5.5 8.5h13l-1 11h-11zM9 11V7.5a3 3 0 0 1 6 0V11" },
  { name: "spark", accent: "var(--color-lime)", x: "31%", y: "90%", px: 30, delay: 1.1, soft: true,
    path: "M12 5v14M5 12h14" },
];

function Crowd({ spots, className }: { spots: Spot[]; className: string }) {
  return (
    <div className={`crowd ${className}`} data-scene="crowd" aria-hidden="true">
      {spots.map(({ x, y, wide, size, drop, ...face }) => (
        <Face
          key={face.photo}
          {...face}
          style={{ "--x": x, "--y": y, "--size-lg": wide, "--size": size, "--drop": drop } as CSSProperties}
        />
      ))}
    </div>
  );
}

export function HeroSection() {
  return (
    // fills the screen under the header, but stops growing on very tall ones
    <section className="relative overflow-clip lg:min-h-[min(calc(100svh-82px),820px)]">
      <Crowd spots={TOP} className="pt-4 sm:pt-6" />

      <div className="container-page relative z-10 pt-6 text-center sm:pt-10 lg:pb-16 lg:pt-[188px]">
        <div className="mx-auto max-w-[42rem]">
          <span className="chip">Hi, we’re Velu <span aria-hidden="true">👋</span></span>
          <h1 className="display mt-4 text-[clamp(2.25rem,9.5vw,4.25rem)] sm:mt-6 sm:text-[clamp(2.75rem,5.5vw,4.25rem)]">
            {/* "relative" keeps the highlight below from covering these letters */}
            <span className="relative">Let’s get you </span>
            <span className="bg-lime px-2">paid</span>
            <span className="relative">{" "}for what you’re good{"\u00a0"}at.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[color:var(--muted)] sm:mt-6 sm:text-lg">
            David and Amaka here. We’ll help you get noticed and earn more from
            your work, whether we do it for you or show you how.
          </p>
          {/* full width on a phone: an easy target for a thumb */}
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:justify-center sm:gap-4">
            <Link href="/inquiry" className="btn btn-primary">
              Tell us what you do <span aria-hidden="true">→</span>
            </Link>
            <a href="#fix" className="btn btn-secondary">
              See how we help
            </a>
          </div>
          <p className="mt-4 text-sm text-[color:var(--label)] sm:mt-5">
            It only takes a few minutes, and it saves as you type.
          </p>
        </div>
      </div>

      <Crowd spots={BOTTOM} className="pb-10 pt-6 sm:pb-14 sm:pt-8" />

      {TOKENS.map((t) => (
        <span
          key={t.name}
          aria-hidden="true"
          className={`rise-in absolute hidden items-center justify-center rounded-full border-2 border-ink lg:flex ${
            t.soft ? "blur-[1.5px]" : ""
          }`}
          style={
            { left: t.x, top: t.y, width: t.px, height: t.px, background: t.accent, "--delay": `${t.delay}s` } as CSSProperties
          }
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-3/5 w-3/5 ${t.name === "order" ? "text-paper" : "text-ink"}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={t.path} />
          </svg>
        </span>
      ))}
    </section>
  );
}
