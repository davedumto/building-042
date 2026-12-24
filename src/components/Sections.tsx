// Building blocks shared by the home and about pages.

// Sets the colour of a .card's hard shadow.
export const accentStyle = (accent: string) => ({ ["--card-accent" as string]: accent });

export function SectionHead({
  eyebrow,
  title,
  intro,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  dark?: boolean;
}) {
  return (
    <>
      {eyebrow && <span className={dark ? "eyebrow eyebrow--dark" : "eyebrow"}>{eyebrow}</span>}
      <h2 className={`display max-w-3xl text-[clamp(2rem,4.5vw,3.25rem)] ${eyebrow ? "mt-4 sm:mt-6" : ""}`}>{title}</h2>
      {intro && (
        <p className={`mt-4 max-w-2xl text-base leading-relaxed sm:mt-6 sm:text-lg ${dark ? "text-[color:var(--muted-inv)]" : "text-[color:var(--muted)]"}`}>
          {intro}
        </p>
      )}
    </>
  );
}

// `half`: the card shares its row with another on a phone, so it is set smaller there.
export function AccentCard({ title, body, accent, half = false }: { title: string; body: string; accent: string; half?: boolean }) {
  return (
    <div className={`card card-hover h-full sm:p-7 ${half ? "p-3.5" : "p-5"}`} style={accentStyle(accent)}>
      <span className="font-mono text-sm" style={{ color: accent }} aria-hidden="true">◆</span>
      <h3 className={`mt-3 font-semibold leading-tight sm:mt-5 sm:text-2xl ${half ? "text-base" : "text-xl"}`}>{title}</h3>
      <p className={`mt-2 text-[color:var(--muted)] sm:mt-4 sm:text-base sm:leading-relaxed ${half ? "text-[13px] leading-snug" : "leading-relaxed"}`}>
        {body}
      </p>
    </div>
  );
}
