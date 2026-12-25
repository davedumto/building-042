import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InquiryPage from "./page";

const html = renderToStaticMarkup(createElement(InquiryPage));
const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));

test("Amaka's note is a chat from her, with her picture and her job", () => {
  assert.ok(main.includes("Amaka Asadu"));
  assert.ok(main.includes("Marketing strategist"));
  assert.ok(!main.includes("Co-founder"));
  // next/image rewrites the address, so look for the file name in it
  assert.match(main, /<img[^>]*amaka-asadu-dp\.jpg/);
  assert.ok(existsSync(join(process.cwd(), "public/amaka-asadu-dp.jpg")));
});

test("she asks what held them back, and says what the answers are for", () => {
  const said = main.replace(/<[^>]*>/g, "");
  for (const part of ["Hiii, it’s Amaka", "Tick everything that held you back in 2026", "We will build a masterclass around it", "your revenue target"]) {
    assert.ok(said.includes(part), `missing: ${part}`);
  }
});

// It was once three long bubbles, and too long to read.
test("the note stays short", () => {
  const note = main.slice(main.indexOf("<blockquote"), main.indexOf("</blockquote>"));
  const words = note.replace(/<[^>]*>/g, " ").trim().split(/\s+/);
  assert.ok(words.length <= 45, `${words.length} words`);
});

test("the heading stands on its own, and comes before the note and the form", () => {
  assert.ok(!main.includes("AI inquiry"));
  const at = (text: string) => {
    assert.ok(main.includes(text), text);
    return main.indexOf(text);
  };
  assert.ok(at("Let’s talk about your 2027.") < at("Amaka Asadu"));
  assert.ok(at("Amaka Asadu") < at('id="email"'));
});
