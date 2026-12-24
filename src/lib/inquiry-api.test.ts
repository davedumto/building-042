import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  handleLoad,
  handleMorning,
  handleSave,
  handleSubmit,
  handleUnsubscribe,
  type ApiDeps,
} from "./inquiry-api";
import { createAutosave, freshCopy, httpTransport, openForm, type SaveStatus, type Store } from "./inquiry-autosave";
import { LIMITS } from "./inquiry-fields";
import { newKey } from "./inquiry-key";
import { answers, delivery, editKeyIn, fakeMailer, testDb } from "./test-support";

const NOW = new Date("2026-12-24T12:00:00Z");

let t: Awaited<ReturnType<typeof testDb>>;
let mail: ReturnType<typeof fakeMailer>;
let tasks: (() => Promise<void>)[];
const originals = { error: console.error, log: console.log };

before(async () => {
  t = await testDb();
  console.error = () => {};
});
after(async () => {
  console.error = originals.error;
  await t.close();
});
beforeEach(async () => {
  for (const table of [t.db.inquiry, t.db.mailLog, t.db.unsubscribe, t.db.rateLimit] as const) {
    await (table as typeof t.db.inquiry).deleteMany();
  }
  mail = fakeMailer();
  tasks = [];
});

const deps = (over: Partial<ApiDeps> = {}): ApiDeps => ({
  db: t.db,
  now: () => NOW,
  ipSalt: "salt",
  delivery: () => delivery(t.db, mail.send, { now: NOW }),
  defer: (task) => void tasks.push(task),
  messages: { "2027-01-01": { subject: "New Year", heading: "Hi", paragraphs: [] } },
  launchDate: null,
  cronSecret: "cron-secret",
  ...over,
});
const runDeferred = async () => {
  while (tasks.length) await tasks.shift()!();
};

const request = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://velu.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const form = (over: object = {}) => ({ key: newKey(), mode: "draft", rev: 1, answers: answers(), extra: "", ...over });
const save = (body: unknown, headers?: Record<string, string>, d = deps()) =>
  handleSave(request("/api/inquiry/save", body, headers), d);
const submit = (body: unknown, headers?: Record<string, string>, d = deps()) =>
  handleSubmit(request("/api/inquiry/submit", body, headers), d);
const count = () => t.db.inquiry.count();

describe("save and load", () => {
  test("a save stores a draft that load returns", async () => {
    const body = form({ answers: answers({ topics: ["AI video creation"] }) });
    const response = await save(body);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, rev: 1, stale: false, status: "draft" });

    const loaded = await handleLoad(request("/api/inquiry/load", { key: body.key }), deps());
    assert.equal(loaded.headers.get("cache-control"), "no-store");
    assert.deepEqual(await loaded.json(), { answers: body.answers, rev: 1, status: "draft" });
  });

  test("an unknown or missing key loads nothing", async () => {
    for (const body of [{ key: newKey() }, {}, { key: 5 }]) {
      assert.equal((await handleLoad(request("/api/inquiry/load", body), deps())).status, 404);
    }
    assert.equal((await handleLoad(request("/api/inquiry/load", "{"), deps())).status, 400);
  });

  test("malformed requests are refused", async () => {
    const bad = [
      "not json",
      "null",
      form({ key: "1" }),
      form({ mode: "admin" }),
      form({ rev: 0 }),
      form({ rev: 1.5 }),
      form({ rev: "2" }),
      form({ rev: 3e9 }),
      JSON.stringify(form({ answers: { notes: "x".repeat(50_000) } })),
    ];
    for (const body of bad) assert.equal((await save(body)).status, 400);
    assert.equal(await count(), 0);
  });

  test("field lengths are limited and unknown choices dropped", async () => {
    await save(
      form({
        answers: {
          name: "n".repeat(500),
          notes: "x".repeat(5000),
          topics: ["AI video creation", "made up", "AI video creation"],
          revenueNow: "a lot",
          revenueGoal: "none",
          morningOptIn: "yes",
        },
      }),
    );
    const row = await t.db.inquiry.findFirstOrThrow();
    assert.equal(row.name.length, LIMITS.name);
    assert.equal(row.notes?.length, LIMITS.notes);
    assert.equal(row.topics, '["AI video creation"]');
    assert.deepEqual([row.revenueNow, row.revenueGoal, row.morningOptIn], [null, null, false]);
  });

  test("the hidden field catches bots, who are told it worked", async () => {
    for (const handler of [save, submit]) {
      const response = await handler(form({ extra: "http://spam.example" }));
      assert.equal(response.status, 200);
    }
    assert.equal(await count(), 0);
    assert.equal(tasks.length, 0);
  });

  test("requests from other sites are refused, including an opaque origin", async () => {
    for (const origin of ["https://evil.example", "null"]) {
      assert.equal((await save(form(), { origin })).status, 400);
    }
    assert.equal((await save(form(), { origin: "http://velu.test" })).status, 200);
    assert.equal(
      (await save(form(), { origin: "https://velu.example", "x-forwarded-host": "velu.example" })).status,
      200,
    );
  });

  test("one form cannot save more than 120 times a minute", async () => {
    const key = newKey();
    let last = 0;
    for (let rev = 1; rev <= 121; rev++) last = (await save(form({ key, rev }))).status;
    assert.equal(last, 429);
    const nextMinute = deps({ now: () => new Date(NOW.getTime() + 60_000) });
    assert.equal((await save(form({ key, rev: 200 }), {}, nextMinute)).status, 200);
  });

  test("one network address cannot create records without end", async () => {
    const from = { "x-real-ip": "10.0.0.1" };
    const key = newKey();
    await save(form({ key }), from);
    for (let i = 0; i < 199; i++) assert.equal((await save(form(), from)).status, 200);
    assert.equal((await save(form(), from)).status, 429);
    assert.equal((await save(form({ key, rev: 2 }), from)).status, 200, "existing records still save");
    assert.equal((await save(form(), { "x-real-ip": "10.0.0.2" })).status, 200);
  });
});

