import { expect, test } from "@playwright/test";
import { addDays, daysBetween, isIsoDate, todayUtc } from "@utils/dates";

test.describe("dates", { tag: "@unit" }, () => {
  test("accepts only real YYYY-MM-DD dates", () => {
    expect(isIsoDate("2028-02-29")).toBe(true);
    for (const text of ["2027-02-29", "2027-13-01", "2027-4-1", "12/04/2027", ""]) {
      expect(isIsoDate(text), text).toBe(false);
    }
  });

  test("reads today in UTC, whatever the local zone", () => {
    expect(todayUtc(new Date("2027-04-12T23:59:59.999Z"))).toBe("2027-04-12");
    expect(todayUtc(new Date("2027-04-13T00:00:00+10:00"))).toBe("2027-04-12");
  });

  test("adds days across month, year and leap-day boundaries", () => {
    expect(addDays("2027-01-31", 1)).toBe("2027-02-01");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });

  test("counts the nights between two dates", () => {
    expect(daysBetween("2027-04-12", "2027-04-15")).toBe(3);
    expect(daysBetween("2027-03-27", "2027-03-29")).toBe(2);
    expect(daysBetween("2027-04-15", "2027-04-12")).toBe(-3);
  });

  test("refuses bad input instead of guessing", () => {
    expect(() => addDays("2027-02-30", 1)).toThrow(/not a YYYY-MM-DD date/);
    expect(() => addDays("2027-02-01", 1.5)).toThrow(/whole number of days/);
  });
});
