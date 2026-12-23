import type { Page } from "@playwright/test";
import { ReservationPage } from "./reservation.page";

/** One entry point to every page object, each built on first use. */
export class PageManager {
  private reservationPage?: ReservationPage;

  constructor(private readonly page: Page) {}

  get reservation(): ReservationPage {
    this.reservationPage ??= new ReservationPage(this.page);
    return this.reservationPage;
  }
}
