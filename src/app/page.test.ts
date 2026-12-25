// The public marketing pages: the home page, /about and the class page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "./page";
import InquiryPage, { metadata as inquiryMetadata } from "./inquiry/page";
import EnrollPage from "./enroll/page";
import { HeroSection } from "@/components/HeroSection";
import { SiteHeader } from "@/components/SiteHeader";
import AboutPage, { metadata as aboutMetadata } from "./about/page";
import { LINKS, SECTIONS, activeHref } from "@/components/navLinks";
import { cardAt } from "@/components/SwipeRow";
import { nextOpen } from "@/components/useOneOpen";
import { AUDIENCES, CLASSES, EDGE, FACES, FAQS, FOUNDERS, INQUIRY_GROUPS, MODULES, OUTCOMES, PILLARS, PROBLEMS, SERVICES, SITE } from "@/lib/site";

const home = () => renderToStaticMarkup(createElement(HomePage));
const about = () => renderToStaticMarkup(createElement(AboutPage));
const classPage = () => renderToStaticMarkup(createElement(EnrollPage));
const PAGES = { "/": home, "/about": about, "/enroll": classPage };
const inRepo = (...parts: string[]) => existsSync(join(process.cwd(), ...parts));
const linksIn = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);

test("every link on these pages leads somewhere", () => {
  const homeHtml = home();
  for (const [route, render] of Object.entries(PAGES)) {
    const html = render();
    const links = linksIn(html);
    assert.ok(links.includes("/about"), `${route} does not link to the about page`);
    for (const href of links) {
      if (!href.startsWith("/") && !href.startsWith("#")) continue; // outside sites
      const [path, hash] = href.split("#");
      if (path) assert.ok(inRepo("src/app", path, "page.tsx"), `${route}: no page at ${path}`);
      if (hash) {
        const target = path === "" ? html : path === "/" ? homeHtml : "";
        assert.ok(target.includes(`id="${hash}"`), `${route}: nothing to land on at ${href}`);
      }
    }
  }
});

// The words as a reader gets them: no tags, entities turned back into characters.
const words = (html: string) =>
  html.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

const titlesAndBodies = (items: readonly { title: string; body: string }[]) => items.flatMap((i) => [i.title, i.body]);

test("the illustrated sections still say every line of the copy", () => {
  const onHome = [
    ...PROBLEMS.map((p) => p.text),
    ...titlesAndBodies([...PILLARS, ...SERVICES, ...CLASSES, ...FAQS]),
    ...CLASSES.flatMap((c) => [c.kicker, c.note, c.action]),
    "Your work isn’t the problem.",
    "It’s the stuff around it that’s letting you down, like getting found, making the sale, keeping the money and the boring admin.",
  ];
  const onClassPage = titlesAndBodies([...OUTCOMES, ...MODULES, ...AUDIENCES, ...EDGE]);
  for (const [text, lines] of [[words(home()), onHome], [words(classPage()), onClassPage]] as const) {
    for (const line of lines) assert.ok(text.includes(line), `missing: ${line}`);
  }
});

test("each illustration is there and hidden from screen readers", () => {
  const pictured = [
    [home(), [...PROBLEMS, ...PILLARS]],
    [classPage(), [...OUTCOMES, ...EDGE]],
  ] as const;
  for (const [html, items] of pictured) {
    for (const { scene } of items) {
      assert.match(html, new RegExp(`data-scene="${scene}" aria-hidden="true"`), `no picture for ${scene}`);
    }
  }
});

