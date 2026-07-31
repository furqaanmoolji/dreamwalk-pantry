import { useState } from 'react';
import { ChevronDown, History, Pencil } from 'lucide-react';
import { DestructiveButton, GhostButton } from '../../components/ui';
import type { Device, DeviceEvent, DeviceStatus } from '../../lib/types';
import { DeviceStatusPill } from './DeviceStatusPill';
import { DeviceHistory } from './DeviceHistory';
import { deviceChip, deviceIcon, formatShortDay } from './deviceMeta';

interface BoardDeviceCardProps {
  device: Device;
  status: DeviceStatus;
  holder: string | null;
  heldSince: string | null;
  history: DeviceEvent[]; // newest-first
  onEdit: (device: Device) => void;
  onRetire: (deviceId: string) => void;
  onDeleteEvent: (eventId: string) => void;
  delayMs?: number;
}

/**
 * The custodian's card for one device: identity + current status at a glance,
 * expandable to its full audit trail, with edit/retire admin controls.
 */
export function BoardDeviceCard({
  device,
  status,
  holder,
  heldSince,
  history,
  onEdit,
  onRetire,
  onDeleteEvent,
  delayMs = 0,
}: BoardDeviceCardProps) {
  const [open, setOpen] = useState(false);
  const [confirmingRetire, setConfirmingRetire] = useState(false);

  const Icon = deviceIcon(device.name);
  const chip = deviceChip(device.name);
  const isOut = status === 'out';
  const outDetail =
    isOut && holder
      ? `with ${holder}${heldSince ? ` since ${formatShortDay(heldSince)}` : ''}`
      : undefined;

  return (
    <div
      className="rounded-3xl bg-white border border-[rgba(27,39,66,0.07)] p-5 shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300"
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${chip.softBg} ${chip.text}`}
          aria-hidden="true"
        >
          <Icon className="h-6 w-6" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-display text-base font-semibold leading-snug text-[#1b2742]">
              {device.name}
            </span>
            {device.note && (
              <span className="rounded-md bg-[rgba(27,39,66,0.05)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[rgba(27,39,66,0.5)]">
                {device.note}
              </span>
            )}
          </div>
          <DeviceStatusPill status={status} detail={outDetail} className="self-start" />
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center gap-2">
        <GhostButton
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="!px-3.5 !py-2 text-sm"
        >
          <History className="h-4 w-4" />
          History
          <span className="tabular-nums text-[rgba(27,39,66,0.5)]">({history.length})</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </GhostButton>

        <span className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(device)}
            aria-label={`Edit ${device.name}`}
            title="Edit"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[rgba(27,39,66,0.5)] hover:bg-[rgba(27,39,66,0.05)] hover:text-[#1b2742] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </span>
      </div>

      {/* Retire confirm */}
      {confirmingRetire ? (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-[rgba(255,10,95,0.06)] p-3">
          <p className="text-sm text-[#1b2742]">
            Retire <span className="font-semibold">{device.name}</span>? Its history is kept.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <GhostButton type="button" onClick={() => setConfirmingRetire(false)}>
              Cancel
            </GhostButton>
            <DestructiveButton type="button" onClick={() => onRetire(device.id)}>
              Retire
            </DestructiveButton>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingRetire(true)}
          className="mt-2 text-xs font-medium text-[rgba(27,39,66,0.4)] hover:text-[#c70a4d] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] rounded"
        >
          Retire device
        </button>
      )}

      {/* History */}
      {open && (
        <div
          className="mt-4 border-t border-[rgba(27,39,66,0.07)] pt-4"
          style={{ animation: 'expandIn 0.25s ease-out forwards' }}
        >
          <DeviceHistory history={history} onDeleteEvent={onDeleteEvent} />
        </div>
      )}
    </div>
  );
}

export default BoardDeviceCard;
