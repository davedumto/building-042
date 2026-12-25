"use client";

import { SectionHead } from "@/components/Sections";
import { useOneOpen } from "@/components/useOneOpen";
import { FAQS } from "@/lib/site";

// Questions and answers laid out as a chat: tap a question and Velu replies.
// The movement lives in globals.css under "questions".
export function FaqSection() {
  // 420ms: the time an answer takes to close.
  const [open, toggle] = useOneOpen(0, 420);

  return (
    <section className="border-t-2 border-ink">
      {/* without JavaScript nothing can be tapped open, so show every answer */}
      <noscript>
        <style>{`.faq-panel{grid-template-rows:1fr!important;visibility:visible!important}.faq-panel *{opacity:1!important;scale:1!important;translate:none!important}`}</style>
      </noscript>

      <div className="container-page section grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-12">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead title="Things people usually ask" />
        </div>
        <ul className="flex flex-col gap-3 sm:gap-4">
          {FAQS.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li key={faq.title}>
                <h3 className="ml-auto w-fit max-w-full sm:max-w-[92%]">
                  <button
                    type="button"
                    id={`faq-question-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    onClick={(event) => toggle(i, event.currentTarget)}
                    className="group flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-3xl rounded-br-md border-2 border-ink bg-surface px-4 py-3 text-left text-base font-semibold leading-snug transition-[background-color,color,box-shadow,scale] duration-200 hover:shadow-[4px_4px_0_0_var(--color-lime)] active:scale-[0.97] aria-expanded:bg-ink aria-expanded:text-ink-inv sm:gap-4 sm:px-5 sm:text-lg"
                  >
                    {faq.title}
                    <span
                      aria-hidden="true"
                      className="ml-auto text-2xl leading-none transition-transform duration-300 group-aria-expanded:rotate-[135deg]"
                    >
                      +
                    </span>
                  </button>
                </h3>

                <div
                  id={`faq-answer-${i}`}
                  aria-labelledby={`faq-question-${i}`}
                  className="faq-panel"
                  data-open={isOpen}
                >
                  <div>
                    <div className="flex items-end gap-2 pb-3 pl-0.5 pr-3 pt-3 sm:gap-3">
                      <span
                        aria-hidden="true"
                        className="faq-avatar flex h-8 w-8 flex-none items-center justify-center rounded-full border-2 border-ink bg-lime text-sm font-semibold sm:h-10 sm:w-10"
                      >
                        V
                      </span>
                      <p
                        className="faq-answer rounded-3xl rounded-bl-md border-2 border-ink bg-surface px-4 py-4 leading-relaxed sm:px-6"
                        style={{ boxShadow: "6px 6px 0 0 var(--color-lime)" }}
                      >
                        {faq.body}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
