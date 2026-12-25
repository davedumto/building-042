import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AmakaMessage } from "./AmakaMessage";
import { InquiryForm } from "./InquiryForm";

export const metadata = {
  title: "Let’s talk about your 2027 · Velu",
  description: "Tell us what gave you trouble this year, and help us plan the 2027 masterclass.",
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
              <h1 className="display max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)]">Let’s talk about your 2027.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)]">
                We want to help you grow your revenue{" "}
                <span className="whitespace-nowrap">3 to 5 times</span>{" "}
                in 2027. We can’t promise that, but what you tell us here is where we’ll start.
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
