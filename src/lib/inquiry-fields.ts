import { INQUIRY_GROUPS, RENAMED_TOPICS } from "./site";

// The inquiry form's answers, choices and limits. Shared by the form in the
// browser and the API on the server, so both apply the same rules.

export const REVENUE_RANGES = [
  { value: "none", label: "No revenue yet" },
  { value: "under-1m", label: "Under ₦1m" },
  { value: "1m-5m", label: "₦1m – 5m" },
  { value: "5m-20m", label: "₦5m – 20m" },
  { value: "20m-100m", label: "₦20m – 100m" },
  { value: "over-100m", label: "Over ₦100m" },
  { value: "private", label: "Prefer not to say" },
] as const;

// A goal of "no revenue yet" makes no sense, so it is not offered.
export const GOAL_RANGES = REVENUE_RANGES.filter((r) => r.value !== "none");

const REVENUE_VALUES = new Set<string>(REVENUE_RANGES.map((r) => r.value));
const GOAL_VALUES = new Set<string>(GOAL_RANGES.map((r) => r.value));
const TOPICS = new Set<string>(INQUIRY_GROUPS.flatMap((g) => g.topics));

// A topic's name today, for answers given before it was renamed.
export const currentTopic = (topic: string): string => RENAMED_TOPICS.get(topic) ?? topic;

export function revenueLabel(value: string | null | undefined): string | null {
  return REVENUE_RANGES.find((r) => r.value === value)?.label ?? null;
}

export const LIMITS = {
  name: 120,
  email: 200,
  whatsapp: 40,
  helpText: 2000,
  notes: 2000,
} as const;

export interface Answers {
  name: string;
  email: string;
  whatsapp: string;
  revenueNow: string; // "" when not chosen
  revenueGoal: string;
  helpText: string;
  topics: string[];
  notes: string;
  morningOptIn: boolean;
}

export const EMPTY_ANSWERS: Answers = {
  name: "",
  email: "",
  whatsapp: "",
  revenueNow: "",
  revenueGoal: "",
  helpText: "",
  topics: [],
  notes: "",
  morningOptIn: false,
};

// Each answer is stored in a column of the same name.
export type AnswerField = keyof Answers;
export const ANSWER_FIELDS = Object.keys(EMPTY_ANSWERS) as AnswerField[];

// One inbox can be written many ways: Gmail ignores dots, and most providers
// ignore "+anything". Sending limits, the morning list and unsubscribes compare
// this form, so those spellings count as one person.
export function mailbox(email: string): string {
  const [local, domain] = email.toLowerCase().split("@");
  if (!domain) return email;
  const name = local.split("+")[0] || local;
  return domain === "gmail.com" || domain === "googlemail.com"
    ? `${name.replace(/\./g, "")}@gmail.com`
    : `${name}@${domain}`;
}

// Turns whatever a request sent into answers that are safe to store: text is
// cut to its limit and unknown choices are dropped.
export function cleanAnswers(input: unknown): Answers {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const text = (key: keyof typeof LIMITS) => {
    const value = source[key];
    return typeof value === "string" ? value.slice(0, LIMITS[key]).trim() : "";
  };
  const choice = (value: unknown, allowed: Set<string>) =>
    typeof value === "string" && allowed.has(value) ? value : "";

  return {
    name: text("name"),
    email: text("email").toLowerCase(),
    whatsapp: text("whatsapp"),
    revenueNow: choice(source.revenueNow, REVENUE_VALUES),
    revenueGoal: choice(source.revenueGoal, GOAL_VALUES),
    helpText: text("helpText"),
    topics: Array.isArray(source.topics)
      ? [...new Set(source.topics.filter((t): t is string => typeof t === "string").map(currentTopic))].filter((t) => TOPICS.has(t))
      : [],
    notes: text("notes"),
    morningOptIn: source.morningOptIn === true,
  };
}

const HONORIFIC = /^(mr|mrs|ms|miss|dr|prof|engr|chief|pastor|rev|barr)\.?$/i;

// What to call someone: their first name, keeping a title with its name.
export function callName(fullName: string): string {
  const [first = "", second] = fullName.trim().split(/\s+/);
  return second && HONORIFIC.test(first) ? `${first} ${second}` : first;
}

// One plain address. The characters that make mail software read a list or a
// display name are refused, so "x<other@person.com>" cannot reach someone else.
const PART = String.raw`[^\s@<>()[\]\\,;:"]+`;
const EMAIL_RE = new RegExp(`^${PART}@${PART}\\.${PART}$`);

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}

export interface SubmitErrors {
  name?: string;
  email?: string;
}

// Only name and email are needed to submit.
export function submitErrors(answers: Pick<Answers, "name" | "email">): SubmitErrors {
  const errors: SubmitErrors = {};
  if (answers.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!isEmail(answers.email.trim())) errors.email = "Please enter a valid email address.";
  return errors;
}

export function isBlank(answers: Answers): boolean {
  return (
    !answers.name.trim() &&
    !answers.email.trim() &&
    !answers.whatsapp.trim() &&
    !answers.revenueNow &&
    !answers.revenueGoal &&
    !answers.helpText.trim() &&
    answers.topics.length === 0 &&
    !answers.notes.trim() &&
    !answers.morningOptIn
  );
}
