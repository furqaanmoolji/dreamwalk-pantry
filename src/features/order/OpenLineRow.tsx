import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { accentForItem, DestructiveButton, GhostButton, HoverCard } from '../../components/ui';
import type { OrderLine } from '../../lib/types';
import { ColesLink } from './ColesLink';
import { SourceBadge } from './SourceBadge';
import { colesTermFor, formatMoney, lineLabel, lineTotal, type ItemsById } from './orderLines';

interface OpenLineRowProps {
  line: OrderLine;
  byId: ItemsById;
  onQty: (lineId: string, qty: number) => void;
  delayMs?: number;
}

/** An editable order line while the order is still open. */
export function OpenLineRow({ line, byId, onQty, delayMs = 0 }: OpenLineRowProps) {
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const name = lineLabel(line, byId);
  const total = lineTotal(line, byId);
  const accent = accentForItem(name);

  const handleDec = () => {
    if (line.qtyOrdered <= 1) {
      setConfirmingRemove(true);
      return;
    }
    onQty(line.id, line.qtyOrdered - 1);
  };

  return (
    <HoverCard
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex-1 min-w-0 flex items-center gap-3">
        <span
          aria-hidden
          className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center text-lg ${accent.softBg}`}
        >
          {accent.emoji}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-[#1b2742] truncate">{name}</span>
            <SourceBadge source={line.source} />
          </div>
          <span className="text-sm tabular-nums text-[rgba(27,39,66,0.55)]">
            {formatMoney(total)}
          </span>
        </div>
      </div>

      {confirmingRemove ? (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm text-[rgba(27,39,66,0.55)] hidden sm:inline">Remove?</span>
          <DestructiveButton type="button" onClick={() => onQty(line.id, 0)}>
            <Trash2 className="w-4 h-4" />
            Remove
          </DestructiveButton>
          <GhostButton type="button" className="px-3 py-2" onClick={() => setConfirmingRemove(false)}>
            Keep
          </GhostButton>
        </div>
      ) : (
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <GhostButton
              type="button"
              aria-label={`Decrease ${name}`}
              className="px-0 w-11"
              onClick={handleDec}
            >
              <Minus className="w-4 h-4" />
            </GhostButton>
            <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#1b2742]">
              {line.qtyOrdered}
            </span>
            <GhostButton
              type="button"
              aria-label={`Increase ${name}`}
              className="px-0 w-11"
              onClick={() => onQty(line.id, line.qtyOrdered + 1)}
            >
              <Plus className="w-4 h-4" />
            </GhostButton>
          </div>
          <ColesLink term={colesTermFor(line, byId)} className="hidden sm:inline-flex" />
        </div>
      )}
    </HoverCard>
  );
}

export default OpenLineRow;
