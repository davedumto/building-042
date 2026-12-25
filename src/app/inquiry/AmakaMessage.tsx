import Image from "next/image";

// Amaka's note above the form, laid out as a chat: her picture, then what she
// says. Short on purpose: hello, then the one thing to do.
const BUBBLE =
  "w-fit max-w-full text-pretty rounded-3xl border-2 border-ink bg-surface px-4 py-3 shadow-[5px_5px_0_0_var(--color-lime)] sm:px-5";

export function AmakaMessage() {
  return (
    <figure>
      <figcaption className="flex items-center gap-4">
        {/* her name is written beside it */}
        <Image
          src="/amaka-asadu-dp.jpg"
          alt=""
          width={112}
          height={112}
          loading="eager"
          className="h-28 w-28 flex-none rounded-full border-2 border-ink shadow-[5px_5px_0_0_var(--color-lime)] sm:h-32 sm:w-32"
        />
        <span className="flex flex-col items-start gap-2">
          <span className="text-2xl font-semibold leading-none">Amaka Asadu</span>
          <span className="eyebrow">Marketing strategist</span>
        </span>
      </figcaption>

      <blockquote className="mt-5 flex flex-col items-start gap-4 text-lg leading-relaxed">
        {/* {" "} is written out: the build can drop a plain space next to a tag */}
        <p className={`${BUBBLE} rounded-tl-md`}>
          Hiii, it’s Amaka <span aria-hidden="true">💃🏽</span>
          {" "}I’m so excited to do 2027 with you!
        </p>
        <p className={BUBBLE}>
          <mark className="bg-lime px-1 text-ink">Tick everything</mark>
          {" "}that held you back in 2026. We will build a masterclass around it, so you hit your revenue target.
        </p>
      </blockquote>
    </figure>
  );
}
