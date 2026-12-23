import { expect, test } from "@fixtures";
import { randomGuest } from "@data/guest.data";
import { addDays } from "@utils/dates";
import { overlaps, stayFrom } from "@utils/stay";

test.describe("Double booking", { tag: "@booking" }, () => {
  test("dates that overlap an existing booking are refused", async ({
    rooms,
    admin,
    pages,
    steps,
    bookings,
    random,
    today,
    guest,
    settings,
  }) => {
    const plan = await rooms.findBookableStay(random, today, settings.stayWindow);

    await test.step("Another guest books the same room first, through the API", async () => {
      const seeded = await bookings.create({
        roomid: plan.room.roomid,
        ...randomGuest(random),
        depositpaid: false,
        bookingdates: { checkin: plan.stay.checkin, checkout: plan.stay.checkout },
      });
      expect(seeded.status(), "seeded booking").toBe(201);
    });

    // Starts on the seeded booking's last night, so exactly one night overlaps.
    const clash = stayFrom(addDays(plan.stay.checkout, -1), 2);
    await steps.openRoom({ room: plan.room, stay: clash });
    const response = await steps.reserveAs(guest);

    // The server's answer is the contract: the demo page itself errors on a 409.
    expect(response.status(), "booking request").toBe(409);
    await pages.reservation.assertNotConfirmed();

    await test.step("The room still holds only the first guest's booking", async () => {
      const clashing = (await admin.bookingsFor(plan.room.roomid)).filter((booking) =>
        overlaps(clash, { start: booking.bookingdates.checkin, end: booking.bookingdates.checkout })
      );
      expect(clashing.map((booking) => booking.bookingid)).toEqual(bookings.tracked);
    });
  });
});
