import { expect, test, type APIRequestContext } from "@playwright/test";
import type { IsoDate } from "@utils/dates";
import type { Random } from "@utils/random";
import { isFree, randomStay, type DateRange, type Stay, type StayWindow } from "@utils/stay";
import type { Room } from "./types";

/** A room and dates the API says are free, picked before the browser opens. */
export interface BookableStay {
  room: Room;
  stay: Stay;
}

const MAX_TRIES = 8;

/** Public room endpoints; no login needed. */
export class RoomsApi {
  constructor(private readonly request: APIRequestContext) {}

  async all(): Promise<Room[]> {
    const response = await this.request.get("/api/room");
    await expect(response, "GET /api/room").toBeOK();
    return ((await response.json()) as { rooms: Room[] }).rooms;
  }

  /** Rooms with no booking that overlaps the stay. */
  async availableFor(stay: Stay): Promise<Room[]> {
    const response = await this.request.get("/api/room", {
      params: { checkin: stay.checkin, checkout: stay.checkout },
    });
    await expect(response, "GET /api/room?checkin&checkout").toBeOK();
    return ((await response.json()) as { rooms: Room[] }).rooms;
  }

  async bookedRanges(roomId: number): Promise<DateRange[]> {
    const response = await this.request.get(`/api/report/room/${String(roomId)}`);
    await expect(response, `GET /api/report/room/${String(roomId)}`).toBeOK();
    const { report } = (await response.json()) as { report: DateRange[] };
    return report.map(({ start, end }) => ({ start, end }));
  }

  /** Random dates, then a random free room, cross-checked against its booking report. */
  async findBookableStay(
    random: Random,
    today: IsoDate,
    window: StayWindow
  ): Promise<BookableStay> {
    return test.step("Find a free room and dates with the API", async () => {
      const tried: string[] = [];
      for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
        const stay = randomStay(random, today, window);
        for (const room of random.shuffle(await this.availableFor(stay))) {
          if (isFree(stay, await this.bookedRanges(room.roomid))) return { room, stay };
        }
        tried.push(`${stay.checkin}..${stay.checkout}`);
      }
      throw new Error(`No free room for any of ${String(MAX_TRIES)} stays: ${tried.join(", ")}`);
    });
  }
}
