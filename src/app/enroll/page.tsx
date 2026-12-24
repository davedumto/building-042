import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EnrollForm } from "./EnrollForm";
import { COURSE } from "@/lib/site";

export const metadata = {
  title: `Enroll · ${COURSE.title} · Velu`,
};

export default function EnrollPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="container-page grid gap-14 pb-24 pt-16 lg:grid-cols-[1fr_1fr] lg:pt-24">
          <div>
            <span className="eyebrow">Enroll</span>
            <h1 className="display mt-6 text-[clamp(2.5rem,6vw,4.5rem)]">{COURSE.title}</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[color:var(--muted)]">{COURSE.subtitle}</p>
            <ul className="mt-10 space-y-4 text-lg">
              {["Live online sessions on WhatsApp and Google Meet", "Marketing, branding, video and automation with AI", "Bonus prompt library for content and ads"].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-2.5 w-2.5 flex-none rounded-full bg-lime ring-2 ring-ink" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <EnrollForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
