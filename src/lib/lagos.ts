// Calendar dates as read in Lagos. Nigeria is UTC+1 all year, with no
// daylight saving, so a Lagos day always starts at 23:00 UTC the day before.

const dateKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function lagosDate(moment: Date): string {
  return dateKey.format(moment); // "YYYY-MM-DD"
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export function startOfLagosDay(date: string): Date {
  return new Date(`${date}T00:00:00+01:00`);
}

export function formatDay(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`),
  );
}
