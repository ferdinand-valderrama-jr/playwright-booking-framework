import type { IsoDate } from "@utils/dates";

/** A room as GET /api/room returns it; roomPrice is pounds per night. */
export interface Room {
  roomid: number;
  roomName: string;
  type: string;
  roomPrice: number;
  accessible: boolean;
  features: string[];
  description: string;
}

export interface BookingDates {
  checkin: IsoDate;
  checkout: IsoDate;
}

export interface NewBooking {
  roomid: number;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  depositpaid: boolean;
  bookingdates: BookingDates;
}

/** A booking as the admin list returns it (contact details are not listed). */
export interface Booking {
  bookingid: number;
  roomid: number;
  firstname: string;
  lastname: string;
  depositpaid: boolean;
  bookingdates: BookingDates;
}

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}
