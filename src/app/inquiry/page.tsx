import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { InquiryForm } from "./InquiryForm";

export const metadata = {
  title: "AI inquiry · Velu",
  description: "Tell Velu what you want to learn: branding, marketing, AI video, automation and more.",
};

export default function InquiryPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="container-page pb-24 pt-16 lg:pt-24">
          <span className="eyebrow">AI inquiry</span>
          <h1 className="display mt-6 max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)]">What should Velu teach next?</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)]">
            We aim to help you grow your business revenue 3–5x next year. It is
            an aim, not a promise, and your answers shape how we work towards it.
          </p>
          <figure className="card mt-10 max-w-2xl p-6" style={{ ["--card-accent" as string]: "var(--color-lime)" }}>
            <blockquote className="text-lg leading-relaxed">
              Hi, it&rsquo;s Amaka. I really want to know what you&rsquo;re struggling with and how
              we can work on it. We won&rsquo;t run a class that doesn&rsquo;t teach what you need.
            </blockquote>
            <figcaption className="eyebrow mt-4">Amaka Asadu · Co-founder</figcaption>
          </figure>
          <div className="mt-12">
            <InquiryForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
