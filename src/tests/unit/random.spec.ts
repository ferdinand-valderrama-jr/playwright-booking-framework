import { expect, test } from "@playwright/test";
import { createRandom } from "@utils/random";

function draws(seed: number, count: number): number[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => random.next());
}

test.describe("seeded random", { tag: "@unit" }, () => {
  test("the same seed replays the same sequence", () => {
    expect(draws(42, 20)).toEqual(draws(42, 20));
    expect(draws(42, 20)).not.toEqual(draws(43, 20));
  });

  test("int stays inside its inclusive range and reaches both ends", () => {
    const random = createRandom(7);
    const seen = new Set(Array.from({ length: 500 }, () => random.int(1, 4)));
    expect([...seen].sort()).toEqual([1, 2, 3, 4]);
  });

  test("shuffle keeps every item and leaves the input alone", () => {
    const items = [1, 2, 3, 4, 5, 6];
    const shuffled = createRandom(3).shuffle(items);
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test("refuses empty lists, bad ranges and bad seeds", () => {
    const random = createRandom(1);
    expect(() => random.pick([])).toThrow(/empty list/);
    expect(() => random.int(5, 1)).toThrow(/integer range/);
    expect(() => createRandom(1.5)).toThrow(/integer seed/);
  });
});
