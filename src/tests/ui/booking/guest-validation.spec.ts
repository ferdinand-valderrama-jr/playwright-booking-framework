import { expect, test } from "@fixtures";
import { EMPTY_FORM_MESSAGES, INVALID_GUEST_CASES } from "@data/guest.data";

test.describe("Guest details validation", { tag: "@validation" }, () => {
  test("an empty form lists every missing field", async ({
    rooms,
    pages,
    steps,
    bookings,
    random,
    today,
    settings,
  }) => {
    const plan = await rooms.findBookableStay(random, today, settings.stayWindow);
    await steps.openRoom(plan);

    const response = await steps.reserveAs({ firstname: "", lastname: "", email: "", phone: "" });

    expect(response.status(), "booking request").toBe(400);
    await pages.reservation.assertErrors(EMPTY_FORM_MESSAGES);
    expect(bookings.tracked).toEqual([]);
  });

  for (const invalid of INVALID_GUEST_CASES) {
    test(`${invalid.title} is refused`, async ({
      rooms,
      pages,
      steps,
      bookings,
      random,
      today,
      guest,
      settings,
    }) => {
      const plan = await rooms.findBookableStay(random, today, settings.stayWindow);
      await steps.openRoom(plan);

      const response = await steps.reserveAs({ ...guest, ...invalid.change });

      expect(response.status(), "booking request").toBe(400);
      await pages.reservation.assertErrors([invalid.message]);
      expect(bookings.tracked).toEqual([]);
    });
  }
});
