// Small, deterministic date helpers for the weekly (Friday-delivery) cadence.
// Friday === day 5, Wednesday === day 3.

const FRIDAY = 5;

/** The next Friday strictly after `from` (never returns `from` itself). */
export function nextFridayAfter(from: Date): Date {
  const d = new Date(from);
  d.setHours(10, 0, 0, 0);
  do {
    d.setDate(d.getDate() + 1);
  } while (d.getDay() !== FRIDAY);
  return d;
}

/** The most recent Friday strictly before `from`. */
export function lastFridayBefore(from: Date): Date {
  const d = new Date(from);
  d.setHours(10, 0, 0, 0);
  do {
    d.setDate(d.getDate() - 1);
  } while (d.getDay() !== FRIDAY);
  return d;
}

/** The Wednesday 13:00 immediately before a Friday delivery date. */
export function cutoffFor(deliveryDate: Date): Date {
  const d = new Date(deliveryDate);
  d.setDate(d.getDate() - 2); // Friday - 2 = Wednesday
  d.setHours(13, 0, 0, 0);
  return d;
}

/** Shift a date by whole days, returning a new Date. */
export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
