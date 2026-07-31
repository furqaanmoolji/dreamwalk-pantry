import { describe, expect, it } from 'vitest';
import { formatCutoff, formatDeliveryDate, isPastCutoff } from './format';

describe('formatDeliveryDate', () => {
  it('renders weekday, day and short month', () => {
    // Local-constructed so getDate() is stable regardless of test TZ.
    const iso = new Date(2026, 7, 8, 10, 0, 0).toISOString();
    const out = formatDeliveryDate(iso);
    expect(out).toContain('8');
    expect(out).toContain('Aug');
  });
});

describe('formatCutoff', () => {
  it('formats a 1pm cutoff without minutes', () => {
    const iso = new Date(2026, 7, 5, 13, 0, 0).toISOString();
    expect(formatCutoff(iso)).toMatch(/\b1pm$/);
  });

  it('keeps minutes when non-zero and uses am before noon', () => {
    const iso = new Date(2026, 7, 5, 9, 30, 0).toISOString();
    expect(formatCutoff(iso)).toMatch(/\b9:30am$/);
  });
});

describe('isPastCutoff', () => {
  it('is true once now is after the cutoff', () => {
    const cutoff = new Date(2026, 7, 5, 13, 0, 0).toISOString();
    expect(isPastCutoff(cutoff, new Date(2026, 7, 5, 14, 0, 0).getTime())).toBe(true);
    expect(isPastCutoff(cutoff, new Date(2026, 7, 5, 12, 0, 0).getTime())).toBe(false);
  });
});