test("every question is a button wired to its answer, with only the first open to begin with", () => {
  const html = home();
  const attr = (tag: string, name: string) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
  const buttons = [...html.matchAll(/<button [^>]*id="faq-question-[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(
    buttons.map((b) => attr(b, "aria-expanded")),
    FAQS.map((_, i) => String(i === 0)),
  );
  const panels = [...html.matchAll(/<div [^>]*class="faq-panel"[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(panels.map((p) => attr(p, "id")), buttons.map((b) => attr(b, "aria-controls")));
  assert.deepEqual(
    panels.map((p) => attr(p, "data-open")),
    FAQS.map((_, i) => String(i === 0)),
  );
});

test("the questions have no label above their heading, and other sections keep theirs", () => {
  const html = home();
  assert.match(html, /<h2 [^>]*>Things people usually ask<\/h2>/);
  assert.doesNotMatch(html, /class="eyebrow[^"]*">Questions</);
  assert.match(html, /class="eyebrow">How we help</);
});

test("only the problems swipe, with one dot per card and the first one lit", () => {
  const html = home();
  assert.equal(html.match(/class="swipe-row /g)?.length, 1, "one carousel on the page");
  const row = html.match(
    /<ul class="swipe-row [^"]*" aria-label="The problems">.*?<\/ul><div class="swipe-dots" aria-hidden="true">(.*?)<\/div>/,
  );
  assert.ok(row, "the problems are not a swipe row");
  assert.deepEqual(
    [...row[1].matchAll(/data-on="(true|false)"/g)].map((m) => m[1]),
    PROBLEMS.map((_, i) => String(i === 0)),
  );
});

test("every other set of cards sits two to a row on a phone", () => {
  const sets = [
    [home(), [PILLARS, SERVICES]],
    [classPage(), [OUTCOMES, AUDIENCES, EDGE, MODULES]],
  ] as const;
  for (const [html, groups] of sets) {
    const lists = [...html.matchAll(/<ul class="([^"]*)"[^>]*>(.*?)<\/ul>/g)];
    for (const items of groups) {
      const list = lists.find(([, , inside]) => items.every(({ title }) => inside.includes(`>${title}<`)));
      assert.ok(list, `no list holds "${items[0].title}" and the rest of its set`);
      assert.match(list[1], /(^| )grid-cols-2( |$)/, `"${items[0].title}": not two wide on a phone`);
    }
  }
});

test("a card that holds its text back on a phone has a button that says so and points at it", () => {
  const html = classPage();
  const buttons = [...html.matchAll(/<button [^>]*class="reveal-button [^>]*>(.*?)<\/button>/g)];
  // the first outcome is full width, so its text stays showing and needs no button
  const held = [...OUTCOMES.slice(1), ...MODULES];
  assert.deepEqual(
    buttons.map(([, inside]) => words(inside)),
    held.map(({ title }) => `${title}+`),
  );

  const ids = buttons.map(([tag]) => tag.match(/ aria-controls="([^"]+)"/)![1]);
  assert.equal(new Set(ids).size, ids.length, "two buttons point at the same text");
  buttons.forEach(([tag], i) => {
    assert.match(tag, / aria-expanded="false"/);
    const start = html.indexOf(`<p id="${ids[i]}" class="reveal-body `);
    assert.ok(start > -1, `"${held[i].title}": the button points at nothing`);
    assert.equal(words(html.slice(start, html.indexOf("</p>", start))), held[i].body);
  });
});

test("the dots follow the row as it is swiped", () => {
  assert.equal(cardAt(0, 900, 4), 0);
  assert.equal(cardAt(310, 900, 4), 1);
  assert.equal(cardAt(590, 900, 4), 2);
  // the last card stops short of the left edge but still counts
  assert.equal(cardAt(900, 900, 4), 3);
  assert.equal(cardAt(0, 0, 4), 0, "a row that does not scroll shows the first");
});

test("only one question or card is ever open", () => {
  assert.equal(nextOpen(0, 3), 3, "opening another closes the first");
  assert.equal(nextOpen(3, 3), null, "tapping the open one closes it");
  assert.equal(nextOpen(null, 5), 5);
});

test("the header lights the section being read, or the page you are on", () => {
  assert.equal(activeHref("/", "services"), "/#services");
  assert.equal(activeHref("/", "course"), "/#course");
  assert.equal(activeHref("/", null), null, "nothing is lit at the top of the page");
  assert.equal(activeHref("/about", null), "/about");
  // a section seen on the home page does not stay lit after leaving it
  assert.equal(activeHref("/about", "course"), "/about");
  assert.equal(activeHref("/enroll", "course"), null);
  assert.equal(activeHref(null, null), null);
});

test("every section the header watches is on the home page", () => {
  const html = home();
  for (const id of SECTIONS) assert.ok(html.includes(`id="${id}"`), `no #${id} to watch`);
});

test("the phone menu has a button that opens it, a way to close it, and every header link", () => {
  for (const [route, render] of Object.entries(PAGES)) {
    const html = render();
    assert.match(
      html,
      /<button type="button" class="menu-button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu">/,
      route,
    );
    const menu = html.match(/<dialog id="site-menu"[^>]*>(.*?)<\/dialog>/);
    assert.ok(menu, `${route}: no menu`);
    assert.doesNotMatch(menu[0], /<dialog[^>]* open/, "the menu starts closed");
    assert.match(menu[1], /<button [^>]*aria-label="Close menu"/);
    assert.deepEqual(linksIn(menu[1]), [...LINKS.map((link) => link.href), "/inquiry"], route);
  }
});

test("the founders are on the about page, with photos that exist", () => {
  const html = about();
  for (const founder of FOUNDERS) {
    assert.ok(html.includes(founder.name), `${founder.name} is missing`);
    if (!founder.photo) continue;
    assert.ok(html.includes(`src="${founder.photo}"`), `${founder.name}: photo not shown`);
    assert.ok(inRepo("public", founder.photo), `${founder.photo} is not in public/`);
  }
});

test("every face is in public/, shown on the home and about pages, and kept out of screen readers", () => {
  for (const [route, render] of Object.entries({ "/": home, "/about": about })) {
    const html = render();
    const images = [...html.matchAll(/<img [^>]*>/g)].map((m) => decodeURIComponent(m[0]));
    for (const photo of Object.values(FACES)) {
      assert.ok(inRepo("public", photo), `${photo} is not in public/`);
      const shown = images.filter((img) => img.includes(photo));
      assert.equal(shown.length, 1, `${route}: ${photo} should appear once`);
      assert.match(shown[0], / alt=""/, `${route}: ${photo} is decoration`);
    }
    assert.match(html, /data-scene="(crowd|climb)" aria-hidden="true"/);
  }
});

test("the copy names no place, apart from the events on Amaka's record", () => {
  const inquiry = renderToStaticMarkup(createElement(InquiryPage));
  const everything = [home(), about(), classPage(), inquiry, JSON.stringify(aboutMetadata)].join(" ");
  const withoutEvents = everything.replace(/TEDxEnugu|Enugu Tech Fest/g, "");
  assert.doesNotMatch(withoutEvents, /Enugu|Nigeria|Lagos|\+234/i);
});

test("no unfinished placeholder from the copy draft reaches a page", () => {
  for (const render of Object.values(PAGES)) {
    const visible = render().replace(/<[^>]*>/g, " ");
    assert.doesNotMatch(visible, /\[|\]|\bTODO\b|lorem ipsum/i);
  }
});

test("the home page is about Velu: the class is one offer, not the headline", () => {
  const hero = renderToStaticMarkup(createElement(HeroSection));
  const header = renderToStaticMarkup(createElement(SiteHeader));
  // the first things to tap lead to the form, never straight to a sale
  for (const [where, html] of [["the hero", hero], ["the header", header]] as const) {
    assert.ok(linksIn(html).includes("/inquiry"), `${where} does not lead to the form`);
    assert.ok(!linksIn(html).includes("/enroll"), `${where} pushes the class`);
  }
  const page = home();
  assert.ok(linksIn(page).includes("/enroll"), "the class is still offered");
  assert.ok(page.indexOf('id="services"') < page.indexOf('id="course"'), "what Velu does comes first");
  // the syllabus lives on the class page
  for (const { title } of MODULES) assert.ok(!page.includes(`>${title}<`), `${title} is on the home page`);
});

test("the calls to action lead to the form, and the class page keeps its sign-up", () => {
  assert.ok(linksIn(about()).includes("/inquiry"));
  const signUp = classPage();
  assert.match(signUp, /id="reserve"/);
  assert.match(signUp, /<form [^>]*>.*Save my seat/);
});

test("the contact links appear only once a contact link is set", () => {
  const before = SITE.contactLink;
  try {
    SITE.contactLink = "";
    assert.doesNotMatch(home() + about(), /Talk to us/);
    assert.match(home(), /Tell us what you need/);

    SITE.contactLink = "https://wa.me/15550100";
    const html = home();
    // one in the services section, one in the footer
    assert.equal(html.match(/href="https:\/\/wa\.me\/15550100"/g)?.length, 2);
    assert.match(html, /Talk to us about your project/);
    assert.match(about(), /href="https:\/\/wa\.me\/15550100"/);
  } finally {
    SITE.contactLink = before;
  }
});

test("the first screen and the page description speak for the agency, not for a person", () => {
  const hero = words(renderToStaticMarkup(createElement(HeroSection)));
  for (const text of [hero, SITE.title, SITE.description]) {
    assert.match(text, /marketing and branding agency/i);
    assert.doesNotMatch(text, /\b(David|Amaka)\b/);
  }
});

test("AI is not the headline: the first screen and the page descriptions leave it out", () => {
  assert.doesNotMatch(words(renderToStaticMarkup(createElement(HeroSection))), /\bAI\b/);
  assert.doesNotMatch(JSON.stringify([aboutMetadata, inquiryMetadata]), /\bAI\b/);
});

test("personal branding and money are part of what Velu does, and come first on the form", () => {
  const text = words(home());
  assert.match(text, /personal brand/i);
  assert.deepEqual(PILLARS.map((p) => p.title), ["Getting found", "Making the sale", "Keeping the money", "The boring admin"]);
  assert.deepEqual(INQUIRY_GROUPS.slice(0, 2).map((g) => g.title), ["Personal branding", "Money and finance"]);
});

test("the class is never sold as teaching money management", () => {
  assert.doesNotMatch(words(classPage()), /budget|cash flow|money management/i);
  const answer = FAQS.find((f) => f.title === "Will The AI Advantage teach me to manage money?")!.body;
  assert.match(answer, /^Only the pricing side/);
});

test("enroll is spelt with two Ls wherever it shows", () => {
  const inquiry = renderToStaticMarkup(createElement(InquiryPage));
  for (const html of [home(), about(), classPage(), inquiry]) {
    assert.doesNotMatch(words(html), /\benrol(?!l)/i);
  }
});
