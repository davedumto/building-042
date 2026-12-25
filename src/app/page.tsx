import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccentCard, SectionHead, accentStyle } from "@/components/Sections";
import { ProblemSection } from "@/components/ProblemSection";
import { PillarsSection } from "@/components/PillarsSection";
import { FaqSection } from "@/components/FaqSection";
import { HeroSection } from "@/components/HeroSection";
import { CLASSES, SERVICES, SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />

        {/* ---------- TWO WAYS IN ---------- */}
        <div className="container-page grid grid-cols-2 gap-3 pb-10 pt-2 sm:pb-20 sm:pt-4 md:gap-6">
          <a href="#services" className="card card-hover block p-4 sm:p-8" style={accentStyle("var(--color-coral)")}>
            <span className="eyebrow">No time?</span>
            <span className="mt-3 block text-lg font-semibold leading-tight sm:mt-4 sm:text-2xl">
              We’ll do it <span aria-hidden="true">→</span>
            </span>
            <span className="mt-3 block leading-relaxed text-[color:var(--muted)] max-md:hidden">
              We’ll sort out your brand, website, posts and follow-ups.
            </span>
          </a>
          <a href="#course" className="card card-hover block p-4 sm:p-8" style={accentStyle("var(--color-lime)")}>
            <span className="eyebrow">Want to learn?</span>
            <span className="mt-3 block text-lg font-semibold leading-tight sm:mt-4 sm:text-2xl">
              Join us <span aria-hidden="true">→</span>
            </span>
            <span className="mt-3 block leading-relaxed text-[color:var(--muted)] max-md:hidden">
              Live classes, including one for 2027 that you help us plan.
            </span>
          </a>
        </div>

        <ProblemSection />
        <PillarsSection />

        {/* ---------- DONE FOR YOU ---------- */}
        <section id="services" className="border-t-2 border-ink bg-surface">
          <div className="container-page section">
            <SectionHead eyebrow="Done for you" title="Too much on your plate? Give some of it to us." />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-8">
              {SERVICES.map((s) => (
                <li key={s.title}>
                  <AccentCard {...s} half />
                </li>
              ))}
            </ul>
            {SITE.contactLink ? (
              <a href={SITE.contactLink} className="btn btn-primary mt-8 w-full sm:mt-12 sm:w-auto">
                Talk to us about your project <span aria-hidden="true">→</span>
              </a>
            ) : (
              <Link href="/inquiry" className="btn btn-primary mt-8 w-full sm:mt-12 sm:w-auto">
                Tell us what you need <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </section>

        {/* ---------- LEARN IT ---------- */}
        <section id="course" className="border-t-2 border-ink bg-ink text-ink-inv">
          <div className="container-page section">
            <SectionHead dark eyebrow="Classes" title="Rather do it yourself? Come to class." />
            <ul className="mt-8 grid gap-6 sm:mt-12 md:grid-cols-2 md:gap-8">
              {CLASSES.map((c, i) => (
                <li key={c.title} className="dark-card flex flex-col items-start p-5 sm:p-8">
                  <span className="rounded-full border-2 border-lime px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-lime">
                    {c.kicker}
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{c.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-[color:var(--muted-inv)] sm:text-lg">{c.body}</p>
                  <p className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-[color:var(--muted-inv)]">{c.note}</p>
                  {/* pushed to the bottom, so the two buttons line up side by side */}
                  <div className="mt-auto w-full pt-6">
                    <Link href={c.href} className={`btn w-full text-center sm:w-auto ${i === 0 ? "btn-inverse" : "btn-lime"}`}>
                      {c.action} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FaqSection />

        {/* ---------- YOUR 2027 ---------- */}
        <section id="inquiry" className="border-t-2 border-ink bg-surface">
          <div className="container-page section flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between md:gap-8">
            <div>
              <h2 className="display max-w-2xl text-[clamp(2.25rem,5.5vw,4rem)]">Let’s talk about your 2027.</h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[color:var(--muted)] sm:mt-5 sm:text-lg">
                We want to help you grow your revenue{" "}
                <span className="whitespace-nowrap">3 to 5 times</span>{" "}
                next year. We can’t promise that, but it’s what we’ll be working towards with you.
                So tell us what’s been getting in the way.
              </p>
            </div>
            <Link href="/inquiry" className="btn btn-lime w-full text-center !leading-snug sm:w-auto md:shrink-0">
              Tell us your goal for 2027 <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