describe("submit", () => {
  test("a missing name or email is explained", async () => {
    const response = await submit(form({ answers: answers({ name: "", email: "x" }) }));
    assert.equal(response.status, 422);
    assert.deepEqual(Object.keys((await response.json()).errors), ["name", "email"]);
  });

  test("replies before any email is sent", async () => {
    const response = await submit(form());
    assert.equal(response.status, 200);
    assert.equal(mail.sent.length, 0);
    await runDeferred();
    assert.equal(mail.sent.length, 2);
  });

  test("a broken mail server loses nothing and blocks nothing", async () => {
    mail.failNext(10);
    const response = await submit(form());
    await runDeferred();
    assert.equal(response.status, 200);
    assert.equal((await t.db.inquiry.findFirstOrThrow()).status, "submitted");
  });

  test("even a crash while preparing the email is contained", async () => {
    const broken = deps({
      delivery: () => {
        throw new Error("no settings");
      },
    });
    assert.equal((await submit(form(), {}, broken)).status, 200);
    await runDeferred();
  });

  test("says when the first morning email comes, only if one will", async () => {
    const firstMorning = async (email: string, optIn: boolean, over: Partial<ApiDeps> = {}) => {
      const response = await submit(form({ answers: answers({ email, morningOptIn: optIn }) }), {}, deps(over));
      return (await response.json()).firstMorning;
    };
    assert.equal(await firstMorning("a@example.com", true), "2027-01-01");
    assert.equal(await firstMorning("b@example.com", false), null);
    assert.equal(await firstMorning("c@example.com", true, { messages: {} }), null);
    assert.equal(await firstMorning("d@example.com", true, { launchDate: "2026-12-30" }), null);
    await t.db.unsubscribe.create({ data: { email: "e@example.com", createdAt: NOW } });
    assert.equal(await firstMorning("e@example.com", true), null);
    assert.equal(await firstMorning("e+again@example.com", true), null);
  });

  test("a bad edit link is a 404", async () => {
    assert.equal((await submit(form({ mode: "edit" }))).status, 404);
    assert.equal((await save(form({ mode: "edit" }))).status, 404);
  });

  test("one network address cannot submit without end", async () => {
    const from = { "x-real-ip": "10.0.0.3" };
    let last = 0;
    for (let i = 0; i < 101; i++) last = (await submit(form(), from)).status;
    assert.equal(last, 429);
  });
});

describe("unsubscribe and the morning run", () => {
  async function optedIn() {
    await submit(form({ answers: answers({ morningOptIn: true }) }));
    return (await t.db.inquiry.findFirstOrThrow()).unsubToken!;
  }
  const unsubscribeWith = (token: string, body: string) =>
    handleUnsubscribe(
      request(`/api/unsubscribe?t=${token}`, body, { "Content-Type": "application/x-www-form-urlencoded" }),
      deps(),
    );

  test("a mail app's one-click request unsubscribes", async () => {
    const token = await optedIn();
    assert.equal((await unsubscribeWith(token, "List-Unsubscribe=One-Click")).status, 200);
    assert.equal(await t.db.unsubscribe.count(), 1);
    assert.equal((await unsubscribeWith(newKey(), "List-Unsubscribe=One-Click")).status, 404);
  });

  test("the button on the page redirects back with the outcome", async () => {
    const token = await optedIn();
    const done = await unsubscribeWith(token, "");
    assert.equal(done.status, 303);
    assert.equal(done.headers.get("location"), "/unsubscribe?done=1");
    assert.equal((await unsubscribeWith("junk", "")).headers.get("location"), "/unsubscribe?bad=1");
  });

  test("the morning run needs the secret", async () => {
    const run = (authorization?: string, over: Partial<ApiDeps> = {}) =>
      handleMorning(
        new Request("http://velu.test/api/cron/morning", {
          headers: authorization ? { authorization } : {},
        }),
        deps(over),
      );
    assert.equal((await run()).status, 401);
    assert.equal((await run("Bearer wrong")).status, 401);
    assert.equal((await run("Bearer ", { cronSecret: undefined })).status, 401);
    assert.equal((await run("Bearer undefined", { cronSecret: undefined })).status, 401);

    console.log = () => {};
    const response = await run("Bearer cron-secret");
    console.log = originals.log;
    assert.equal(response.status, 200);
    assert.equal((await response.json()).note, "no message for today");
  });
});

