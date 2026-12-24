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
            We are building the course around what people actually need. Pick
            the skills that matter to you and tell us about your goals.
          </p>
          <div className="mt-16">
            <InquiryForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
