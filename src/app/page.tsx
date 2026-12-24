import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { COURSE, FOUNDERS, INQUIRY_GROUPS, MODULES, SITE } from "@/lib/site";

const PILLARS = [
  {
    title: "Skills that matter",
    body: "Not theory for its own sake. We teach the skills people use to earn, build and lead: marketing, branding and AI.",
    accent: "var(--color-blue)",
  },
  {
    title: "Taught by people doing the work",
    body: "Our founders build for clients, brands and audiences every week. What we teach is what we use.",
    accent: "var(--color-coral)",
  },
  {
    title: "Built to create income",
    body: "Every module ends with something you can use: a stronger offer, a sharper brand, a working automation, a way to earn.",
    accent: "var(--color-violet)",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* ---------- HERO ---------- */}
        <section className="container-page grid items-center gap-14 pb-20 pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:pt-24">
          <div>
            <span className="chip">Velu · Enugu</span>
            <h1 className="display mt-7 text-[clamp(2.75rem,7vw,5.5rem)]">
              Learn the skills that
              <br />
              <span className="bg-lime px-2">actually move you</span> forward.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-[color:var(--muted)] sm:text-xl">
              Velu exists to empower people with important, practical skills.
              We start with the ones that matter most right now: marketing,
              branding, and using AI to work smarter and build a real
              advantage.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/enroll" className="btn btn-primary">
                Join The AI Advantage <span aria-hidden="true">→</span>
              </Link>
              <a href="#founders" className="btn btn-secondary">
                Meet the founders
              </a>
            </div>
          </div>

          <div className="card p-7" style={{ ["--card-accent" as string]: "var(--color-lime)" }}>
            <p className="eyebrow">What we believe</p>
            <ul className="mt-6 space-y-5">
              {[
                "Access to the best tools is not enough. You need the skill to use them.",
                "AI is the biggest advantage available right now, and most people are not using it yet.",
                "Learning should lead to income, not just certificates.",
              ].map((line) => (
                <li key={line} className="flex gap-4 text-lg leading-snug">
                  <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 flex-none rounded-full bg-ink" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- ABOUT / PILLARS ---------- */}
        <section id="about" className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <span className="eyebrow">About Velu</span>
            <h2 className="display mt-6 max-w-3xl text-[clamp(2rem,4.5vw,3.25rem)]">
              We help people build the skills that open doors.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)]">
              Velu was born from a simple idea: talent is common, but the right
              skills, taught well, change what people can do. We make those
              skills accessible, and we keep the teaching grounded in real work.
            </p>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {PILLARS.map((p) => (
                <div
                  key={p.title}
                  className="card card-hover p-7"
                  style={{ ["--card-accent" as string]: p.accent }}
                >
                  <span className="font-mono text-sm" style={{ color: p.accent }} aria-hidden="true">◆</span>
                  <h3 className="mt-5 text-2xl font-semibold leading-tight">{p.title}</h3>
                  <p className="mt-4 leading-relaxed text-[color:var(--muted)]">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FOUNDERS ---------- */}
        <section id="founders" className="border-t-2 border-ink">
          <div className="container-page section">
            <span className="eyebrow">The founders</span>
            <h2 className="display mt-6 max-w-3xl text-[clamp(2rem,4.5vw,3.25rem)]">
              Two builders. One mission.
            </h2>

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
          </div>
        </section>

        {/* ---------- COURSE ---------- */}
        <section id="course" className="border-t-2 border-ink bg-ink text-ink-inv">
          <div className="container-page section">
            <span className="eyebrow eyebrow--dark">The course</span>
            <h2 className="display mt-6 max-w-4xl text-[clamp(2.25rem,5.5vw,4.25rem)]">
              {COURSE.title}
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-[color:var(--muted-inv)]">{COURSE.subtitle}</p>

            <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] border-2 border-ink-inv/16 bg-ink-inv/16 md:grid-cols-2">
              {MODULES.map((m, i) => (
                <div key={m.title} className="bg-ink p-8">
                  <span className="font-mono text-xs text-lime">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-xl font-semibold leading-snug">{m.title}</h3>
                  <p className="mt-3 leading-relaxed text-[color:var(--muted-inv)]">{m.body}</p>
                </div>
              ))}
            </div>

            <div className="dark-card mt-14 flex flex-col gap-8 p-8 md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[color:var(--muted-inv)]">
                  Enrollment
                </p>
                <p className="mt-3 text-4xl font-semibold tracking-tight">
                  ₦{COURSE.priceNgn.toLocaleString("en-NG")}
                </p>
                <p className="mt-3 max-w-md text-[color:var(--muted-inv)]">
                  Live online sessions on WhatsApp and Google Meet, plus the
                  full prompt library. Reserve your seat in under a minute.
                </p>
              </div>
              <Link href="/enroll" className="btn btn-inverse">
                Enroll now <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- AI INQUIRY ---------- */}
        <section id="inquiry" className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <span className="eyebrow">AI inquiry</span>
            <h2 className="display mt-6 max-w-3xl text-[clamp(2rem,4.5vw,3.25rem)]">
              Help us decide what Velu teaches next.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)]">
              We are compiling the skills people need most. Choose what
              interests you, from branding and marketing to AI automation and
              income, and tell us what you want to learn.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {INQUIRY_GROUPS.map((g) => (
                <div key={g.title} className="card p-6" style={{ ["--card-accent" as string]: "var(--color-ink)" }}>
                  <h3 className="text-lg font-semibold">{g.title}</h3>
                  <ul className="mt-4 space-y-2 text-[color:var(--muted)]">
                    {g.topics.map((t) => (
                      <li key={t} className="flex gap-3 leading-snug">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-ink" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-12">
              <Link href="/inquiry" className="btn btn-primary">
                Tell us what you want to learn <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- CLOSING CTA ---------- */}
        <section className="border-t-2 border-ink">
          <div className="container-page section flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <h2 className="display max-w-2xl text-[clamp(2rem,4.5vw,3.25rem)]">
              The advantage goes to people who start now.
            </h2>
            <Link href="/enroll" className="btn btn-lime">
              Join {SITE.name} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
