"use client";

import { useState, useTransition } from "react";
import { INQUIRY_GROUPS } from "@/lib/site";
import { submitInquiry } from "./actions";

export function InquiryForm() {
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle(topic: string) {
    setSelected((s) => (s.includes(topic) ? s.filter((t) => t !== topic) : [...s, topic]));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await submitInquiry({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        whatsapp: String(form.get("whatsapp") ?? ""),
        topics: selected,
        notes: String(form.get("notes") ?? ""),
      });
      if (!res.ok) return setError(res.error ?? "Something went wrong. Please try again.");
      setDone(true);
    });
  }

  if (done) {
    return (
      <div className="card p-8" style={{ ["--card-accent" as string]: "var(--color-lime)" }}>
        <p className="eyebrow">Thank you</p>
        <h2 className="display mt-5 text-4xl">Your choices are saved.</h2>
        <p className="mt-5 text-lg leading-relaxed text-[color:var(--muted)]">
          We will use these answers to shape what Velu teaches next.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-12" noValidate>
      <fieldset className="space-y-10">
        <legend className="eyebrow mb-8">1 · Pick what you want to learn</legend>
        {INQUIRY_GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="text-xl font-semibold">{group.title}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.topics.map((topic) => {
                const on = selected.includes(topic);
                return (
                  <label
                    key={topic}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-ink p-4 transition-colors ${on ? "bg-lime" : "bg-surface"}`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(topic)}
                      className="mt-1 h-4 w-4 accent-ink"
                    />
                    <span className="leading-snug">{topic}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </fieldset>

      <div className="space-y-6">
        <p className="eyebrow">2 · Tell us about you</p>
        <div>
          <label htmlFor="notes" className="eyebrow">Anything else you want to learn? (optional)</label>
          <textarea id="notes" name="notes" rows={4} className="field mt-3" placeholder="Describe a skill, a goal or a problem you want solved." />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="eyebrow">Full name</label>
            <input id="name" name="name" required autoComplete="name" className="field mt-3" placeholder="Your full name" />
          </div>
          <div>
            <label htmlFor="email" className="eyebrow">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="field mt-3" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <label htmlFor="whatsapp" className="eyebrow">WhatsApp number (optional)</label>
          <input id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" className="field mt-3" placeholder="+234 …" />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-coral bg-surface p-4 text-coral">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t-2 border-ink pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[color:var(--muted)]">{selected.length} topic{selected.length === 1 ? "" : "s"} selected</p>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? "Saving…" : "Send my choices"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
