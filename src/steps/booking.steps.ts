import { test, type Response } from "@playwright/test";
import type { BookableStay } from "@api/rooms.api";
import type { Guest } from "@data/guest.data";
import type { PageManager } from "@pages/page-manager";

/** User journeys built from page actions; checks on the outcome stay in the specs. */
export class BookingSteps {
  constructor(private readonly pages: PageManager) {}

  async openRoom({ room, stay }: BookableStay): Promise<void> {
    await test.step(`Open room ${String(room.roomid)} for ${stay.checkin} to ${stay.checkout}`, async () => {
      await this.pages.reservation.open(room.roomid, stay);
      await this.pages.reservation.assertLoaded(room.type);
    });
  }

  /** Opens the form, fills in the guest and submits; returns the booking response. */
  async reserveAs(guest: Guest): Promise<Response> {
    return test.step(`Reserve as ${guest.firstname} ${guest.lastname}`, async () => {
      await this.pages.reservation.openBookingForm();
      await this.pages.reservation.fillGuest(guest);
      return this.pages.reservation.submit();
    });
  }
}
