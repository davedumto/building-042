import { SectionHead, accentStyle } from "@/components/Sections";
import { Scene } from "@/components/scenes";
import { PILLARS } from "@/lib/site";

// What Velu works on: the answer to the problems above.
export function PillarsSection() {
  return (
    <section id="fix">
      <div className="container-page section">
        <SectionHead eyebrow="How we help" title="Here’s what we’ll sort out with you." />

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-8">
          {PILLARS.map((pillar) => (
            <li key={pillar.title} className="card flex flex-col p-2 sm:p-3" style={accentStyle(pillar.accent)}>
              <Scene name={pillar.scene} small />
              <div className="px-1.5 pb-1 pt-3 sm:px-3 sm:pb-3 sm:pt-5">
                <h3 className="text-[15px] font-semibold leading-tight sm:text-2xl">{pillar.title}</h3>
                <p className="mt-2 text-[13px] leading-snug text-[color:var(--muted)] sm:mt-3 sm:text-base sm:leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
