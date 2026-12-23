import "dotenv/config";
import type { StayWindow } from "@utils/stay";

export interface Settings {
  baseUrl: string;
  admin: { username: string; password: string };
  stayWindow: StayWindow;
  /** Set to replay one run's random choices; unset means a fresh seed per test. */
  seed: number | undefined;
}

/** Pre-flight check: a missing or bad setting fails fast and names the variable to fix. */
function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set: copy .env.example to .env (see README).`);
  return value;
}

/** Unset and blank both mean "use the default". */
function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value === "" ? undefined : value;
}

function integer(name: string, fallback: number, min: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min) {
    throw new Error(`${name}=${raw} must be a whole number of at least ${String(min)}.`);
  }
  return value;
}

export function loadSettings(): Settings {
  const seed = process.env.TEST_SEED?.trim();
  return {
    baseUrl: optional("BASE_URL") ?? "https://automationintesting.online",
    admin: { username: required("ADMIN_USERNAME"), password: required("ADMIN_PASSWORD") },
    stayWindow: {
      leadDays: 30,
      windowDays: integer("BOOKING_WINDOW_DAYS", 365, 30),
      maxNights: integer("MAX_NIGHTS", 4, 1),
    },
    seed: seed ? integer("TEST_SEED", 0, 0) : undefined,
  };
}
