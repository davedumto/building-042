"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  STORE_NAME,
  browserStore,
  createAutosave,
  freshCopy,
  httpTransport,
  openForm,
  type Autosave,
  type LocalCopy,
  type Opened,
  type SaveStatus,
} from "@/lib/inquiry-autosave";
import {
  EMPTY_ANSWERS,
  GOAL_RANGES,
  LIMITS,
  REVENUE_RANGES,
  submitErrors,
  type Answers,
  type SubmitErrors,
} from "@/lib/inquiry-fields";
import { addDays, formatDay, lagosDate } from "@/lib/lagos";
import { LAUNCH_DATE } from "@/lib/morning-messages";
import { INQUIRY_GROUPS } from "@/lib/site";

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved",
  retrying: "Not saved yet, retrying",
  "bad-link": "Not saved: this edit link has been replaced",
};

interface Sent {
  update: boolean;
  firstMorning: string | null;
}

const transport = httpTransport();
const store = browserStore(() => window.localStorage);

// One selectable card, lime when picked. Used for the revenue ranges (radio)
// and the topics (checkbox).
function ChoiceCard({
  type,
  name,
  label,
  checked,
  onChange,
}: {
  type: "radio" | "checkbox";
  name?: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-ink p-4 transition-colors ${checked ? "bg-lime" : "bg-surface"}`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="mt-1 h-4 w-4 accent-ink" />
      <span className="leading-snug">{label}</span>
    </label>
  );
}

function RevenueQuestion({
  name,
  question,
  options,
  value,
  onPick,
}: {
  name: string;
  question: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onPick: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xl font-semibold">{question}</legend>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((o) => (
          <ChoiceCard
            key={o.value}
            type="radio"
            name={name}
            label={o.label}
            checked={value === o.value}
            onChange={() => onPick(o.value)}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function InquiryForm() {
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [engine, setEngine] = useState<Autosave | null>(null); // null while opening
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState<Opened["notice"]>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errors, setErrors] = useState<SubmitErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [pending, setPending] = useState(false);
  const extra = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLDivElement>(null);

  // Shows a saved (or blank) copy and starts autosaving it.
  const start = useCallback((copy: LocalCopy) => {
    const next = createAutosave({
      copy,
      store,
      transport,
      onStatus: setStatus,
      extra: () => extra.current?.value ?? "",
    });
    setEngine(next);
    setAnswers(copy.answers);
    setSubmitted(copy.submitted);
    setStatus("idle");
    next.flush(); // anything left unsent from last time
  }, []);

  useEffect(() => {
    let cancelled = false;
    void openForm({ hash: window.location.hash, store, load: transport.load }).then((opened) => {
      if (cancelled) return;
      // Take the secret out of the address bar once it has been used.
      if (window.location.hash.startsWith("#edit=") && opened.notice !== "link-offline") {
        window.history.replaceState(null, "", window.location.pathname);
      }
      setNotice(opened.notice);
      // With the link unreachable the form stays off: typing into a blank one
      // would start a second response.
      if (opened.notice !== "link-offline") start(opened.copy);
    });
    return () => {
      cancelled = true;
    };
  }, [start]);

  // The success card replaces a long form, so bring it into view (and have
  // screen readers read it) wherever the person had scrolled to.
  useEffect(() => {
    if (!sent) return;
    thanks.current?.focus({ preventScroll: true });
    thanks.current?.scrollIntoView({ block: "center" });
  }, [sent]);

  // An edit link pasted into a tab already on this page changes only the part
  // after "#", which does not reload by itself.
  useEffect(() => {
    const reopen = () => window.location.hash.startsWith("#edit=") && window.location.reload();
    window.addEventListener("hashchange", reopen);
    return () => window.removeEventListener("hashchange", reopen);
  }, []);

  useEffect(() => {
    if (!engine) return;
    const hide = () => engine.hide();
    // On the way back, send again so "Saved" reflects a real reply.
    const onVisibility = () => (document.visibilityState === "hidden" ? hide() : engine.flush());
    const online = () => engine.online();
    const onStorage = (e: StorageEvent) => {
      const other = e.key === STORE_NAME ? store.read() : null;
      if (!other) return;
      engine.adopt(other);
      setAnswers(engine.current().answers);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", hide);
    window.addEventListener("online", online);
    window.addEventListener("storage", onStorage);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("online", online);
      window.removeEventListener("storage", onStorage);
      hide(); // leaving for another page: send what is unsaved (a no-op once stopped)
      engine.stop();
    };
  }, [engine]);

  // `now` saves a tap at once; typing waits for a pause.
  function update(change: Partial<Answers>, now = false) {
    if (!engine) return;
    const next = { ...engine.current().answers, ...change };
    setAnswers(next);
    setFormError(null);
    if ("name" in change) setErrors((e) => ({ ...e, name: undefined }));
    if ("email" in change) setErrors((e) => ({ ...e, email: undefined }));
    engine.change(next, { now });
  }

  const text = (key: "name" | "email" | "whatsapp" | "helpText" | "notes") => ({
    id: key,
    name: key,
    value: answers[key],
    maxLength: LIMITS[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update({ [key]: e.target.value }),
    onBlur: () => engine?.flush(),
  });

  const toggle = (topic: string) =>
    update(
      {
        topics: answers.topics.includes(topic)
          ? answers.topics.filter((t) => t !== topic)
          : [...answers.topics, topic],
      },
      true,
    );

  function startAgain() {
    engine?.stop(); // first, so the old copy is not written back
    store.clear();
    start(freshCopy());
    setNotice(null);
    setErrors({});
    setFormError(null);
    setSent(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!engine || pending) return;
    const found = submitErrors(answers);
    setErrors(found);
    if (found.name || found.email) {
      document.getElementById(found.name ? "name" : "email")?.focus();
      return;
    }

    setPending(true);
    setFormError(null);
    const reply = await transport.submit(engine.startSubmit());
    setPending(false);
    if (reply.kind === "ok") {
      engine.endSubmit(reply.rev);
      setSent({ update: submitted, firstMorning: reply.firstMorning });
      setSubmitted(true);
      return;
    }
    engine.endSubmit(null);
    if (reply.kind === "invalid") setErrors(reply.errors);
    if (reply.kind === "bad-link") {
      setStatus("bad-link");
      setFormError("This edit link has been replaced. Open the newest one we emailed you.");
    }
    if (reply.kind === "failed") setFormError(reply.message);
  }

  if (sent) {
    const tomorrow = sent.firstMorning === addDays(lagosDate(new Date()), 1);
    return (
      <div
        ref={thanks}
        tabIndex={-1}
        className="card p-8"
        style={{ ["--card-accent" as string]: "var(--color-lime)" }}
      >
        <p className="eyebrow">Thank you</p>
        <h2 className="display mt-5 text-4xl">
          {sent.update ? "Updated, thank you!" : "Got it, thank you!"}
        </h2>
        {!sent.update && (
          <p className="mt-5 text-lg leading-relaxed text-[color:var(--muted)]">
            Check your email. There’s a copy there, with a link if you want to change anything.
          </p>
        )}
        {sent.firstMorning && (
          <p className="mt-3 text-lg leading-relaxed text-[color:var(--muted)]">
            Your first morning email arrives {tomorrow ? "tomorrow" : `on ${formatDay(sent.firstMorning)}`}.
          </p>
        )}
        <button type="button" className="btn btn-secondary mt-8" onClick={() => setSent(null)}>
          Change my answers
        </button>
      </div>
    );
  }

  // Only known once open, so the prebuilt page and the browser agree at first.
  const launched = engine !== null && LAUNCH_DATE !== null && lagosDate(new Date()) > LAUNCH_DATE;

  return (
    <form onSubmit={onSubmit} noValidate>
      <p className="eyebrow">It saves as you go, so take your time.</p>

      {notice && (
        <div role="status" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-ink bg-surface p-4">
          <p className="font-semibold">
            {notice === "welcome-back" && "Welcome back! We kept your answers for you."}
            {notice === "bad-link" && "That link didn’t work, so here’s a fresh form."}
            {notice === "link-offline" && "We couldn't open your answers. Check your connection."}
          </p>
          {notice === "link-offline" && (
            <button type="button" className="underline underline-offset-4" onClick={() => window.location.reload()}>
              Try again
            </button>
          )}
          {notice === "welcome-back" && (
            <button type="button" className="underline underline-offset-4" onClick={startAgain}>
              Not you? Start again
            </button>
          )}
        </div>
      )}

      <fieldset disabled={!engine} className="mt-8 space-y-12">
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="eyebrow">Your name</label>
              <input {...text("name")} required autoComplete="name" className="field mt-3" placeholder="Your full name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
              {errors.name && <p id="name-error" role="alert" className="mt-2 text-coral">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="email" className="eyebrow">Email</label>
              <input {...text("email")} type="email" required autoComplete="email" className="field mt-3" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
              {errors.email && <p id="email-error" role="alert" className="mt-2 text-coral">{errors.email}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="whatsapp" className="eyebrow">WhatsApp number (optional)</label>
            <input {...text("whatsapp")} type="tel" autoComplete="tel" className="field mt-3" placeholder="Include your country code" />
          </div>
        </div>

        <RevenueQuestion
          name="revenueNow"
          question="Roughly how much did your business make in 2026?"
          options={REVENUE_RANGES}
          value={answers.revenueNow}
          onPick={(revenueNow) => update({ revenueNow }, true)}
        />
        <RevenueQuestion
          name="revenueGoal"
          question="And how much would you love to make in 2027?"
          options={GOAL_RANGES}
          value={answers.revenueGoal}
          onPick={(revenueGoal) => update({ revenueGoal }, true)}
        />

        <div>
          <label htmlFor="helpText" className="text-xl font-semibold">What do you think it’ll take to get there?</label>
          <textarea {...text("helpText")} rows={4} className="field mt-4" placeholder="Tell us like you’d tell a friend." />
        </div>

        <fieldset className="space-y-10">
          <legend className="mb-8 text-xl font-semibold">What do you need help with? Tick all that apply.</legend>
          {INQUIRY_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="eyebrow">{group.title}</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {group.topics.map((topic) => (
                  <ChoiceCard
                    key={topic}
                    type="checkbox"
                    label={topic}
                    checked={answers.topics.includes(topic)}
                    onChange={() => toggle(topic)}
                  />
                ))}
              </div>
            </div>
          ))}
        </fieldset>

        <div>
          <label htmlFor="notes" className="eyebrow">Anything else?</label>
          <textarea {...text("notes")} rows={4} className="field mt-3" placeholder="A skill you want to learn, a goal, something that’s been stressing you out…" />
        </div>

        {!launched && (
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={answers.morningOptIn}
              onChange={(e) => update({ morningOptIn: e.target.checked }, true)}
              className="mt-1 h-5 w-5 accent-ink"
            />
            <span>
              <span className="font-semibold">Send me a little something every morning until you launch.</span>
              <span className="block text-[color:var(--muted)]">You can stop it whenever you like.</span>
            </span>
          </label>
        )}

        {/* Hidden from people; bots that fill every field give themselves away. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label>
            Leave this empty
            <input ref={extra} name="velu_extra" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {formError && (
          <p role="alert" className="rounded-2xl border-2 border-coral bg-surface p-4 text-coral">
            {formError}
          </p>
        )}

        <div className="flex flex-col gap-4 border-t-2 border-ink pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[color:var(--muted)]">
            {answers.topics.length} topic{answers.topics.length === 1 ? "" : "s"} selected
          </p>
          <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
            {pending ? "Saving…" : submitted ? "Update my answers" : "Send my answers"} <span aria-hidden="true">→</span>
          </button>
        </div>
      </fieldset>

      <p role="status" className="pointer-events-none sticky bottom-4 z-30 mt-4 flex justify-end">
        {STATUS_TEXT[status] && <span className="chip bg-surface">{STATUS_TEXT[status]}</span>}
      </p>
    </form>
  );
}
