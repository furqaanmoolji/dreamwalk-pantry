import type { Device, DeviceEvent } from '../../lib/types';

/** Escape one CSV field per RFC 4180: quote when it contains a comma/quote/newline. */
function csvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

const HEADERS = ['Device', 'Action', 'By', 'Handoff from', 'Note', 'When'] as const;

/**
 * Build the full device-event ledger as a CSV string, oldest-first so it reads
 * as a chronological record. Device names are resolved from all devices
 * (including retired ones) so historical rows still name their device.
 */
export function buildDeviceHistoryCsv(events: DeviceEvent[], devices: Device[]): string {
  const nameById = new Map(devices.map((d) => [d.id, d.name]));

  const rows = events
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((e) =>
      [
        nameById.get(e.deviceId) ?? e.deviceId,
        e.type === 'take' ? 'Took' : 'Returned',
        e.byName,
        e.handoffFromName ?? '',
        e.note ?? '',
        new Date(e.createdAt).toISOString(),
      ]
        .map((field) => csvField(String(field)))
        .join(','),
    );

  return [HEADERS.join(','), ...rows].join('\r\n');
}

/**
 * Trigger a client-side download of the CSV via a Blob + anchor. Works in a
 * secure context without any special permissions; revokes the object URL after.
 */
export function downloadDeviceHistoryCsv(events: DeviceEvent[], devices: Device[]): void {
  const csv = buildDeviceHistoryCsv(events, devices);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `dreamwalk-devices-history-${stamp}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
