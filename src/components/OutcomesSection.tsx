import { RevealGrid } from "@/components/RevealGrid";
import { SectionHead, accentStyle } from "@/components/Sections";
import { Scene } from "@/components/scenes";
import { OUTCOMES } from "@/lib/site";

export function OutcomesSection() {
  return (
    <section className="border-t-2 border-ink bg-surface">
      <div className="container-page section">
        <SectionHead eyebrow="Outcomes" title="What you’ll be able to do after this class" />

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
              head: <Scene name={outcome.scene} small={!wide} />,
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
