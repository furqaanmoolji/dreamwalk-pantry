import type { ReactNode } from 'react';
import type { DeviceStatus } from '../../lib/types';

interface DeviceStatusPillProps {
  status: DeviceStatus;
  /** Trailing detail for an OUT device, e.g. "with Bryce · 3d". */
  detail?: ReactNode;
  className?: string;
}

/**
 * Status ribbon for a device: IN renders mint (positive/back), OUT renders
 * magenta (alert/checked-out) with an optional holder/detail suffix.
 */
export function DeviceStatusPill({ status, detail, className = '' }: DeviceStatusPillProps) {
  if (status === 'in') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums bg-[rgba(140,235,221,0.2)] border-[rgba(140,235,221,0.5)] text-[#12796c] ${className}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#12796c]" aria-hidden="true" />
        In
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums bg-[rgba(255,10,95,0.08)] border-[rgba(255,10,95,0.22)] text-[#c70a4d] ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#ff0a5f]" aria-hidden="true" />
      Out
      {detail != null && <span className="font-medium text-[rgba(199,10,77,0.85)]">· {detail}</span>}
    </span>
  );
}

export default DeviceStatusPill;
