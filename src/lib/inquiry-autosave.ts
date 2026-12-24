import {
  ANSWER_FIELDS,
  EMPTY_ANSWERS,
  isBlank,
  type AnswerField,
  type Answers,
  type SubmitErrors,
} from "./inquiry-fields";
import { isKey, newKey } from "./inquiry-key";

// The browser side of autosave, with no React so it can be tested directly:
// keeps a local copy, sends one save at a time, retries when offline, and
// sends a last beacon when the tab is hidden or closed.

export type Mode = "draft" | "edit";
export type SaveStatus = "idle" | "saving" | "saved" | "retrying" | "bad-link";

export interface LocalCopy {
  key: string;
  mode: Mode;
  rev: number; // goes up with every send; the server ignores older ones
  answers: Answers;
  changed: AnswerField[]; // answers the server has not confirmed
  submitted: boolean;
}

export interface SaveBody {
  key: string;
  mode: Mode;
  rev: number;
  answers: Answers;
  // The answers an autosave changes. The server leaves the rest as they are.
  fields: AnswerField[];
  extra: string; // the hidden field that only bots fill
}

export type SaveReply = { kind: "ok"; rev: number; stale: boolean } | { kind: "bad-link" } | { kind: "retry" };

export type LoadReply =
  | { kind: "ok"; rev: number; answers: Answers; submitted: boolean }
  | { kind: "not-found" }
  | { kind: "offline" };

export type SubmitReply =
  | { kind: "ok"; rev: number; optIn: boolean; firstMorning: string | null }
  | { kind: "invalid"; errors: SubmitErrors }
  | { kind: "bad-link" }
  | { kind: "failed"; message: string };

export interface Store {
  read(): LocalCopy | null;
  write(copy: LocalCopy): void;
  clear(): void;
}

export const STORE_NAME = "velu-inquiry";

// localStorage can be missing or full (private browsing); autosave to the
// server still works then, so those errors are swallowed.
export function browserStore(storage: () => Storage): Store {
  return {
    read() {
      try {
        const copy = JSON.parse(storage().getItem(STORE_NAME) ?? "null") as LocalCopy | null;
        if (!copy || !isKey(copy.key) || !copy.answers) return null;
        const changed = Array.isArray(copy.changed) ? copy.changed : [];
        return { ...copy, changed, answers: { ...EMPTY_ANSWERS, ...copy.answers } };
      } catch {
        return null;
      }
    },
    write(copy) {
      try {
        storage().setItem(STORE_NAME, JSON.stringify(copy));
      } catch {}
    },
    clear() {
      try {
        storage().removeItem(STORE_NAME);
      } catch {}
    },
  };
}

export function freshCopy(): LocalCopy {
  return { key: newKey(), mode: "draft", rev: 0, answers: EMPTY_ANSWERS, changed: [], submitted: false };
}

export interface Transport {
  save(body: SaveBody): Promise<SaveReply>;
  beacon(body: SaveBody): void;
}

export interface Autosave {
  change(answers: Answers, options: { now: boolean }): void;
  flush(): void; // leaving a field
  hide(): void; // tab hidden or closed
  online(): void;
  startSubmit(): SaveBody; // pauses autosave and returns what to send
  endSubmit(rev: number | null): void; // null when it did not go through
  adopt(other: LocalCopy): void; // the same form changed in another tab
  current(): LocalCopy;
  stop(): void;
}

