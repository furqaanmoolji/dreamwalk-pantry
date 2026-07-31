import { useState } from 'react';
import { ArrowUpRight, Check, Trash2, X } from 'lucide-react';
import type { DeviceEvent } from '../../lib/types';
import { formatEventStamp } from './deviceMeta';

interface DeviceHistoryProps {
  history: DeviceEvent[]; // newest-first
  onDeleteEvent: (eventId: string) => void;
}

/**
 * The audit trail for one device, newest-first. This IS the point of the
 * product, so it reads as a clean timeline: who took/returned it, when, and any
 * hand-to-hand. The custodian can delete a wrong entry (two-tap confirm).
 */
export function DeviceHistory({ history, onDeleteEvent }: DeviceHistoryProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  if (history.length === 0) {
    return (
      <p className="px-1 py-3 text-sm text-[rgba(27,39,66,0.5)]">No history yet.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {history.map((e) => {
        const isTake = e.type === 'take';
        const confirming = confirmingId === e.id;
        return (
          <li key={e.id} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                isTake
                  ? 'bg-[rgba(255,10,95,0.08)] text-[#c70a4d]'
                  : 'bg-[rgba(140,235,221,0.2)] text-[#12796c]'
              }`}
              aria-hidden="true"
            >
              {isTake ? <ArrowUpRight className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm text-[#1b2742]">
                <span className="font-semibold">{e.byName}</span>{' '}
                {isTake ? 'took it' : 'returned it'}
                {e.handoffFromName && (
                  <span className="text-[rgba(27,39,66,0.55)]"> (from {e.handoffFromName})</span>
                )}
              </p>
              <p className="text-xs tabular-nums text-[rgba(27,39,66,0.45)]">
                {formatEventStamp(e.createdAt)}
              </p>
              {e.note && (
                <p className="mt-0.5 text-xs italic text-[rgba(27,39,66,0.5)]">“{e.note}”</p>
              )}
            </div>

            {/* Correct a mistake */}
            {confirming ? (
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEvent(e.id);
                    setConfirmingId(null);
                  }}
                  aria-label="Confirm delete entry"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(255,10,95,0.08)] text-[#c70a4d] hover:bg-[rgba(255,10,95,0.16)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingId(null)}
                  aria-label="Cancel delete"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[rgba(27,39,66,0.5)] hover:bg-[rgba(27,39,66,0.05)] hover:text-[#1b2742] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
                >
                  <X className="h-4 w-4" />
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingId(e.id)}
                aria-label={`Delete this entry by ${e.byName}`}
                title="Correct a mistake"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[rgba(27,39,66,0.35)] hover:bg-[rgba(27,39,66,0.05)] hover:text-[#c70a4d] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default DeviceHistory;
