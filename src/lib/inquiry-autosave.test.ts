import { afterEach, beforeEach, describe, mock, test } from "node:test";
import assert from "node:assert/strict";
import {
  STORE_NAME,
  browserStore,
  createAutosave,
  freshCopy,
  httpTransport,
  openForm,
  type LoadReply,
  type LocalCopy,
  type SaveBody,
  type SaveReply,
  type SaveStatus,
  type Store,
} from "./inquiry-autosave";
import { ANSWER_FIELDS, EMPTY_ANSWERS, type Answers } from "./inquiry-fields";
import { newKey } from "./inquiry-key";

const settle = () => new Promise<void>((resolve) => setImmediate(resolve));
const typed = (over: Partial<Answers>): Answers => ({ ...EMPTY_ANSWERS, ...over });
const copyOf = (over: Partial<LocalCopy> = {}): LocalCopy => ({ ...freshCopy(), ...over });

function memoryStore(initial: LocalCopy | null = null): Store {
  let value = initial;
  return {
    read: () => value && structuredClone(value),
    write: (copy) => {
      value = structuredClone(copy);
    },
    clear: () => {
      value = null;
    },
  };
}

// A server whose replies the test chooses. "hold" keeps a request in flight.
function fakeServer() {
  const saves: SaveBody[] = [];
  const beacons: SaveBody[] = [];
  const replies: (SaveReply | "offline" | "hold")[] = [];
  let release: (reply: SaveReply) => void = () => {};
  return {
    saves,
    beacons,
    reply: (...next: (SaveReply | "offline" | "hold")[]) => replies.push(...next),
    release: (reply: SaveReply) => release(reply),
    transport: {
      save(body: SaveBody): Promise<SaveReply> {
        saves.push(body);
        const next = replies.shift() ?? { kind: "ok", rev: body.rev, stale: false };
        if (next === "offline") return Promise.reject(new TypeError("Failed to fetch"));
        if (next === "hold") return new Promise((resolve) => (release = resolve));
        return Promise.resolve(next);
      },
      beacon: (body: SaveBody) => void beacons.push(body),
    },
  };
}

function setUp(copy = copyOf()) {
  const server = fakeServer();
  const store = memoryStore();
  const statuses: SaveStatus[] = [];
  const engine = createAutosave({
    copy,
    store,
    transport: server.transport,
    onStatus: (s) => statuses.push(s),
  });
  return { server, store, statuses, engine, last: () => statuses.at(-1) };
}

