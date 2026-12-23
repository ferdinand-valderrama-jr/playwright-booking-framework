import { expect, test } from "@playwright/test";
import { formatPence, poundsToPence, toPence } from "@utils/money";

test.describe("money", { tag: "@unit" }, () => {
  test("reads displayed sterling amounts as pence", () => {
    expect(toPence("£715")).toBe(71_500);
    expect(toPence(" £1,234.50 ")).toBe(123_450);
    expect(toPence("£0.05")).toBe(5);
  });

  test("refuses text that is not a sterling amount", () => {
    for (const text of ["715", "£", "£1,23", "£1.5", "$10", "£10.999", ""]) {
      expect(() => toPence(text), text).toThrow(/not a sterling amount/);
    }
  });

  test("converts API pounds to pence without float drift", () => {
    expect(poundsToPence(225)).toBe(22_500);
    expect(poundsToPence(0.1 + 0.2)).toBe(30);
    expect(poundsToPence(99.5)).toBe(9_950);
  });

  test("refuses API amounts finer than a penny", () => {
    expect(() => poundsToPence(1.005)).toThrow(/whole pence/);
    expect(() => poundsToPence(Number.NaN)).toThrow(/whole pence/);
  });

  test("formats pence the way the site shows them", () => {
    expect(formatPence(71_500)).toBe("£715");
    expect(formatPence(123_450)).toBe("£1,234.50");
    expect(formatPence(5)).toBe("£0.05");
    expect(formatPence(-2_500)).toBe("-£25");
    expect(() => formatPence(1.5)).toThrow(/whole number of pence/);
  });

  test("round-trips every format it produces", () => {
    for (const pence of [0, 1, 99, 100, 71_500, 12_345_678]) {
      expect(toPence(formatPence(pence))).toBe(pence);
    }
  });
});
