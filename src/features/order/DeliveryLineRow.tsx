import { Check, PackageX, Replace } from 'lucide-react';
import { PillButton, TextInput } from '../../components/ui';
import type { Fulfilment, OrderLine } from '../../lib/types';
import { SourceBadge } from './SourceBadge';
import { lineLabel, type ItemsById } from './orderLines';

export type CheckinState = Extract<Fulfilment, 'received' | 'substituted' | 'unavailable'>;

interface DeliveryLineRowProps {
  line: OrderLine;
  byId: ItemsById;
  state: CheckinState;
  note: string;
  onState: (state: CheckinState) => void;
  onNote: (note: string) => void;
  delayMs?: number;
}

const BORDER: Record<CheckinState, string> = {
  received: 'border-emerald-500/20 bg-emerald-500/[0.06]',
  substituted: 'border-amber-500/20 bg-amber-500/10',
  unavailable: 'border-rose-500/20 bg-rose-500/10',
};

/** One line during the "did everything arrive?" delivery check-in. */
export function DeliveryLineRow({
  line,
  byId,
  state,
  note,
  onState,
  onNote,
  delayMs = 0,
}: DeliveryLineRowProps) {
  const name = lineLabel(line, byId);

  return (
    <div
      className={`rounded-xl border p-4 transition-all duration-300 ${BORDER[state]}`}
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm tabular-nums font-semibold theme-text-secondary shrink-0">
            {line.qtyOrdered}&times;
          </span>
          <span className="font-medium theme-text-primary truncate">{name}</span>
          <SourceBadge source={line.source} />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PillButton
            type="button"
            tone="neutral"
            onClick={() => onState('received')}
            className={state === 'received' ? 'ring-2 ring-emerald-500' : 'opacity-60'}
          >
            <Check className="w-4 h-4 text-emerald-400" />
            Received
          </PillButton>
          <PillButton
            type="button"
            tone="amber"
            onClick={() => onState('substituted')}
            className={state === 'substituted' ? 'ring-2 ring-amber-500' : 'opacity-60'}
          >
            <Replace className="w-4 h-4" />
            Substituted
          </PillButton>
          <PillButton
            type="button"
            tone="rose"
            onClick={() => onState('unavailable')}
            className={state === 'unavailable' ? 'ring-2 ring-rose-500' : 'opacity-60'}
          >
            <PackageX className="w-4 h-4" />
            Didn&apos;t arrive
          </PillButton>
        </div>
      </div>

      {state === 'substituted' && (
        <div className="mt-3">
          <TextInput
            value={note}
            placeholder="What was it swapped for? (optional)"
            onChange={(e) => onNote(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

export default DeliveryLineRow;
