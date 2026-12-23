import { expect, test } from "@fixtures";

test.describe("Room availability API", { tag: "@api" }, () => {
  test("a booked stay is reported and no longer offered", async ({
    rooms,
    bookings,
    random,
    today,
    guest,
    settings,
  }) => {
    const { room, stay } = await rooms.findBookableStay(random, today, settings.stayWindow);

    const created = await bookings.create({
      roomid: room.roomid,
      ...guest,
      depositpaid: false,
      bookingdates: { checkin: stay.checkin, checkout: stay.checkout },
    });
    expect(created.status(), "POST /api/booking").toBe(201);

    const available = await rooms.availableFor(stay);
    expect(available.map((r) => r.roomid)).not.toContain(room.roomid);
    expect(await rooms.bookedRanges(room.roomid)).toContainEqual({
      start: stay.checkin,
      end: stay.checkout,
    });
  });
});
