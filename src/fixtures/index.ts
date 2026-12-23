import { test as base, type APIRequestContext } from "@playwright/test";
import { AdminApi, BookingCleanup, RoomsApi } from "@api/index";
import { loadSettings, type Settings } from "@config/environment";
import { randomGuest, type Guest } from "@data/guest.data";
import { PageManager } from "@pages/page-manager";
import { BookingSteps } from "@steps/booking.steps";
import { todayUtc, type IsoDate } from "@utils/dates";
import { createRandom, newSeed, type Random } from "@utils/random";

interface TestFixtures {
  /** Seeded per test; the seed is logged so a failure can be replayed with TEST_SEED. */
  random: Random;
  /** Read once per test, in UTC, so a run that crosses midnight stays consistent. */
  today: IsoDate;
  guest: Guest;
  rooms: RoomsApi;
  /** Logged in on first use, on its own request context. */
  admin: AdminApi;
  pages: PageManager;
  steps: BookingSteps;
  /** Auto: deletes every booking the test made, through the UI or the API, pass or fail. */
  bookings: BookingCleanup;
}

interface WorkerFixtures {
  settings: Settings;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  settings: [
    // eslint-disable-next-line no-empty-pattern -- read from the environment, not a fixture.
    async ({}, use) => {
      await use(loadSettings());
    },
    { scope: "worker" },
  ],

  random: async ({ settings }, use, testInfo) => {
    const seed = settings.seed ?? newSeed();
    testInfo.annotations.push({ type: "seed", description: `TEST_SEED=${String(seed)}` });
    await use(createRandom(seed));
  },

  // eslint-disable-next-line no-empty-pattern -- the clock, not another fixture.
  today: async ({}, use) => {
    await use(todayUtc());
  },

  guest: async ({ random }, use) => {
    await use(randomGuest(random));
  },

  rooms: async ({ request }, use) => {
    await use(new RoomsApi(request));
  },

  admin: async ({ playwright, settings }, use) => {
    const context = await playwright.request.newContext({ baseURL: settings.baseUrl });
    await use(await AdminApi.login(context, settings.admin));
    await context.dispose();
  },

  // Watching here, not in `bookings`, keeps API-only specs from launching a browser.
  pages: async ({ page, bookings }, use) => {
    bookings.watch(page);
    await use(new PageManager(page));
  },

  steps: async ({ pages }, use) => {
    await use(new BookingSteps(pages));
  },

  bookings: [
    async ({ request, playwright, settings }, use, testInfo) => {
      const contexts: APIRequestContext[] = [];
      const cleanup = new BookingCleanup(request, async () => {
        const context = await playwright.request.newContext({ baseURL: settings.baseUrl });
        contexts.push(context);
        return AdminApi.login(context, settings.admin);
      });
      await use(cleanup);
      try {
        await cleanup.deleteAll(testInfo);
      } finally {
        await Promise.all(contexts.map(async (context) => context.dispose()));
      }
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
