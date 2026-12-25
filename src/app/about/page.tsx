import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccentCard, SectionHead } from "@/components/Sections";
import { FaceClimb } from "@/components/FaceClimb";
import { BELIEFS, FOUNDERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "About · Velu",
  description:
    "Velu is a marketing and branding agency founded by David Ejere and Amaka Asadu. We help talented people get noticed and get paid.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* ---------- ABOUT VELU ---------- */}
        <div className="overflow-clip">
          {/* on a phone the picture sits between the heading and the story */}
          <section className="container-page section grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-x-16 lg:gap-y-10">
            <div className="lg:self-end">
              <span className="eyebrow">About Velu</span>
              <h1 className="display mt-4 text-[clamp(2.5rem,5.5vw,4.25rem)] sm:mt-6">
                Being good at something should pay your bills.
              </h1>
            </div>
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <FaceClimb />
            </div>
            <div className="max-w-2xl space-y-5 text-base leading-relaxed text-[color:var(--muted)] sm:text-lg lg:self-start">
              <p>
                We started Velu because so many talented people are underpaid.
                Usually the talent isn’t the problem. Either nobody knows about
                them, they find selling hard, or the money slips through their
                fingers.
              </p>
              <p>
                So we help with that. We’ll do the marketing and tech for you if
                you like, and if you’d rather learn to do it yourself, we’ll teach
                you.
              </p>
            </div>
          </section>
        </div>

        {/* ---------- BELIEFS ---------- */}
        <section className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <SectionHead eyebrow="What we believe" title="A few things we feel strongly about." />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {BELIEFS.map((b) => (
                <AccentCard key={b.title} {...b} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FOUNDERS ---------- */}
        <section id="founders" className="border-t-2 border-ink">
          <div className="container-page section">
            <SectionHead eyebrow="The two of us" title="We do this work ourselves." />

            <div className="mt-14 grid gap-10 md:grid-cols-2">
              {FOUNDERS.map((f) => (
                <article key={f.name} className="flex flex-col">
                  <div className="portrait aspect-[4/5] w-full">
                    {f.photo ? (
                      <img src={f.photo} alt={f.name} className="h-full w-full object-cover object-top" />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-paper p-8 text-center">
                        <span className="font-mono text-xs uppercase tracking-[0.14em] text-[color:var(--label)]">
                          Photo coming soon
                        </span>
                        <span className="text-2xl font-semibold">{f.name}</span>
                      </div>
                    )}
                  </div>
                  <h3 className="mt-8 text-3xl font-semibold tracking-tight">{f.name}</h3>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.12em] text-[color:var(--label)]">
                    {f.role}
                  </p>
                  <p className="mt-5 leading-relaxed text-[color:var(--muted)]">{f.bio}</p>
                </article>
              ))}
            </div>

            <p className="mt-14 max-w-3xl text-2xl font-semibold leading-snug tracking-tight">
              We only teach what we actually use with clients.
            </p>
          </div>
        </section>

        {/* ---------- WHAT NEXT ---------- */}
        <section className="border-t-2 border-ink bg-surface">
          <div className="container-page section flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <h2 className="display max-w-xl text-[clamp(2rem,4.5vw,3.25rem)]">
              So, what are you working on?
            </h2>
            <div className="flex flex-wrap gap-4 md:shrink-0">
              <Link href="/inquiry" className="btn btn-lime">
                Tell us about it <span aria-hidden="true">→</span>
              </Link>
              <Link href="/#services" className="btn btn-secondary">
                See what we do
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