describe("autosave", () => {
  beforeEach(() => mock.timers.enable({ apis: ["setTimeout"] }));
  afterEach(() => mock.timers.reset());

  test("typing saves about a second after it stops, once", async () => {
    const { server, engine, last } = setUp();
    engine.change(typed({ name: "A" }), { now: false });
    mock.timers.tick(600);
    engine.change(typed({ name: "Ada" }), { now: false });
    mock.timers.tick(999);
    assert.equal(server.saves.length, 0);
    mock.timers.tick(1);
    await settle();
    assert.equal(server.saves.length, 1);
    assert.equal(server.saves[0].answers.name, "Ada");
    assert.equal(last(), "saved");
    assert.deepEqual(engine.current().changed, []);
  });

  test("a tap saves at once, and leaving a field does not wait", async () => {
    const { server, engine } = setUp();
    engine.change(typed({ revenueNow: "none" }), { now: true });
    await settle();
    assert.equal(server.saves.length, 1);

    engine.change(typed({ revenueNow: "none", name: "Ada" }), { now: false });
    engine.flush();
    await settle();
    assert.equal(server.saves.length, 2);
    mock.timers.tick(5000);
    await settle();
    assert.equal(server.saves.length, 2, "the pending timer was cancelled");
  });

  test("an empty form is not sent", async () => {
    const { server, engine } = setUp();
    engine.flush();
    engine.change(typed({}), { now: true });
    await settle();
    assert.equal(server.saves.length, 0);
  });

  test("rapid taps send one request at a time, ending on the latest answers", async () => {
    const { server, engine } = setUp();
    server.reply("hold");
    for (const topics of [["a"], ["a", "b"], ["a", "b", "c"]]) engine.change(typed({ topics }), { now: true });
    await settle();
    assert.equal(server.saves.length, 1);

    server.release({ kind: "ok", rev: server.saves[0].rev, stale: false });
    await settle();
    assert.equal(server.saves.length, 2);
    assert.deepEqual(server.saves[1].answers.topics, ["a", "b", "c"]);
    assert.ok(server.saves[1].rev > server.saves[0].rev);
    assert.equal(server.saves[0].key, server.saves[1].key, "one record, not several");
  });

  test("offline: keeps a copy, says so, and retries with growing gaps", async () => {
    const { server, store, engine, last } = setUp();
    server.reply("offline", "offline", { kind: "retry" });
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    assert.equal(last(), "retrying");
    assert.equal(store.read()?.answers.name, "Ada");
    assert.deepEqual(store.read()?.changed, ["name"]);

    mock.timers.tick(2000);
    await settle();
    assert.equal(server.saves.length, 2);
    mock.timers.tick(3999);
    await settle();
    assert.equal(server.saves.length, 2);
    mock.timers.tick(1);
    await settle();
    assert.equal(server.saves.length, 3);

    mock.timers.tick(8000);
    await settle();
    assert.equal(last(), "saved");
    assert.deepEqual(store.read()?.changed, []);
  });

  test("when the network returns it retries at once", async () => {
    const { server, engine, last } = setUp();
    server.reply("offline");
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    engine.online();
    await settle();
    assert.equal(server.saves.length, 2);
    assert.equal(last(), "saved");
  });

  test("if something newer is stored, it moves past that number and sends again", async () => {
    const { server, engine } = setUp();
    server.reply({ kind: "ok", rev: 40, stale: true });
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    assert.equal(server.saves.length, 2);
    assert.equal(server.saves[1].rev, 41);
    assert.deepEqual(server.saves[1].fields, ["name"], "only what this tab changed");
  });

  test("each save says which answers changed, so the others are left alone", async () => {
    const { server, engine } = setUp();
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    engine.change(typed({ name: "Ada", notes: "hello" }), { now: true });
    await settle();
    assert.deepEqual(server.saves.map((s) => s.fields), [["name"], ["notes"]]);
  });

  test("an answer typed while a save is in flight is sent next, on its own", async () => {
    const { server, engine, last } = setUp();
    server.reply("hold");
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    engine.change(typed({ name: "Ada", notes: "meanwhile" }), { now: true });
    server.release({ kind: "ok", rev: server.saves[0].rev, stale: false });
    await settle();
    assert.deepEqual(server.saves[1].fields, ["notes"]);
    assert.equal(last(), "saved");
  });

  test("another tab's numbers are respected, so this tab is not ignored as old", async () => {
    const copy = copyOf();
    const { server, store, engine } = setUp(copy);
    store.write({ ...copy, rev: 12 });
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    assert.equal(server.saves[0].rev, 13);
  });

  test("a replaced edit link stops saving and says so", async () => {
    const { server, engine, last } = setUp(copyOf({ mode: "edit" }));
    server.reply({ kind: "bad-link" });
    engine.change(typed({ name: "Ada" }), { now: true });
    await settle();
    assert.equal(last(), "bad-link");
    engine.change(typed({ name: "Adaeze" }), { now: true });
    mock.timers.tick(60_000);
    await settle();
    assert.equal(server.saves.length, 1);
  });

  test("closing the tab sends a last beacon and keeps the copy unsent", () => {
    const { server, store, engine } = setUp();
    engine.hide();
    assert.equal(server.beacons.length, 0, "nothing to send");
    engine.change(typed({ notes: "half a sen" }), { now: false });
    engine.hide();
    assert.equal(server.beacons.length, 1);
    assert.equal(server.beacons[0].answers.notes, "half a sen");
    assert.deepEqual(server.beacons[0].fields, ["notes"]);
    assert.deepEqual(store.read()?.changed, ["notes"]);
    mock.timers.tick(5000);
    assert.equal(server.saves.length, 0, "the typing timer does not also fire");
  });

  test("submitting pauses autosave; text typed meanwhile is sent afterwards", async () => {
    const { server, engine } = setUp();
    engine.change(typed({ name: "Ada" }), { now: false });
    const body = engine.startSubmit();
    mock.timers.tick(5000);
    engine.change(typed({ name: "Ada", notes: "one more thing" }), { now: true });
    engine.hide();
    await settle();
    assert.equal(server.saves.length + server.beacons.length, 0);

    engine.endSubmit(body.rev);
    await settle();
    assert.equal(server.saves.length, 1);
    assert.equal(server.saves[0].answers.notes, "one more thing");
    assert.equal(engine.current().submitted, true);
  });

  test("a submit that goes through leaves nothing to resend", async () => {
    const { server, engine, last } = setUp();
    engine.change(typed({ name: "Ada" }), { now: false });
    const body = engine.startSubmit();
    assert.deepEqual(body.fields, ANSWER_FIELDS, "the button sends the whole form");
    engine.endSubmit(body.rev);
    await settle();
    assert.equal(server.saves.length, 0);
    assert.deepEqual(engine.current().changed, []);
    assert.equal(last(), "saved");
  });

  test("a submit that fails goes back to autosaving", async () => {
    const { server, engine } = setUp();
    engine.change(typed({ name: "Ada" }), { now: false });
    engine.startSubmit();
    engine.endSubmit(null);
    await settle();
    assert.equal(server.saves.length, 1);
    assert.equal(engine.current().submitted, false);
  });

  test("a newer copy from another tab is taken only when this one has nothing unsent", () => {
    const copy = copyOf({ rev: 3 });
    const { engine } = setUp(copy);
    const newer = { ...copy, rev: 9, answers: typed({ name: "Other tab" }) };
    engine.adopt({ ...newer, key: newKey() });
    assert.equal(engine.current().answers.name, "");
    engine.adopt(newer);
    assert.equal(engine.current().answers.name, "Other tab");
    engine.change(typed({ name: "Mine" }), { now: false });
    engine.adopt({ ...newer, rev: 20 });
    assert.equal(engine.current().answers.name, "Mine");
  });

  test("once stopped, nothing more is sent or written", async () => {
    const { server, store, engine } = setUp();
    engine.change(typed({ name: "Ada" }), { now: false });
    engine.stop();
    store.clear();
    engine.change(typed({ name: "Adaeze" }), { now: true });
    engine.hide();
    mock.timers.tick(5000);
    await settle();
    assert.equal(server.saves.length + server.beacons.length, 0);
    assert.equal(store.read(), null);
  });
});

