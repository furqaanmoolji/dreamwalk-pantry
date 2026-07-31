// Small, pure formatting helpers for the kitchen capture page. Kept free of
// React so they can be unit-tested in the node vitest environment.

/** Format a delivery ISO date as e.g. "Fri 8 Aug". */
export function formatDeliveryDate(iso: string): string {
  const d = new Date(iso);
  const weekday = d.toLocaleDateString('en-AU', { weekday: 'short' });
  const month = d.toLocaleDateString('en-AU', { month: 'short' });
  return `${weekday} ${d.getDate()} ${month}`;
}

/** Format a cutoff ISO datetime as e.g. "Wed 1pm" (drops :00 minutes). */
export function formatCutoff(iso: string): string {
  const d = new Date(iso);
  const weekday = d.toLocaleDateString('en-AU', { weekday: 'short' });
  const mins = d.getMinutes();
  let hour = d.getHours();
  const ampm = hour >= 12 ? 'pm' : 'am';
  hour = hour % 12;
  if (hour === 0) hour = 12;
  const time = mins === 0 ? `${hour}${ampm}` : `${hour}:${String(mins).padStart(2, '0')}${ampm}`;
  return `${weekday} ${time}`;
}

/** True when `now` is past the cutoff (used to switch the copy to "closing now"). */
export function isPastCutoff(cutoffIso: string, now: number = Date.now()): boolean {
  return now > new Date(cutoffIso).getTime();
}
