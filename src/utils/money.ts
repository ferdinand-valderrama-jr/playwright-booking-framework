/** Money in integer pence: sums and comparisons stay exact, with no float drift. */
export type Pence = number;

const AMOUNT = /^\s*£\s*(?<whole>\d{1,3}(?:,\d{3})+|\d+)(?:\.(?<fraction>\d{2}))?\s*$/;

/** A displayed amount ("£715", "£1,234.50") in pence. */
export function toPence(text: string): Pence {
  const groups = AMOUNT.exec(text)?.groups;
  const whole = groups?.whole;
  if (whole === undefined) throw new Error(`"${text}" is not a sterling amount`);
  return Number(whole.replaceAll(",", "")) * 100 + Number(groups?.fraction ?? "0");
}

/** A JSON amount in pounds (225 or 99.5) in pence; anything finer than 1p throws. */
export function poundsToPence(pounds: number): Pence {
  const pence = Math.round(pounds * 100);
  if (!Number.isFinite(pounds) || Math.abs(pounds * 100 - pence) > 1e-6) {
    throw new Error(`${String(pounds)} is not an amount in whole pence`);
  }
  return pence;
}

/** Pence as the site shows it: "£715" for whole pounds, "£99.50" otherwise. */
export function formatPence(pence: Pence): string {
  if (!Number.isInteger(pence)) throw new Error(`${String(pence)} is not a whole number of pence`);
  const sign = pence < 0 ? "-" : "";
  const abs = Math.abs(pence);
  const pounds = Math.trunc(abs / 100).toLocaleString("en-GB");
  const rest = abs % 100;
  return `${sign}£${pounds}${rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`}`;
}
