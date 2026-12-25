import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AmakaMessage } from "./AmakaMessage";
import { InquiryForm } from "./InquiryForm";

export const metadata = {
  title: "Make 2027 pay · Velu",
  description: "Tell Velu what held you back, and help shape the 2027 masterclass.",
};

export default function InquiryPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="container-page pb-24 pt-16 lg:pt-24">
          {/* side by side on desktop, one under the other on smaller screens */}
          <div className="lg:flex lg:items-center lg:gap-12 xl:gap-20">
            <div className="lg:flex-1">
              <h1 className="display max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)]">Make 2027 pay.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)]">
                We’re aiming to help you grow revenue{" "}
                <span className="whitespace-nowrap">3–5x</span>{" "}
                in 2027. It’s an aim, not a promise, and your answers are how we get there.
              </p>
            </div>
            <div className="mt-10 max-w-xl lg:mt-0 lg:w-[28rem] lg:flex-none">
              <AmakaMessage />
            </div>
          </div>
          <div className="mt-12 lg:mt-20">
            <InquiryForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
