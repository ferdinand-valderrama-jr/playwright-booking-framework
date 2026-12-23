import { expect, test, type Locator, type Page, type Response } from "@playwright/test";
import { isUiBooking } from "@api/booking-cleanup";
import type { Guest } from "@data/guest.data";
import { formatPence } from "@utils/money";
import type { PriceSummary } from "@utils/price";
import type { Stay } from "@utils/stay";

/** /reservation/{roomId}: room details, Price Summary and the booking form. */
export class ReservationPage {
  private readonly priceSummary: Locator;
  private readonly startBooking: Locator;
  private readonly confirmation: Locator;
  private readonly errors: Locator;

  constructor(private readonly page: Page) {
    this.priceSummary = cardTitled(page, "Price Summary");
    this.startBooking = page.locator("#doReservation");
    this.confirmation = cardTitled(page, "Booking Confirmed");
    this.errors = page.getByRole("alert");
  }

  async open(roomId: number, stay: Stay): Promise<void> {
    const query = new URLSearchParams({ checkin: stay.checkin, checkout: stay.checkout });
    await this.page.goto(`/reservation/${String(roomId)}?${query.toString()}`);
  }

  async assertLoaded(roomType: string): Promise<void> {
    await expect(this.page.getByRole("heading", { level: 1 })).toHaveText(`${roomType} Room`);
    await expect(this.priceSummary).toHaveCount(1);
  }

  /** Every label and amount, in order, to the penny. */
  async assertPriceSummary(expected: PriceSummary): Promise<void> {
    const nights = `${formatPence(expected.nightly)} x ${String(expected.nights)} night`;
    await expect(this.priceSummary.locator("span")).toHaveText([
      new RegExp(`^${escapeRegExp(nights)}s?$`),
      formatPence(expected.stay),
      "Cleaning fee",
      formatPence(expected.cleaning),
      "Service fee",
      formatPence(expected.service),
      "Total",
      formatPence(expected.total),
    ]);
  }

  async openBookingForm(): Promise<void> {
    await this.startBooking.click();
    await expect(this.field("Firstname")).toBeVisible();
  }

  async fillGuest(guest: Guest): Promise<void> {
    await this.field("Firstname").fill(guest.firstname);
    await this.field("Lastname").fill(guest.lastname);
    await this.field("Email").fill(guest.email);
    await this.field("Phone").fill(guest.phone);
  }

  /** Clicks Reserve Now and returns the booking request's response. */
  async submit(): Promise<Response> {
    return test.step("Submit the booking form", async () => {
      const response = this.page.waitForResponse(
        (r) => isUiBooking(r.url()) && r.request().method() === "POST"
      );
      await this.page.getByRole("button", { name: "Reserve Now", exact: true }).click();
      return response;
    });
  }

  async assertConfirmed(stay: Stay): Promise<void> {
    await expect(this.confirmation).toBeVisible();
    await expect(this.confirmation.locator("strong")).toHaveText(
      `${stay.checkin} - ${stay.checkout}`
    );
    await expect(this.field("Firstname")).toBeHidden();
  }

  async assertNotConfirmed(): Promise<void> {
    await expect(this.confirmation).toHaveCount(0);
  }

  /** The site lists its messages in no fixed order, so they are compared sorted. */
  async assertErrors(messages: readonly string[]): Promise<void> {
    const items = this.errors.getByRole("listitem");
    await expect(items).toHaveCount(messages.length);
    const shown = (await items.allInnerTexts()).map((text) => text.trim());
    expect(shown.sort()).toEqual([...messages].sort());
    await this.assertNotConfirmed();
  }

  private field(name: "Firstname" | "Lastname" | "Email" | "Phone"): Locator {
    return this.page.getByRole("textbox", { name, exact: true });
  }
}

/** Cards nest, so match the card whose own heading (a direct child) has this title. */
function cardTitled(page: Page, title: string): Locator {
  const heading = page.locator(":scope > :is(h1, h2, h3, h4, h5)", {
    hasText: new RegExp(`^\\s*${escapeRegExp(title)}\\s*$`),
  });
  return page.locator(".card-body").filter({ has: heading });
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
