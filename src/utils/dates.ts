/** A calendar date as the site's API sends it: "2027-04-12". */
export type IsoDate = string;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

/** Real calendar dates only: "2027-02-29" fails because 2027 is not a leap year. */
export function isIsoDate(text: string): boolean {
  if (!ISO.test(text)) return false;
  const date = toUtc(text);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

function toUtc(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function requireIso(date: string): void {
  if (!isIsoDate(date)) throw new Error(`"${date}" is not a YYYY-MM-DD date`);
}

/** Today in UTC, read once per test: recomputing it mid-run can cross midnight. */
export function todayUtc(now: Date = new Date()): IsoDate {
  return now.toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  requireIso(date);
  if (!Number.isInteger(days)) throw new Error(`${String(days)} is not a whole number of days`);
  return new Date(toUtc(date).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  requireIso(from);
  requireIso(to);
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS);
}
