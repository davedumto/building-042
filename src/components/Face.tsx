import Image from "next/image";
import type { CSSProperties } from "react";

// One round portrait with a coloured ring and, optionally, a note of good news.
// The section around it decides where it sits and how big it is (see the
// "faces" rules in globals.css).
export type FaceProps = {
  photo: string;
  accent: string;
  delay: number; // seconds before it sets off
  chip?: string;
  // Where the note sits. "start" keeps it on screen beside the left edge of a
  // phone; "right" moves it beside the face; "above" puts it over the face.
  chipAt?: "below" | "above" | "start" | "right";
  chipOnMobile?: boolean;
  style?: CSSProperties;
};

export function Face({ photo, accent, delay, chip, chipAt = "below", chipOnMobile = true, style }: FaceProps) {
  return (
    <span
      className="face rise-in"
      // a face with a note sits above its neighbours so the note is never covered
      style={{ "--accent": accent, "--delay": `${delay}s`, zIndex: chip ? 1 : 0, ...style } as CSSProperties}
    >
      <span className="face-inner drift">
        {/* decorative: the headline beside it carries the message */}
        <Image
          src={photo}
          alt=""
          width={400}
          height={400}
          sizes="(min-width: 1024px) 160px, 112px"
          loading="eager"
          className="face-photo"
        />
        {chip && (
          <span className={`face-chip pop-in flex ${chipOnMobile ? "" : "max-lg:hidden"}`} data-at={chipAt}>
            <span className="h-2 w-2 flex-none rounded-full" style={{ background: accent }} />
            {chip}
          </span>
        )}
      </span>
    </span>
  );
}
