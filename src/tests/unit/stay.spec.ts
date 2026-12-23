import { expect, test } from "@playwright/test";
import { daysBetween } from "@utils/dates";
import { createRandom } from "@utils/random";
import { isFree, nightsIn, overlaps, randomStay, stayFrom } from "@utils/stay";

const booked = { start: "2027-04-12", end: "2027-04-15" };

test.describe("stay", { tag: "@unit" }, () => {
  test("builds a stay from a check-in and a night count", () => {
    expect(stayFrom("2027-04-12", 3)).toEqual({
      checkin: "2027-04-12",
      checkout: "2027-04-15",
      nights: 3,
    });
    expect(() => stayFrom("2027-04-12", 0)).toThrow(/not a stay/);
  });

  test("treats check-out day as free: back-to-back stays do not overlap", () => {
    expect(overlaps(stayFrom("2027-04-15", 2), booked)).toBe(false);
    expect(overlaps(stayFrom("2027-04-10", 2), booked)).toBe(false);
  });

  test("detects every kind of overlap", () => {
    expect(overlaps(stayFrom("2027-04-14", 2), booked)).toBe(true);
    expect(overlaps(stayFrom("2027-04-11", 2), booked)).toBe(true);
    expect(overlaps(stayFrom("2027-04-13", 1), booked)).toBe(true);
    expect(overlaps(stayFrom("2027-04-10", 10), booked)).toBe(true);
  });

  test("a stay is free only when it clears every booking", () => {
    const later = { start: "2027-04-20", end: "2027-04-22" };
    expect(isFree(stayFrom("2027-04-15", 5), [booked, later])).toBe(true);
    expect(isFree(stayFrom("2027-04-15", 6), [booked, later])).toBe(false);
    expect(nightsIn(booked)).toBe(3);
  });

  test("random stays always land inside the window", () => {
    const random = createRandom(11);
    const window = { leadDays: 30, windowDays: 60, maxNights: 4 };
    for (let i = 0; i < 200; i++) {
      const stay = randomStay(random, "2027-01-01", window);
      const lead = daysBetween("2027-01-01", stay.checkin);
      expect(lead).toBeGreaterThanOrEqual(30);
      expect(lead).toBeLessThanOrEqual(60);
      expect(daysBetween(stay.checkin, stay.checkout)).toBe(stay.nights);
      expect(stay.nights).toBeLessThanOrEqual(4);
    }
  });

  test("refuses a window that cannot hold a stay", () => {
    const random = createRandom(1);
    expect(() =>
      randomStay(random, "2027-01-01", { leadDays: 30, windowDays: 10, maxNights: 2 })
    ).toThrow(/Invalid stay window/);
  });
});
