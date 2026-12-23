import { expect, test } from "@playwright/test";
import {
  EMPTY_FORM_MESSAGES,
  GUEST_RULES,
  INVALID_GUEST_CASES,
  randomGuest,
} from "@data/guest.data";
import { STANDARD_FEES } from "@data/pricing.data";
import { priceSummary } from "@utils/price";
import { createRandom } from "@utils/random";

test.describe("price summary", { tag: "@unit" }, () => {
  test("charges each night once and the fees once per booking", () => {
    expect(priceSummary(22_500, 3, STANDARD_FEES)).toEqual({
      nightly: 22_500,
      nights: 3,
      stay: 67_500,
      cleaning: 2_500,
      service: 1_500,
      total: 71_500,
    });
  });

  test("refuses nights or amounts that are not whole", () => {
    expect(() => priceSummary(10_000, 0, STANDARD_FEES)).toThrow(/not a stay/);
    expect(() => priceSummary(99.5, 1, STANDARD_FEES)).toThrow(/nightly 99.5 is not pence/);
    expect(() => priceSummary(100, 1, { cleaning: -1, service: 0 })).toThrow(/cleaning/);
  });
});

test.describe("guest data", { tag: "@unit" }, () => {
  test("random guests always pass the form's own rules", () => {
    const random = createRandom(5);
    for (let i = 0; i < 100; i++) {
      const guest = randomGuest(random);
      for (const field of ["firstname", "lastname", "phone"] as const) {
        expect(guest[field].length, field).toBeGreaterThanOrEqual(GUEST_RULES[field].min);
        expect(guest[field].length, field).toBeLessThanOrEqual(GUEST_RULES[field].max);
      }
      expect(guest.email).toMatch(/^[a-z0-9.-]+@example\.com$/);
    }
  });

  test("each invalid case breaks exactly one field", () => {
    for (const invalid of INVALID_GUEST_CASES) {
      expect(Object.keys(invalid.change), invalid.title).toHaveLength(1);
    }
    expect(EMPTY_FORM_MESSAGES).toHaveLength(7);
  });
});
