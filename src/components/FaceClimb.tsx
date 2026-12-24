import type { CSSProperties } from "react";
import { Face, type FaceProps } from "@/components/Face";
import { FACES } from "@/lib/site";

// The about page's picture: a big tick (and a V for Velu) with a face on every
// step, climbing from noticed to trusted to paid.

// Centre (cx, cy) and diameter d of each face, in a 100 × 80 box.
const STEPS: (Omit<FaceProps, "style"> & { cx: number; cy: number; d: number })[] = [
  { photo: FACES.locs, accent: "var(--color-sky)", cx: 9, cy: 40, d: 12, delay: 0.3, chip: "Noticed", chipAt: "above" },
  { photo: FACES.earring, accent: "var(--color-violet)", cx: 19.5, cy: 52, d: 12, delay: 0.42 },
  { photo: FACES.redBraids, accent: "var(--color-coral)", cx: 31, cy: 64, d: 14.5, delay: 0.54 },
  { photo: FACES.headwrap, accent: "var(--color-amber)", cx: 43, cy: 53, d: 12.5, delay: 0.66 },
  { photo: FACES.bandana, accent: "var(--color-lime)", cx: 54.5, cy: 43, d: 13.5, delay: 0.78, chip: "Trusted", chipAt: "right" },
  { photo: FACES.yellow, accent: "var(--color-blue)", cx: 66, cy: 32.5, d: 13, delay: 0.9 },
  { photo: FACES.shortHair, accent: "var(--color-coral)", cx: 77, cy: 21.5, d: 14, delay: 1.02 },
  { photo: FACES.strawHat, accent: "var(--color-lime)", cx: 89, cy: 11, d: 18, delay: 1.14, chip: "Paid", chipAt: "above" },
];

export function FaceClimb() {
  return (
    <div
      className="climb relative aspect-[5/4] w-full"
      style={{ "--rise": "260px" } as CSSProperties}
      data-scene="climb"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <polyline
          points={STEPS.map((s) => `${s.cx},${s.cy}`).join(" ")}
          className="draw-in"
          stroke="var(--color-lime)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
        />
      </svg>

      {STEPS.map(({ cx, cy, d, ...face }) => (
        <Face
          key={face.photo}
          {...face}
          style={{ "--x": `${cx - d / 2}%`, "--y": `${((cy - d / 2) / 80) * 100}%`, "--size": `${d}%` } as CSSProperties}
        />
      ))}
    </div>
  );
}
