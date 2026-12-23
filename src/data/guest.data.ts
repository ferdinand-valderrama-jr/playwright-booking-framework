import type { Random } from "@utils/random";

export interface Guest {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

/** The booking form's server-side length rules (inclusive). */
export const GUEST_RULES = {
  firstname: { min: 3, max: 18 },
  lastname: { min: 3, max: 30 },
  phone: { min: 11, max: 21 },
} as const;

const FIRST_NAMES = ["Amelia", "Oliver", "Isla", "Noah", "Freya", "Arthur", "Maya", "Leo", "Ivy"];
const LAST_NAMES = ["Thornton", "Ashworth", "Pemberton", "Holloway", "Whitfield", "Caldwell"];

/** A valid, obviously fake guest; the suffix keeps parallel bookings apart in the admin list. */
export function randomGuest(random: Random): Guest {
  const firstname = random.pick(FIRST_NAMES);
  const lastname = `${random.pick(LAST_NAMES)}-${String(random.int(100, 999))}`;
  return {
    firstname,
    lastname,
    email: `${firstname}.${lastname}@example.com`.toLowerCase(),
    phone: `07${String(random.int(100_000_000, 999_999_999))}`,
  };
}

/** One invalid field and the single message the site must answer with. */
export interface InvalidGuestCase {
  title: string;
  change: Partial<Guest>;
  message: string;
}

export const INVALID_GUEST_CASES: readonly InvalidGuestCase[] = [
  {
    title: "a first name one character too short",
    change: { firstname: "x".repeat(GUEST_RULES.firstname.min - 1) },
    message: `size must be between ${String(GUEST_RULES.firstname.min)} and ${String(GUEST_RULES.firstname.max)}`,
  },
  {
    title: "a last name one character too long",
    change: { lastname: "x".repeat(GUEST_RULES.lastname.max + 1) },
    message: `size must be between ${String(GUEST_RULES.lastname.min)} and ${String(GUEST_RULES.lastname.max)}`,
  },
  {
    title: "a phone number one digit too short",
    change: { phone: "0".repeat(GUEST_RULES.phone.min - 1) },
    message: `size must be between ${String(GUEST_RULES.phone.min)} and ${String(GUEST_RULES.phone.max)}`,
  },
  {
    title: "an email without an @",
    change: { email: "guest.example.com" },
    message: "must be a well-formed email address",
  },
];

/** Every message an empty form gets back; the site lists them in no fixed order. */
export const EMPTY_FORM_MESSAGES: readonly string[] = [
  "Firstname should not be blank",
  "Lastname should not be blank",
  "must not be empty",
  "must not be empty",
  `size must be between ${String(GUEST_RULES.firstname.min)} and ${String(GUEST_RULES.firstname.max)}`,
  `size must be between ${String(GUEST_RULES.lastname.min)} and ${String(GUEST_RULES.lastname.max)}`,
  `size must be between ${String(GUEST_RULES.phone.min)} and ${String(GUEST_RULES.phone.max)}`,
];
