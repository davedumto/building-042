import { test } from "node:test";
import assert from "node:assert/strict";
import { confirmationEmail, teamEmail } from "./inquiry-mail";
import { answers } from "./test-support";

const ctx = { siteUrl: "https://velu.test", year: "2027" };
const given = answers({
  name: "Ada <b>Okeke</b>",
  notes: 'Line one\nLine two & "three"',
  topics: ["AI video creation", "Monetising your skills"],
  revenueNow: "under-1m",
});
const editUrl = "https://velu.test/inquiry#edit=abc";

test("the confirmation has the answers and the edit link, in HTML and plain text", () => {
  const mail = confirmationEmail(ctx, { answers: given, editUrl, unsubscribeUrl: null });
  assert.equal(mail.subject, "Your answers to Velu");
  for (const body of [mail.html, mail.text]) {
    assert.ok(body.includes(editUrl));
    assert.ok(body.includes("AI video creation, Monetising your skills"));
    assert.ok(body.includes("Under ₦1m"));
    assert.ok(body.includes("© 2027 Velu"));
    assert.ok(!body.includes("Unsubscribe"));
  }
  assert.ok(mail.html.includes("https://velu.test/velu-logo-email.png"));
});

test("emails use the site's paper, ink, lime and blue", () => {
  const { html } = confirmationEmail(ctx, {
    answers: given,
    editUrl,
    unsubscribeUrl: "https://velu.test/unsubscribe?t=x",
  });
  for (const colour of ["#F2F1E8", "#0D0D0F", "#C6F135", "#2563EB"]) assert.ok(html.includes(colour), colour);
});

test("what people type cannot become markup", () => {
  const mail = confirmationEmail(ctx, { answers: given, editUrl, unsubscribeUrl: null });
  assert.ok(!mail.html.includes("<b>Okeke"));
  assert.ok(mail.html.includes("Line one<br>Line two &amp; &quot;three&quot;"));
  assert.ok(mail.text.includes('Line two & "three"'), "plain text is left as typed");
});

test("the team copy shows the answers and the inbox, never a private link", () => {
  const fresh = teamEmail(ctx, { answers: given, isUpdate: false });
  const update = teamEmail(ctx, { answers: given, isUpdate: true });
  assert.match(fresh.subject, /^New inquiry: /);
  assert.match(update.subject, /^Updated inquiry: /);
  assert.ok(fresh.text.includes("https://velu.test/admin/inquiries"));
  assert.ok(!fresh.html.includes("#edit="));
});