export function createAutosave(options: {
  copy: LocalCopy;
  store: Store;
  transport: Transport;
  onStatus: (status: SaveStatus) => void;
  extra?: () => string;
  textDelay?: number;
}): Autosave {
  const { store, transport, onStatus, textDelay = 1000 } = options;
  const extra = options.extra ?? (() => "");
  let copy = options.copy;
  let version = 0; // counts changes made in this tab
  // When each answer last changed, to tell what is still unsent after a reply.
  const editedAt: Partial<Record<AnswerField, number>> = {};
  let submitting = 0; // the version the button press is sending
  let sending = false;
  let paused = false;
  let failures = 0;
  let stopped = false;
  let typing: ReturnType<typeof setTimeout> | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const worthSending = () => copy.changed.length > 0 && (copy.rev > 0 || !isBlank(copy.answers));
  const changedSince = (sent: number) => copy.changed.filter((field) => (editedAt[field] ?? 0) > sent);

  // Never writes a lower number than another tab has already used for this key.
  function persist() {
    const stored = store.read();
    if (stored?.key === copy.key && stored.rev > copy.rev) copy = { ...copy, rev: stored.rev };
    store.write(copy);
  }

  function nextRev(): number {
    persist();
    copy = { ...copy, rev: copy.rev + 1 };
    persist();
    return copy.rev;
  }

  const body = (fields = copy.changed): SaveBody => ({
    key: copy.key,
    mode: copy.mode,
    rev: nextRev(),
    answers: copy.answers,
    fields,
    extra: extra(),
  });

  function clearTimers() {
    clearTimeout(typing);
    clearTimeout(retry);
  }

  async function send(): Promise<void> {
    if (sending || paused || stopped || !worthSending()) return;
    clearTimers();
    sending = true;
    onStatus("saving");
    const sent = version;
    const reply = await transport.save(body()).catch((): SaveReply => ({ kind: "retry" }));
    sending = false;
    if (stopped) return;

    if (reply.kind === "bad-link") {
      stopped = true;
      onStatus("bad-link");
      return;
    }
    if (reply.kind === "retry") {
      failures++;
      onStatus("retrying");
      retry = setTimeout(send, Math.min(30_000, 1000 * 2 ** failures));
      return;
    }
    failures = 0;
    // Something newer is stored: number past it and send the changes again.
    if (reply.stale) {
      copy = { ...copy, rev: Math.max(copy.rev, reply.rev) };
      persist();
      return send();
    }
    copy = { ...copy, changed: changedSince(sent) };
    persist();
    if (copy.changed.length > 0) return send(); // changed while we were sending
    onStatus("saved");
  }

  return {
    change(answers, { now }) {
      if (stopped) return;
      const touched = ANSWER_FIELDS.filter(
        (field) => JSON.stringify(answers[field]) !== JSON.stringify(copy.answers[field]),
      );
      version++;
      for (const field of touched) editedAt[field] = version;
      copy = { ...copy, answers, changed: [...new Set([...copy.changed, ...touched])] };
      persist();
      clearTimeout(typing);
      if (now) void send();
      else typing = setTimeout(send, textDelay);
    },
    flush() {
      clearTimeout(typing);
      void send();
    },
    hide() {
      clearTimeout(typing);
      // The reply cannot be seen, so the changes stay marked unsent and go
      // again on the next visit.
      if (!stopped && !paused && worthSending()) transport.beacon(body());
    },
    online() {
      failures = 0;
      void send();
    },
    startSubmit() {
      clearTimers();
      paused = true;
      submitting = version;
      return body(ANSWER_FIELDS); // the button sends the whole form
    },
    endSubmit(rev) {
      paused = false;
      if (rev === null) {
        void send();
        return;
      }
      copy = { ...copy, rev: Math.max(copy.rev, rev), changed: changedSince(submitting), submitted: true };
      persist();
      if (copy.changed.length > 0) void send(); // typed while it was going
      else onStatus("saved");
    },
    adopt(other) {
      if (other.key === copy.key && other.rev > copy.rev && copy.changed.length === 0) copy = other;
    },
    current: () => copy,
    stop() {
      stopped = true;
      clearTimers();
    },
  };
}

export interface Opened {
  copy: LocalCopy;
  notice: "welcome-back" | "bad-link" | "link-offline" | null;
}

const fromServer = (
  key: string,
  mode: Mode,
  reply: Extract<LoadReply, { kind: "ok" }>,
): LocalCopy => ({
  key,
  mode,
  rev: reply.rev,
  answers: reply.answers,
  changed: [],
  submitted: reply.submitted,
});