describe("browser copy", () => {
  test("survives storage that is blocked or holds junk", () => {
    const blocked = browserStore(() => {
      throw new Error("SecurityError");
    });
    assert.equal(blocked.read(), null);
    blocked.write(freshCopy());
    blocked.clear();

    const data = new Map<string, string>();
    const store = browserStore(
      () =>
        ({
          getItem: (k: string) => data.get(k) ?? null,
          setItem: (k: string, v: string) => void data.set(k, v),
          removeItem: (k: string) => void data.delete(k),
        }) as Storage,
    );
    const copy = copyOf({ answers: typed({ name: "Ada" }) });
    store.write(copy);
    assert.deepEqual(store.read(), copy);
    for (const junk of ["{", "null", '{"key":"short","answers":{}}']) {
      data.set(STORE_NAME, junk);
      assert.equal(store.read(), null);
    }
    store.clear();
    assert.equal(data.size, 0);
  });
});

describe("opening the form", () => {
  const key = newKey();
  const ok = (over: Partial<Extract<LoadReply, { kind: "ok" }>> = {}): LoadReply => ({
    kind: "ok",
    rev: 4,
    answers: typed({ name: "Ada", email: "ada@example.com" }),
    submitted: true,
    ...over,
  });
  const open = async (hash: string, local: LocalCopy | null, reply: LoadReply = { kind: "not-found" }) => {
    const store = memoryStore(local);
    const asked: string[] = [];
    const opened = await openForm({
      hash,
      store,
      load: async (k) => {
        asked.push(k);
        return reply;
      },
    });
    return { ...opened, store, asked };
  };

  test("a first visit is a blank form", async () => {
    const { copy, notice, asked } = await open("", null);
    assert.equal(notice, null);
    assert.equal(copy.answers.name, "");
    assert.equal(asked.length, 0);
  });

  test("an edit link opens the saved answers", async () => {
    const { copy, notice, store } = await open(`#edit=${key}`, null, ok());
    assert.equal(notice, "welcome-back");
    assert.deepEqual([copy.mode, copy.rev, copy.submitted, copy.answers.name], ["edit", 4, true, "Ada"]);
    assert.equal(store.read()?.key, key);
  });

  test("a bad edit link gives a message and a blank form, leaving the local copy alone", async () => {
    const local = copyOf({ answers: typed({ name: "Me" }) });
    for (const hash of ["#edit=", "#edit=123", "#edit=ada@example.com", `#edit=${newKey()}`]) {
      const { copy, notice, store } = await open(hash, local);
      assert.equal(notice, "bad-link", hash);
      assert.equal(copy.answers.name, "");
      assert.equal(store.read()?.answers.name, "Me");
    }
  });

  test("an edit link that cannot be reached is reported, not called bad", async () => {
    const { notice } = await open(`#edit=${key}`, null, { kind: "offline" });
    assert.equal(notice, "link-offline");
  });

  test("unsent changes are kept, over whatever else the server now holds", async () => {
    for (const [hash, mode] of [["", "draft"], [`#edit=${key}`, "edit"]] as const) {
      const local = copyOf({ key, mode, rev: 2, changed: ["name"], answers: typed({ name: "Unsent" }) });
      const { copy, notice, store } = await open(hash, local, ok({ rev: 9 }));
      assert.equal(notice, "welcome-back", mode);
      assert.deepEqual([copy.answers.name, copy.answers.email], ["Unsent", "ada@example.com"]);
      assert.deepEqual([copy.rev, copy.changed], [9, ["name"]]);
      assert.equal(store.read()?.answers.email, "ada@example.com");
    }
  });

  test("unsent changes are restored when the server cannot be reached", async () => {
    const local = copyOf({ changed: ["name"], answers: typed({ name: "Draft" }) });
    for (const reply of [{ kind: "offline" }, { kind: "not-found" }] as const) {
      const { copy, notice } = await open("", local, reply);
      assert.equal(notice, "welcome-back");
      assert.equal(copy.answers.name, "Draft");
    }
  });

  test("a return visit takes the server's copy only when it is newer", async () => {
    const local = copyOf({ rev: 3, answers: typed({ name: "Here" }) });
    assert.equal((await open("", local, ok({ rev: 4 }))).copy.answers.name, "Ada");
    assert.equal((await open("", local, ok({ rev: 3 }))).copy.answers.name, "Here");
    assert.equal((await open("", local, { kind: "offline" })).copy.answers.name, "Here");
  });

  test("a return visit after the link was replaced starts clean", async () => {
    const local = copyOf({ mode: "edit", answers: typed({ name: "Old" }) });
    const { copy, notice, store } = await open("", local);
    assert.equal(notice, "bad-link");
    assert.equal(copy.answers.name, "");
    assert.equal(store.read(), null);
  });

  test("a browser draft the server never got is still restored", async () => {
    const local = copyOf({ answers: typed({ name: "Only here" }) });
    assert.equal((await open("", local)).copy.answers.name, "Only here");
  });
});

