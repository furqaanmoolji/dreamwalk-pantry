import { Check, PackageX, Replace } from 'lucide-react';
import { accentForItem, PillButton, TextInput } from '../../components/ui';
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

// Soft DW brand tints: mint (received) · honey (substituted) · magenta (didn't arrive).
const BORDER: Record<CheckinState, string> = {
  received: 'border-[rgba(140,235,221,0.5)] bg-[rgba(140,235,221,0.2)]',
  substituted: 'border-[rgba(246,179,82,0.35)] bg-[rgba(246,179,82,0.14)]',
  unavailable: 'border-[rgba(255,10,95,0.22)] bg-[rgba(255,10,95,0.08)]',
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
  const accent = accentForItem(name);

  return (
    <div
      className={`rounded-3xl border p-4 transition-all duration-300 ${BORDER[state]}`}
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden
            className={`w-9 h-9 shrink-0 rounded-2xl flex items-center justify-center text-base ${accent.softBg}`}
          >
            {accent.emoji}
          </span>
          <span className="text-sm tabular-nums font-semibold text-[rgba(27,39,66,0.7)] shrink-0">
            {line.qtyOrdered}&times;
          </span>
          <span className="font-medium text-[#1b2742] truncate">{name}</span>
          <SourceBadge source={line.source} />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PillButton
            type="button"
            tone="neutral"
            onClick={() => onState('received')}
            className={state === 'received' ? 'ring-2 ring-[#8cebdd]' : 'opacity-60'}
          >
            <Check className="w-4 h-4 text-[#12796c]" />
            Received
          </PillButton>
          <PillButton
            type="button"
            tone="amber"
            onClick={() => onState('substituted')}
            className={state === 'substituted' ? 'ring-2 ring-[#f6b352]' : 'opacity-60'}
          >
            <Replace className="w-4 h-4" />
            Substituted
          </PillButton>
          <PillButton
            type="button"
            tone="rose"
            onClick={() => onState('unavailable')}
            className={state === 'unavailable' ? 'ring-2 ring-[#ff0a5f]' : 'opacity-60'}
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