// Decides what the form shows when the page opens: an emailed edit link
// ("#edit=<key>"), an earlier visit on this browser, or a blank form.
export async function openForm(options: {
  hash: string;
  store: Store;
  load: (key: string) => Promise<LoadReply>;
}): Promise<Opened> {
  const { hash, store, load } = options;
  const local = store.read();

  // Keeps what has not been sent; the rest comes from the server, which may
  // hold newer answers from another device.
  async function catchUp(unsent: LocalCopy): Promise<LocalCopy> {
    const reply = await load(unsent.key);
    if (reply.kind !== "ok") return unsent;
    const mine = Object.fromEntries(unsent.changed.map((field) => [field, unsent.answers[field]]));
    const copy = {
      ...unsent,
      rev: Math.max(unsent.rev, reply.rev),
      answers: { ...reply.answers, ...mine },
      submitted: reply.submitted,
    };
    store.write(copy);
    return copy;
  }

  if (hash.startsWith("#edit=")) {
    const key = hash.slice("#edit=".length);
    if (!isKey(key)) return { copy: freshCopy(), notice: "bad-link" };
    // Unsent changes made through this link on this device are kept.
    if (local?.key === key && local.changed.length > 0) {
      return { copy: await catchUp(local), notice: "welcome-back" };
    }
    const reply = await load(key);
    if (reply.kind === "not-found") return { copy: freshCopy(), notice: "bad-link" };
    if (reply.kind === "offline") return { copy: freshCopy(), notice: "link-offline" };
    const copy = fromServer(key, "edit", reply);
    store.write(copy);
    return { copy, notice: "welcome-back" };
  }

  if (!local || (isBlank(local.answers) && !local.submitted)) return { copy: freshCopy(), notice: null };
  if (local.changed.length > 0) return { copy: await catchUp(local), notice: "welcome-back" };

  const reply = await load(local.key);
  // A replaced edit link: nothing can be saved with it any more.
  if (reply.kind === "not-found" && local.mode === "edit") {
    store.clear();
    return { copy: freshCopy(), notice: "bad-link" };
  }
  const newer = reply.kind === "ok" && reply.rev > local.rev;
  const copy = newer ? fromServer(local.key, local.mode, reply) : local;
  if (newer) store.write(copy);
  return { copy, notice: "welcome-back" };
}

/* ---------- talking to the server ---------- */

// A hung request would hold up every save behind it, so each one times out.
const post = (path: string, body: unknown, fetcher: typeof fetch, timeoutMs: number) =>
  fetcher(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout?.(timeoutMs),
  });

export function httpTransport(fetcher: typeof fetch = (...args) => fetch(...args)): Transport & {
  load(key: string): Promise<LoadReply>;
  submit(body: SaveBody): Promise<SubmitReply>;
} {
  return {
    async save(body) {
      const response = await post("/api/inquiry/save", body, fetcher, 15_000);
      if (response.status === 404) return { kind: "bad-link" };
      if (!response.ok) return { kind: "retry" };
      const data = await response.json();
      return { kind: "ok", rev: data.rev ?? body.rev, stale: data.stale === true };
    },
    beacon(body) {
      const payload = JSON.stringify(body);
      const queued = navigator.sendBeacon?.("/api/inquiry/save", new Blob([payload], { type: "application/json" }));
      if (!queued) {
        fetcher("/api/inquiry/save", { method: "POST", body: payload, keepalive: true }).catch(() => {});
      }
    },
    async load(key) {
      try {
        const response = await post("/api/inquiry/load", { key }, fetcher, 8_000);
        if (response.status === 404) return { kind: "not-found" };
        if (!response.ok) return { kind: "offline" };
        const data = await response.json();
        return { kind: "ok", rev: data.rev, answers: data.answers, submitted: data.status === "submitted" };
      } catch {
        return { kind: "offline" };
      }
    },
    async submit(body) {
      const failed = (message = "We couldn't send it just now. Your answers are saved on this device, so try again.") =>
        ({ kind: "failed", message }) as const;
      try {
        const response = await post("/api/inquiry/submit", body, fetcher, 30_000);
        const data = await response.json();
        if (response.status === 422) return { kind: "invalid", errors: data.errors };
        if (response.status === 404) return { kind: "bad-link" };
        if (!response.ok) return failed(response.status === 429 ? data.error : undefined);
        return {
          kind: "ok",
          rev: data.rev ?? body.rev,
          optIn: data.optIn === true,
          firstMorning: data.firstMorning ?? null,
        };
      } catch {
        return failed();
      }
    },
  };
}