describe("talking to the server", () => {
  const body: SaveBody = { key: newKey(), mode: "draft", rev: 3, answers: EMPTY_ANSWERS, fields: [], extra: "" };
  const respond = (status: number, data: unknown = {}) =>
    httpTransport(async (_url, init) => {
      assert.ok(init?.signal, "every request can time out");
      return new Response(typeof data === "string" ? data : JSON.stringify(data), { status });
    });
  const offline = httpTransport(async () => {
    throw new TypeError("Failed to fetch");
  });

  test("save replies", async () => {
    assert.deepEqual(await respond(200, { rev: 3 }).save(body), { kind: "ok", rev: 3, stale: false });
    assert.deepEqual(await respond(200, { rev: 9, stale: true }).save(body), { kind: "ok", rev: 9, stale: true });
    assert.deepEqual(await respond(200, { ok: true }).save(body), { kind: "ok", rev: 3, stale: false });
    assert.deepEqual(await respond(404).save(body), { kind: "bad-link" });
    assert.deepEqual(await respond(429).save(body), { kind: "retry" });
    assert.deepEqual(await respond(500).save(body), { kind: "retry" });
    await assert.rejects(offline.save(body));
  });

  test("load replies", async () => {
    const loaded = await respond(200, { rev: 2, answers: EMPTY_ANSWERS, status: "submitted" }).load(body.key);
    assert.deepEqual(loaded, { kind: "ok", rev: 2, answers: EMPTY_ANSWERS, submitted: true });
    assert.deepEqual(await respond(404).load(body.key), { kind: "not-found" });
    assert.deepEqual(await respond(503).load(body.key), { kind: "offline" });
    assert.deepEqual(await offline.load(body.key), { kind: "offline" });
  });

  test("submit replies", async () => {
    assert.deepEqual(await respond(200, { rev: 3, optIn: true, firstMorning: "2027-01-01" }).submit(body), {
      kind: "ok",
      rev: 3,
      optIn: true,
      firstMorning: "2027-01-01",
    });
    assert.deepEqual(await respond(422, { errors: { email: "no" } }).submit(body), {
      kind: "invalid",
      errors: { email: "no" },
    });
    assert.deepEqual(await respond(404).submit(body), { kind: "bad-link" });
    assert.deepEqual(await respond(429, { error: "Slow down." }).submit(body), {
      kind: "failed",
      message: "Slow down.",
    });
    for (const transport of [respond(500), respond(502, "<html>"), offline]) {
      const reply = await transport.submit(body);
      assert.equal(reply.kind, "failed");
      assert.match((reply as { message: string }).message, /saved on this device/);
    }
  });

  test("the last save uses a beacon, or a keepalive request if the browser refuses it", async () => {
    const requests: RequestInit[] = [];
    const transport = httpTransport(async (_url, init) => {
      requests.push(init!);
      return new Response("{}");
    });
    for (const accepted of [true, false]) {
      Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: () => accepted });
      transport.beacon(body);
    }
    Reflect.deleteProperty(navigator, "sendBeacon");
    assert.equal(requests.length, 1);
    assert.equal(requests[0].keepalive, true);
  });
});
