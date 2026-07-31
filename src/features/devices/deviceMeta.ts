// Small, pure helpers for the Devices screens: which lucide icon + soft brand
// tint a device gets (inferred from its name), and human date/held-for labels.
// Kept free of JSX so they can be reasoned about in isolation.
import { Laptop, Smartphone, Tablet, Watch, type LucideIcon } from 'lucide-react';

export type DeviceKind = 'phone' | 'tablet' | 'watch' | 'laptop';

/** Infer a device kind from its name (most specific first). */
export function deviceKind(name: string): DeviceKind {
  const n = name.toLowerCase();
  if (n.includes('watch')) return 'watch';
  if (n.includes('tablet') || n.includes('ipad') || n.includes('tab ')) return 'tablet';
  if (n.includes('book') || n.includes('laptop') || n.includes('surface')) return 'laptop';
  return 'phone';
}

const ICONS: Record<DeviceKind, LucideIcon> = {
  phone: Smartphone,
  tablet: Tablet,
  watch: Watch,
  laptop: Laptop,
};

export interface DeviceChip {
  softBg: string;
  text: string;
}

// Icon-chip tints, chosen to avoid clashing with the IN (mint) / OUT (magenta)
// status pills: indigo, lilac, navy, honey.
const CHIP: Record<DeviceKind, DeviceChip> = {
  phone: { softBg: 'bg-[rgba(99,101,183,0.1)]', text: 'text-[#4f519a]' }, // indigo
  tablet: { softBg: 'bg-[rgba(179,164,230,0.18)]', text: 'text-[#6a5ba8]' }, // lilac
  watch: { softBg: 'bg-[rgba(27,39,66,0.06)]', text: 'text-[#1b2742]' }, // navy
  laptop: { softBg: 'bg-[rgba(246,179,82,0.16)]', text: 'text-[#8a5a12]' }, // honey
};

/** The lucide icon component for a device name. */
export function deviceIcon(name: string): LucideIcon {
  return ICONS[deviceKind(name)];
}

/** The soft brand tint for a device's icon chip. */
export function deviceChip(name: string): DeviceChip {
  return CHIP[deviceKind(name)];
}

/** Whole days elapsed since an ISO timestamp (floored, never negative). */
export function daysSince(iso: string, now: number = Date.now()): number {
  const diff = now - new Date(iso).getTime();
  return diff <= 0 ? 0 : Math.floor(diff / 86_400_000);
}

/** Compact "held for" label: "today" on day zero, else "{N}d". */
export function heldForLabel(iso: string, now?: number): string {
  const d = daysSince(iso, now);
  return d === 0 ? 'today' : `${d}d`;
}

/** Short date, e.g. "8 Aug". */
export function formatShortDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

/** Date + time for a history row, e.g. "8 Aug, 2:30pm". */
export function formatEventStamp(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
  const time = d
    .toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(/\s/g, '');
  return `${day}, ${time}`;
}
