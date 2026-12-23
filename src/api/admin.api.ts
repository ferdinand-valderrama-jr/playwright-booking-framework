import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import type { Booking } from "./types";

export interface AdminCredentials {
  username: string;
  password: string;
}

/** Admin-only endpoints; the login cookie lives in this request context. */
export class AdminApi {
  private constructor(private readonly request: APIRequestContext) {}

  /** Logs the given context in; the caller owns and disposes it. */
  static async login(request: APIRequestContext, credentials: AdminCredentials): Promise<AdminApi> {
    const response = await request.post("/api/auth/login", { data: credentials });
    await expect(response, "Admin login: check ADMIN_USERNAME and ADMIN_PASSWORD").toBeOK();
    return new AdminApi(request);
  }

  async bookingsFor(roomId: number): Promise<Booking[]> {
    const response = await this.request.get("/api/booking", {
      params: { roomid: roomId },
    });
    await expect(response, `GET /api/booking?roomid=${String(roomId)}`).toBeOK();
    return ((await response.json()) as { bookings: Booking[] }).bookings;
  }

  async deleteBooking(bookingId: number): Promise<APIResponse> {
    return this.request.delete(`/api/booking/${String(bookingId)}`);
  }
}
