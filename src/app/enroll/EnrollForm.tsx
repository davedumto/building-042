"use client";

import { useState, useTransition } from "react";
import { enroll } from "./actions";
import { COURSE, COURSE_PRICE } from "@/lib/site";

export function EnrollForm() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ paid: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await enroll({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        whatsapp: String(form.get("whatsapp") ?? ""),
        heardFrom: String(form.get("heardFrom") ?? ""),
      });
      if (!res.ok) return setError(res.error ?? "Something went wrong. Please try again.");
      setDone({ paid: !!res.alreadyEnrolled });
    });
  }

  if (done) {
    return (
      <div className="card p-8" style={{ ["--card-accent" as string]: "var(--color-lime)" }}>
        <p className="eyebrow">{done.paid ? "Already enrolled" : "Your seat is saved"}</p>
        <h2 className="display mt-5 text-4xl">
          {done.paid ? "You’re already in. See you in class!" : "One last step: pay for your seat."}
        </h2>
        {!done.paid && (
          <>
            <p className="mt-5 text-lg leading-relaxed text-[color:var(--muted)]">
              Pay {COURSE_PRICE} to confirm your place in {COURSE.title}.
            </p>
            {COURSE.paymentLink ? (
              <a href={COURSE.paymentLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">
                Pay now <span aria-hidden="true">→</span>
              </a>
            ) : (
              <p className="mt-6 rounded-2xl border-2 border-ink p-5 text-[color:var(--muted)]">
                {COURSE.whatsapp
                  ? "We’re still setting up online payment. Send us a message on WhatsApp and we’ll send you the details."
                  : "We’re still setting up online payment. We’ll send the payment details to your WhatsApp."}
              </p>
            )}
            {COURSE.whatsapp && (
              <a href={COURSE.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-4">
                Chat with us on WhatsApp
              </a>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-6 p-8" noValidate>
      <div>
        <label htmlFor="name" className="eyebrow">Full name</label>
        <input id="name" name="name" autoComplete="name" required className="field mt-3" placeholder="Your full name" />
      </div>
      <div>
        <label htmlFor="email" className="eyebrow">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field mt-3" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="whatsapp" className="eyebrow">WhatsApp number</label>
        <input id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" required className="field mt-3" placeholder="Include your country code" />
      </div>
      <div>
        <label htmlFor="heardFrom" className="eyebrow">How did you hear about us? (optional)</label>
        <select id="heardFrom" name="heardFrom" className="field dropdown mt-3" defaultValue="">
          <option value="">Choose one</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="friend">A friend</option>
          <option value="event">An event or talk</option>
          <option value="other">Other</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-coral bg-surface p-4 text-coral">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t-2 border-ink pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[color:var(--muted)]">
          {COURSE.title} · {COURSE_PRICE}
        </p>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? "Saving your seat…" : "Save my seat"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
