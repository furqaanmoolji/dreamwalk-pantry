import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { GhostButton, PillButton, PrimaryButton } from '../../components/ui';
import type { Device, DeviceStatus } from '../../lib/types';
import { DeviceStatusPill } from './DeviceStatusPill';
import { deviceChip, deviceIcon, heldForLabel } from './deviceMeta';

interface SignoutDeviceRowProps {
  device: Device;
  status: DeviceStatus;
  holder: string | null;
  heldSince: string | null;
  hasIdentity: boolean;
  onTake: (deviceId: string) => void;
  onReturn: (deviceId: string) => void;
  onNeedIdentity: () => void;
}

const CONFIRM_MS = 1600;

/**
 * A single device on the self-serve sign-out page. One-tap Take when it's free;
 * Return + a confirmed hand-to-hand "Take from {holder}" when it's out. Flashes
 * a brief mint confirmation on success, mirroring the kitchen's ItemRow.
 */
export function SignoutDeviceRow({
  device,
  status,
  holder,
  heldSince,
  hasIdentity,
  onTake,
  onReturn,
  onNeedIdentity,
}: SignoutDeviceRowProps) {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [confirmingHandoff, setConfirmingHandoff] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const flash = (message: string) => {
    setConfirmation(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setConfirmation(null), CONFIRM_MS);
  };

  const guard = (run: () => void) => {
    if (!hasIdentity) {
      onNeedIdentity();
      return false;
    }
    run();
    return true;
  };

  const handleTake = () => {
    guard(() => {
      onTake(device.id);
      flash(`Nice — you've got the ${device.name}.`);
    });
  };

  const handleReturn = () => {
    guard(() => {
      onReturn(device.id);
      flash('Thanks — checked back in.');
    });
  };

  const handleHandoffTap = () => {
    // The identity nudge should fire before we reveal the confirm step.
    if (!hasIdentity) {
      onNeedIdentity();
      return;
    }
    setConfirmingHandoff(true);
  };

  const confirmHandoff = () => {
    setConfirmingHandoff(false);
    handleTake();
  };

  const Icon = deviceIcon(device.name);
  const chip = deviceChip(device.name);
  const isOut = status === 'out';
  const heldLabel = heldSince ? heldForLabel(heldSince) : null;

  return (
    <div
      className={`overflow-hidden rounded-3xl bg-white border border-[rgba(27,39,66,0.08)] shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300 ${
        confirmation ? 'animate-flash-border' : ''
      }`}
    >
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${chip.softBg} ${chip.text}`}
            aria-hidden="true"
          >
            <Icon className="h-6 w-6" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="font-display text-base font-semibold leading-snug text-[#1b2742]">
              {device.name}
            </span>
            {device.note && (
              <span className="text-xs font-medium tracking-wide text-[rgba(27,39,66,0.45)]">
                {device.note}
              </span>
            )}
            <DeviceStatusPill
              status={status}
              detail={isOut && holder ? `with ${holder}${heldLabel ? ` · ${heldLabel}` : ''}` : undefined}
              className="self-start"
            />
          </div>
        </div>

        {/* Actions */}
        {confirmingHandoff ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-[rgba(255,10,95,0.06)] p-3">
            <p className="text-sm text-[#1b2742]">
              Take the {device.name} from <span className="font-semibold">{holder}</span>?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <GhostButton type="button" onClick={() => setConfirmingHandoff(false)}>
                Cancel
              </GhostButton>
              <PrimaryButton type="button" onClick={confirmHandoff}>
                <ArrowLeftRight className="h-4 w-4" />
                Take it
              </PrimaryButton>
            </div>
          </div>
        ) : isOut ? (
          <div className="grid grid-cols-2 gap-2">
            <GhostButton type="button" onClick={handleReturn}>
              Return
            </GhostButton>
            <PillButton tone="rose" type="button" onClick={handleHandoffTap}>
              <ArrowLeftRight className="h-4 w-4" />
              Take from {holder ?? 'them'}
            </PillButton>
          </div>
        ) : (
          <PrimaryButton type="button" onClick={handleTake} className="w-full">
            Take
          </PrimaryButton>
        )}

        {/* Inline confirmation */}
        {confirmation && (
          <p
            className="flex items-center gap-1.5 text-xs font-medium text-[#12796c]"
            style={{ animation: 'fadeIn 0.25s ease-out forwards' }}
            role="status"
          >
            <Check className="h-3.5 w-3.5" />
            {confirmation}
          </p>
        )}
      </div>
    </div>
  );
}

export default SignoutDeviceRow;
