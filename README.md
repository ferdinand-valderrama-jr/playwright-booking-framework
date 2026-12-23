# Playwright Booking Framework

An end-to-end test framework in **Playwright + TypeScript** for a hotel booking site. It runs against [Restful Booker Platform](https://automationintesting.online), a public demo built for practising test automation, so anyone can clone it and run it.

It is small on purpose. It shows the patterns I use on real projects:

- **The API picks the test data before the browser opens.** Each test chooses random dates, asks the API which rooms are free, then cross-checks that room's booking report. Tests never depend on hard-coded rooms or dates that someone else may already have booked.
- **Prices are checked to the penny.** The expected Price Summary comes from the room's API price, the number of nights and the site's fixed fees. The calculation uses integer pence, so there is no floating-point drift. Every label and amount on the page is compared.
- **Every booking a test creates is deleted afterwards, pass or fail.** An auto fixture records the booking id from the site's own response and deletes it in teardown. The suite can therefore run again at any time without filling the calendar.
- **Failures can be replayed.** Random choices come from a seeded generator, and every test logs its seed. Set `TEST_SEED` to repeat the exact rooms, dates and guest.
- **No fixed sleeps.** Every wait is a web-first assertion or a network response. ESLint bans `waitForTimeout`, `networkidle` and XPath.
- **Pre-flight checks name the setting to fix.** A missing or invalid environment variable fails the run straight away and names the variable.

## What is tested

| Spec                                      | Layer      | What it proves                                                                                                                                   |
| ----------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ui/booking/book-room.spec.ts` (`@smoke`) | UI + API   | A guest books free dates. The Price Summary matches the API to the penny, the confirmation shows the dates, and the admin API holds the booking. |
| `ui/booking/double-booking.spec.ts`       | UI + API   | A stay that overlaps an existing booking is refused (HTTP 409), and the room still holds only the first booking.                                 |
| `ui/booking/guest-validation.spec.ts`     | UI         | An empty form lists every missing field. Each boundary case (too short, too long, bad email) returns exactly one message and creates nothing.    |
| `api/availability.spec.ts`                | API        | A booked stay shows up in the room report and is no longer offered as available.                                                                 |
| `unit/*.spec.ts`                          | Pure logic | Money parsing and formatting, UTC date maths, stay overlap rules, the seeded random source, the price calculation and the guest data rules.      |

## Architecture

```
specs  ->  steps  ->  page objects  ->  Playwright
  |                                        ^
  +------->  API clients  -----------------+
  |
fixtures: settings, seeded random, guest, page objects, API clients, auto booking cleanup
```

- **Specs** (`src/tests`) describe behaviour and hold the checks on the outcome. They import `test` and `expect` only from `@fixtures`, and a lint rule enforces this.
- **Steps** (`src/steps`) are user journeys built from page actions, such as "open this room" and "reserve as this guest".
- **Page objects** (`src/pages`) own the locators and the page-level checks. Locators use roles and labels first.
- **API clients** (`src/api`) cover the rooms, availability, admin and booking endpoints. `BookingCleanup` tracks and deletes bookings.
- **Fixtures** (`src/fixtures`) are the only dependency injection. Specs ask for `rooms`, `steps`, `pages`, `admin`, `guest` and `random`. They never build these themselves.
- **Utils and data** (`src/utils`, `src/data`) are pure functions and constants, covered by fast unit tests.

`npm run lint:assertions` scans `src/` for `assert*` methods and writes them into ESLint's `expect-expect` rule. This means a test that checks only through page-object assertions still counts as having assertions. `npm run verify` fails if that list is out of date.

## Getting started

Requires Node.js 20 or later.

```bash
git clone <this repo>
cd playwright-booking-framework
npm ci
npx playwright install chromium
cp .env.example .env
```

`.env.example` already holds the demo site's published admin login. The admin login is only used to read and delete the bookings the tests create.

```bash
npm run verify      # typecheck, lint, assertion-name check, format check, unit tests
npm test            # unit, then API and UI tests against the demo site
npm run test:smoke  # the booking happy path only
npm run test:headed # watch the UI tests run
npm run report      # open the last HTML report
```

### Settings

| Variable                           | Default                              | Purpose                                                |
| ---------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| `BASE_URL`                         | `https://automationintesting.online` | Site under test                                        |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | none, required                       | Admin login used for checks and cleanup                |
| `BOOKING_WINDOW_DAYS`              | `365`                                | Latest check-in, in days from today                    |
| `MAX_NIGHTS`                       | `4`                                  | Longest stay a test books                              |
| `TEST_SEED`                        | random per test                      | Replay a run's random choices                          |
| `BROWSER_CHANNEL`                  | Playwright's Chromium                | Use an installed browser, such as `chrome` or `msedge` |

### CI

`.github/workflows/ci.yml` runs `verify` on every push and pull request. It then runs the API and UI tests, both on push and pull request and daily, so changes to the demo site itself show up. Add `ADMIN_USERNAME` and `ADMIN_PASSWORD` as repository secrets. Reports and traces are uploaded as artifacts.

## Notes on the demo site

- **It is shared and public.** Other people book rooms, add rooms and change prices, and the data is reset from time to time. That is why tests find their own free dates and never assume a room exists. It is also why cleanup treats "already gone" (HTTP 404) as deleted.
- **The page errors after a refused booking.** When the server answers 409, the page script throws and the page shows an error screen instead of a message. The double-booking test therefore asserts on the server's response and the admin booking list, not on page text.
- **The fees are fixed.** The cleaning fee (£25) and service fee (£15) are site constants, defined in `src/data/pricing.data.ts`. If the site changes them, the price test fails, which is the intended behaviour.
