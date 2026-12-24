import { addDays } from "./lagos";

// THE MORNING EMAILS. Edit the words here; the sending code never changes.
// One message per Lagos date ("YYYY-MM-DD"). A date with no message sends
// nothing. "{name}" in a subject or heading becomes the reader's first name.
// This repository is public: do not put private joining links in this file.

// Set this once the launch date is fixed, e.g. "2027-01-20". It schedules the
// "5 days to go" and launch-day messages below, and morning emails stop after it.
export const LAUNCH_DATE: string | null = null;

export interface MorningMessage {
  subject: string;
  heading: string;
  paragraphs: string[];
  ticket?: boolean; // adds a ticket with the reader's name and the date
}

const NEW_YEAR: MorningMessage = {
  subject: "Happy New Year, {name}",
  heading: "Happy New Year, {name}.",
  paragraphs: [
    "It's the first morning of 2027.",
    "Our aim this year is to help you grow your business revenue 3–5x. It's an aim we'll work towards with you, not a promise.",
    "Before the day gets busy, write down the one thing that would make the biggest difference to your business this month.",
    "Amaka and David",
  ],
};

const FIVE_DAYS_TO_GO: MorningMessage = {
  subject: "5 days to go",
  heading: "5 days to go, {name}.",
  paragraphs: [
    "Velu's masterclass launches in five days.",
    "If what your business needs has changed, open the link in your confirmation email and update your answers. We're building the class from them.",
    "Amaka and David",
  ],
};

const LAUNCH_DAY: MorningMessage = {
  subject: "Your launch-day ticket",
  heading: "Today's the day, {name}.",
  paragraphs: ["Velu's masterclass launches today. Here is your ticket.", "Amaka and David"],
  ticket: true,
};

export const MORNING_MESSAGES: Record<string, MorningMessage> = {
  "2027-01-01": NEW_YEAR,
  // Add more days here, for example:
  // "2027-01-02": { subject: "...", heading: "...", paragraphs: ["..."] },
  ...(LAUNCH_DATE
    ? { [addDays(LAUNCH_DATE, -5)]: FIVE_DAYS_TO_GO, [LAUNCH_DATE]: LAUNCH_DAY }
    : {}),
};

// The first date after `today` that has a message, so the form can say when the
// first one arrives. Null when nothing is scheduled.
export function nextMessageDate(today: string, messages = MORNING_MESSAGES): string | null {
  return Object.keys(messages).sort().find((date) => date > today) ?? null;
}
