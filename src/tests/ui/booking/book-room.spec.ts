import { expect, test } from "@fixtures";
import { STANDARD_FEES } from "@data/pricing.data";
import { poundsToPence } from "@utils/money";
import { priceSummary } from "@utils/price";

test.describe("Book a room", { tag: "@booking" }, () => {
  test(
    "a guest books free dates and is charged the room price plus fees",
    { tag: "@smoke" },
    async ({ rooms, admin, pages, steps, bookings, random, today, guest, settings }) => {
      const plan = await rooms.findBookableStay(random, today, settings.stayWindow);
      const expected = priceSummary(
        poundsToPence(plan.room.roomPrice),
        plan.stay.nights,
        STANDARD_FEES
      );

      await steps.openRoom(plan);
      await pages.reservation.assertPriceSummary(expected);

      const response = await steps.reserveAs(guest);
      expect(response.status(), "booking request").toBe(201);
      await pages.reservation.assertConfirmed(plan.stay);

      await test.step("The admin list holds the booking with the chosen dates", async () => {
        const saved = await admin.bookingsFor(plan.room.roomid);
        const [bookingId] = bookings.tracked;
        expect(saved.find((booking) => booking.bookingid === bookingId)).toMatchObject({
          roomid: plan.room.roomid,
          firstname: guest.firstname,
          lastname: guest.lastname,
          bookingdates: { checkin: plan.stay.checkin, checkout: plan.stay.checkout },
        });
      });
    }
  );
});
