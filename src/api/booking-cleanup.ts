import {
  expect,
  type APIRequestContext,
  type APIResponse,
  type Page,
  type Response,
  type TestInfo,
} from "@playwright/test";
import type { AdminApi } from "./admin.api";
import type { CreatedBooking, NewBooking } from "./types";

/** The request the site's own booking form sends. */
export function isUiBooking(url: string): boolean {
  return new URL(url).pathname === "/ui-api/booking";
}

/**
 * Records every booking a test makes, through the UI or the API, and deletes them all in
 * teardown, pass or fail, so the suite can be re-run without filling the calendar.
 */
export class BookingCleanup {
  private readonly ids = new Set<number>();
  private readonly pending: Promise<void>[] = [];

  constructor(
    private readonly request: APIRequestContext,
    private readonly admin: () => Promise<AdminApi>
  ) {}

  /** Tracks bookings the page creates, read from the booking response itself. */
  watch(page: Page): void {
    page.on("response", (response) => {
      if (isUiBooking(response.url()) && response.request().method() === "POST") {
        this.pending.push(this.trackResponse(response));
      }
    });
  }

  /** Creates a booking straight through the API (no login needed) and tracks it. */
  async create(booking: NewBooking): Promise<APIResponse> {
    const response = await this.request.post("/api/booking", { data: booking });
    await this.trackResponse(response);
    return response;
  }

  get tracked(): readonly number[] {
    return [...this.ids];
  }

  async deleteAll(testInfo: TestInfo): Promise<void> {
    await Promise.allSettled(this.pending);
    if (this.ids.size === 0) return;
    const admin = await this.admin();
    const failed: string[] = [];
    for (const id of [...this.ids].reverse()) {
      const status = (await admin.deleteBooking(id)).status();
      // 404: the demo site resets its data on a schedule, so the booking is already gone.
      const outcome = status === 202 || status === 200 || status === 404 ? "deleted" : "failed";
      testInfo.annotations.push({
        type: outcome === "deleted" ? "booking-deleted" : "booking-cleanup-failed",
        description: `${String(id)} (HTTP ${String(status)})`,
      });
      if (outcome === "failed") failed.push(`${String(id)} (HTTP ${String(status)})`);
    }
    expect(failed, "Bookings this test left behind").toEqual([]);
  }

  private async trackResponse(response: APIResponse | Response): Promise<void> {
    if (response.status() !== 201) return;
    const body = (await response.json()) as CreatedBooking;
    this.ids.add(body.bookingid);
  }
}
