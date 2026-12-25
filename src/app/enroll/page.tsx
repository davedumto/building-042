import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccentCard, SectionHead } from "@/components/Sections";
import { OutcomesSection } from "@/components/OutcomesSection";
import { EdgeSection } from "@/components/EdgeSection";
import { RevealGrid } from "@/components/RevealGrid";
import { EnrollForm } from "./EnrollForm";
import { AUDIENCES, COURSE, COURSE_PRICE, MODULES } from "@/lib/site";

export const metadata = {
  title: `${COURSE.title} · Velu`,
  description: COURSE.subtitle,
};

const INCLUDED = [
  "Live classes on WhatsApp and Google Meet",
  "Better ways to do things, and better tools to do them with",
  "Our full prompt library and access to services",
];

// Everything about the class: sign up at the top, the detail underneath.
export default function EnrollPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="container-page grid gap-10 pb-16 pt-10 sm:gap-14 lg:grid-cols-2 lg:pb-24 lg:pt-24">
          <div>
            <span className="eyebrow">Live class</span>
            <h1 className="display mt-4 text-[clamp(2.5rem,6vw,4.5rem)] sm:mt-6">{COURSE.title}</h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-[color:var(--muted)] sm:mt-6">{COURSE.subtitle}</p>
            <ul className="mt-6 space-y-3 text-lg sm:mt-10 sm:space-y-4">
              {INCLUDED.map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-2.5 w-2.5 flex-none rounded-full bg-lime ring-2 ring-ink" />
                  {t}
                </li>
              ))}
            </ul>
            <a href="#inside" className="mt-6 inline-block font-semibold underline underline-offset-4 sm:mt-8">
              See what you’ll learn <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div id="reserve">
            <EnrollForm />
          </div>
        </section>

        <OutcomesSection />

        {/* ---------- INSIDE THE CLASS ---------- */}
        <section id="inside" className="border-t-2 border-ink bg-ink text-ink-inv">
          <div className="container-page section">
            <SectionHead
              dark
              eyebrow="In the class"
              title="What we’ll cover"
              intro="Every module ends with something you can go and use that same week."
            />
            <RevealGrid
              className="mt-6 grid grid-cols-2 gap-3 sm:mt-12 md:gap-6"
              tiles={MODULES.map((m, i) => ({
                title: m.title,
                body: m.body,
                head: <span className="font-mono text-xs text-lime">{String(i + 1).padStart(2, "0")}</span>,
                // the last one is a full row, so none is left sitting alone
                className: `rounded-2xl border-2 border-ink-inv/16 bg-[#17171C] p-3.5 sm:p-5 md:p-7 ${i === MODULES.length - 1 ? "col-span-2" : ""}`,
                titleClassName: "mt-3 text-[15px] font-semibold leading-snug sm:text-lg md:mt-4 md:text-xl",
                bodyClassName: "mt-2 text-[13px] leading-snug text-[color:var(--muted-inv)] sm:mt-3 sm:text-base sm:leading-relaxed",
              }))}
            />
          </div>
        </section>

        {/* ---------- WHO IT IS FOR ---------- */}
        <section className="border-t-2 border-ink">
          <div className="container-page section">
            <SectionHead eyebrow="Is this for you?" title="Starting out or already selling? Both are fine." />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-8">
              {AUDIENCES.map((a) => (
                <li key={a.title}>
                  <AccentCard {...a} half />
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-2xl text-base leading-relaxed sm:mt-10 sm:text-lg">
              Either way, we’ll teach you to sell what people actually want. Nobody buys a birthday
              cake for the flour. They’re buying the moment everybody brings out their phones.
            </p>
          </div>
        </section>

        <EdgeSection />

        {/* ---------- SAVE A SEAT ---------- */}
        <section className="border-t-2 border-ink bg-surface">
          <div className="container-page section flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <h2 className="display max-w-xl text-[clamp(2rem,4.5vw,3.25rem)]">Come learn with us.</h2>
            <a href="#reserve" className="btn btn-lime w-full text-center sm:w-auto">
              Save my seat for {COURSE_PRICE} <span aria-hidden="true">↑</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
