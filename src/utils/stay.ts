import { addDays, daysBetween, type IsoDate } from "./dates";
import type { Random } from "./random";

export interface Stay {
  checkin: IsoDate;
  checkout: IsoDate;
  nights: number;
}

/** A booked range as the room report lists it; the end is the checkout day, so it is free. */
export interface DateRange {
  start: IsoDate;
  end: IsoDate;
}

export interface StayWindow {
  /** The earliest check-in is this many days after today. */
  leadDays: number;
  /** The latest check-in is this many days after today. */
  windowDays: number;
  maxNights: number;
}

export function stayFrom(checkin: IsoDate, nights: number): Stay {
  if (!Number.isInteger(nights) || nights < 1) throw new Error(`${String(nights)} is not a stay`);
  return { checkin, checkout: addDays(checkin, nights), nights };
}

/** A random stay inside the window, so reruns spread across dates instead of colliding. */
export function randomStay(random: Random, today: IsoDate, window: StayWindow): Stay {
  if (window.windowDays < window.leadDays || window.maxNights < 1) {
    throw new Error(`Invalid stay window ${JSON.stringify(window)}`);
  }
  const checkin = addDays(today, random.int(window.leadDays, window.windowDays));
  return stayFrom(checkin, random.int(1, window.maxNights));
}

/** Half-open ranges: a stay may start on the day another checks out. */
export function overlaps(stay: Stay, range: DateRange): boolean {
  return stay.checkin < range.end && range.start < stay.checkout;
}

export function isFree(stay: Stay, booked: readonly DateRange[]): boolean {
  return booked.every((range) => !overlaps(stay, range));
}

export function nightsIn(range: DateRange): number {
  return daysBetween(range.start, range.end);
}