// The real browser transport, wired straight to the real handlers.
const wire = (d: ApiDeps, online: () => boolean = () => true) =>
  httpTransport(async (path, init) => {
    if (!online()) throw new TypeError("Failed to fetch");
    const handler = { save: handleSave, submit: handleSubmit, load: handleLoad }[
      String(path).split("/").pop() as "save"
    ];
    return handler(new Request(`http://velu.test${path}`, init), d);
  });
function memory(): Store {
  let value: string | null = null;
  return {
    read: () => value && JSON.parse(value),
    write: (copy) => void (value = JSON.stringify(copy)),
    clear: () => void (value = null),
  };
}
const settled = async (done: () => boolean) => {
  for (let i = 0; !done() && i < 500; i++) await new Promise((r) => setTimeout(r, 5));
  assert.ok(done(), "gave up waiting");
};

test("an old tab coming back online does not undo newer answers", async () => {
  let online = true;
  const d = deps();
  const phone = wire(d, () => online);
  const laptop = wire(d);
  const tab = (copy: ReturnType<typeof freshCopy>, transport: ReturnType<typeof wire>) => {
    const state = { status: "idle" as SaveStatus };
    const engine = createAutosave({ copy, store: memory(), transport, onStatus: (s) => (state.status = s) });
    return { engine, state };
  };

  const key = newKey();
  const first = tab({ ...freshCopy(), key }, phone);
  first.engine.change(answers({ notes: "first thought" }), { now: true });
  await settled(() => first.state.status === "saved");

  // The phone loses its connection, and keeps trying while the laptop edits.
  online = false;
  first.engine.change(answers({ notes: "first thought", whatsapp: "080" }), { now: true });
  await settled(() => first.state.status === "retrying");
  const second = tab({ ...first.engine.current(), answers: answers({ notes: "first thought" }), changed: [] }, laptop);
  second.engine.change(answers({ notes: "rewritten on the laptop", revenueNow: "1m-5m" }), { now: true });
  await settled(() => second.state.status === "saved");

  online = true;
  first.engine.online();
  await settled(() => first.state.status === "saved");
  first.engine.stop();
  second.engine.stop();

  const row = await t.db.inquiry.findFirstOrThrow();
  assert.deepEqual([row.whatsapp, row.notes, row.revenueNow], ["080", "rewritten on the laptop", "1m-5m"]);
});

test("the browser and the server together: offline, return visit, submit, edit link", async () => {
  let online = true;
  const d = deps();
  const transport = wire(d, () => online);
  let status: SaveStatus = "idle";
  const start = (copy: ReturnType<typeof freshCopy>, store: Store) =>
    createAutosave({ copy, store, transport, onStatus: (s) => (status = s), textDelay: 1 });
  const until = async (wanted: SaveStatus) => {
    for (let i = 0; status !== wanted && i < 500; i++) await new Promise((r) => setTimeout(r, 5));
    assert.equal(status, wanted);
  };

  const phone = memory();
  const first = start(freshCopy(), phone);
  online = false;
  first.change(answers({ email: "", notes: "typed on the bus" }), { now: true });
  await until("retrying");
  assert.equal(await count(), 0);
  online = true;
  first.online();
  await until("saved");
  assert.equal(await count(), 1);
  first.stop();

  const back = await openForm({ hash: "", store: phone, load: transport.load });
  assert.equal(back.notice, "welcome-back");
  assert.equal(back.copy.answers.notes, "typed on the bus");

  status = "idle";
  const second = start(back.copy, phone);
  second.change(answers({ notes: "typed on the bus" }), { now: true });
  await until("saved");
  const reply = await transport.submit(second.startSubmit());
  assert.equal(reply.kind, "ok");
  second.endSubmit(reply.kind === "ok" ? reply.rev : null);
  await runDeferred();
  assert.equal(await count(), 1);

  const key = editKeyIn(mail.sent.find((m) => m.to === "ada@example.com")!);
  const laptop = memory();
  const opened = await openForm({ hash: `#edit=${key}`, store: laptop, load: transport.load });
  assert.equal(opened.copy.answers.notes, "typed on the bus");
  status = "idle";
  const third = start(opened.copy, laptop);
  third.change({ ...opened.copy.answers, notes: "changed on the laptop" }, { now: true });
  await until("saved");
  third.stop();
  second.stop();

  // Back on the phone, the newer answers from the laptop are what show.
  const again = await openForm({ hash: "", store: phone, load: transport.load });
  assert.equal(again.copy.answers.notes, "changed on the laptop");
  assert.equal(await count(), 1);
});
