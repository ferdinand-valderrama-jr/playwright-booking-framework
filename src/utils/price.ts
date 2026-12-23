import type { Pence } from "./money";

export interface Fees {
  cleaning: Pence;
  service: Pence;
}

/** What the reservation page's Price Summary must show, line by line. */
export interface PriceSummary {
  nightly: Pence;
  nights: number;
  stay: Pence;
  cleaning: Pence;
  service: Pence;
  total: Pence;
}

/** Fees are charged once per booking, not per night. */
export function priceSummary(nightly: Pence, nights: number, fees: Fees): PriceSummary {
  if (!Number.isInteger(nights) || nights < 1) throw new Error(`${String(nights)} is not a stay`);
  for (const [name, value] of Object.entries({ nightly, ...fees })) {
    if (!Number.isInteger(value) || value < 0)
      throw new Error(`${name} ${String(value)} is not pence`);
  }
  const stay = nightly * nights;
  return {
    nightly,
    nights,
    stay,
    cleaning: fees.cleaning,
    service: fees.service,
    total: stay + fees.cleaning + fees.service,
  };
}
