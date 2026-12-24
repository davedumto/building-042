import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccentCard, SectionHead, accentStyle } from "@/components/Sections";
import { ProblemSection } from "@/components/ProblemSection";
import { OutcomesSection } from "@/components/OutcomesSection";
import { EdgeSection } from "@/components/EdgeSection";
import { FaqSection } from "@/components/FaqSection";
import { HeroSection } from "@/components/HeroSection";
import { RevealGrid } from "@/components/RevealGrid";
import { AUDIENCES, COURSE, MODULES, SERVICES, SITE, SKILLS } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />

        {/* ---------- TWO WAYS IN ---------- */}
        <div className="container-page grid grid-cols-2 gap-3 pb-10 pt-2 sm:pb-20 sm:pt-4 md:gap-6">
          <a href="#course" className="card card-hover block p-4 sm:p-8" style={accentStyle("var(--color-lime)")}>
            <span className="eyebrow">Learn it</span>
            <span className="mt-3 block text-lg font-semibold leading-tight sm:mt-4 sm:text-2xl">
              {COURSE.title} <span aria-hidden="true">→</span>
            </span>
            <span className="mt-3 block leading-relaxed text-[color:var(--muted)] max-md:hidden">
              A live online course in marketing, branding and AI.
            </span>
          </a>
          <a href="#services" className="card card-hover block p-4 sm:p-8" style={accentStyle("var(--color-coral)")}>
            <span className="eyebrow">Have it done</span>
            <span className="mt-3 block text-lg font-semibold leading-tight sm:mt-4 sm:text-2xl">
              Our services <span aria-hidden="true">→</span>
            </span>
            <span className="mt-3 block leading-relaxed text-[color:var(--muted)] max-md:hidden">
              Strategy, websites, automation and writing, handled for you.
            </span>
          </a>
        </div>

        <ProblemSection />
        <OutcomesSection />

        {/* ---------- THREE SKILLS ---------- */}
        <section className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <SectionHead eyebrow="What we teach" title="Three skills. One outcome: income." />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
              {SKILLS.map((s, i) => {
                // AI runs under the other two on a phone: it is the leverage across both.
                const across = i === SKILLS.length - 1;
                return (
                  <li key={s.title} className={across ? "col-span-2 md:col-span-1" : ""}>
                    <AccentCard {...s} half={!across} />
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 max-w-2xl text-base leading-relaxed sm:mt-10 sm:text-lg">
              Each module ends with something you can use that week, not just a certificate.
            </p>
          </div>
        </section>

        {/* ---------- BEGINNER OR EXPERIENCED ---------- */}
        <section className="border-t-2 border-ink">
          <div className="container-page section">
            <SectionHead eyebrow="Who it is for" title="Whether you are starting out or already using AI" />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-8">
              {AUDIENCES.map((a) => (
                <li key={a.title}>
                  <AccentCard {...a} half />
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-2xl text-base leading-relaxed sm:mt-10 sm:text-lg">
              Either way, the goal is the same: work that gets seen, trusted and paid.
            </p>
          </div>
        </section>

        <EdgeSection />

        {/* ---------- SERVICES ---------- */}
        <section id="services" className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <SectionHead
              eyebrow="Services"
              title="We also do the work for you."
              intro="Velu is an agency as well as a classroom. If you would rather have it done than learn it, this is what we take on."
            />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-8">
              {SERVICES.map((s) => (
                <li key={s.title}>
                  <AccentCard {...s} half />
                </li>
              ))}
            </ul>
            {SITE.contactLink && (
              <a href={SITE.contactLink} className="btn btn-primary mt-8 w-full sm:mt-12 sm:w-auto">
                Talk to us about your project <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </section>

        {/* ---------- COURSE ---------- */}
        <section id="course" className="border-t-2 border-ink bg-ink text-ink-inv">
          <div className="container-page section">
            <span className="eyebrow eyebrow--dark">The course</span>
            <h2 className="display mt-4 max-w-4xl text-[clamp(2.25rem,5.5vw,4.25rem)] sm:mt-6">
              {COURSE.title}
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[color:var(--muted-inv)] sm:mt-5 sm:text-lg">{COURSE.subtitle}</p>

            <RevealGrid
              className="mt-6 grid grid-cols-2 gap-3 sm:mt-14 md:gap-px md:overflow-hidden md:rounded-[28px] md:border-2 md:border-ink-inv/16 md:bg-ink-inv/16"
              tiles={MODULES.map((m, i) => ({
                title: m.title,
                body: m.body,
                head: <span className="font-mono text-xs text-lime">{String(i + 1).padStart(2, "0")}</span>,
                className:
                  "bg-ink p-3.5 max-md:rounded-2xl max-md:border-2 max-md:border-ink-inv/16 max-md:bg-[#17171C] sm:p-5 md:p-8",
                titleClassName: "mt-3 text-[15px] font-semibold leading-snug sm:text-lg md:mt-4 md:text-xl",
                bodyClassName:
                  "mt-2 text-[13px] leading-snug text-[color:var(--muted-inv)] sm:mt-3 sm:text-base sm:leading-relaxed",
              }))}
            />

            <div className="dark-card mt-6 flex flex-col gap-5 p-5 sm:mt-14 sm:gap-8 sm:p-8 md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[color:var(--muted-inv)]">
                  Enrolment
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight sm:mt-3 sm:text-4xl">
                  ₦{COURSE.priceNgn.toLocaleString("en-NG")}
                </p>
                <p className="mt-3 max-w-md text-[color:var(--muted-inv)]">
                  Live online sessions on WhatsApp and Google Meet, sharper
                  methods and tools, access to services, and the full prompt
                  library.
                </p>
              </div>
              <Link href="/enroll" className="btn btn-inverse w-full text-center !leading-snug md:w-auto md:shrink-0">
                <span className="text-balance">
                  Reserve your seat in under a minute <span aria-hidden="true">→</span>
                </span>
              </Link>
            </div>
          </div>
        </section>

        <FaqSection />

        {/* ---------- NOT READY YET ---------- */}
        <section id="inquiry" className="border-t-2 border-ink bg-surface">
          <div className="container-page section flex flex-col items-start gap-6 md:flex-row md:gap-8 md:items-center md:justify-between">
            <div>
              <h2 className="display max-w-2xl text-[clamp(2rem,4.5vw,3.25rem)]">
                Not ready to enrol yet?
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[color:var(--muted)] sm:mt-5 sm:text-lg">
                Tell us which skill you most need. We are deciding what Velu
                teaches next, and your answer shapes it.
              </p>
            </div>
            <Link href="/inquiry" className="btn btn-lime w-full text-center !leading-snug sm:w-auto md:shrink-0">
              Tell us what you want to learn <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
