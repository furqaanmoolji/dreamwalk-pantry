import { accentForItem } from '../../components/ui';
import type { OrderLine } from '../../lib/types';
import { ColesLink } from '../order/ColesLink';
import { SourceBadge } from '../order/SourceBadge';
import { colesTermFor, formatMoney, lineLabel, lineTotal, type ItemsById } from '../order/orderLines';

interface BoardOrderLineRowProps {
  line: OrderLine;
  byId: ItemsById;
  demand?: { count: number; names: string[] };
  delayMs?: number;
}

/** A single read-only line on the Board's "This week's order" list, as a soft Pinterest tile. */
export function BoardOrderLineRow({ line, byId, demand, delayMs = 0 }: BoardOrderLineRowProps) {
  const name = lineLabel(line, byId);
  const total = lineTotal(line, byId);
  const accent = accentForItem(name);

  return (
    <div
      className="group rounded-3xl bg-white border border-[rgba(27,39,66,0.07)] p-4 shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300"
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 shrink-0 rounded-2xl ${accent.softBg} flex items-center justify-center text-xl leading-none`}
          aria-hidden
        >
          {accent.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-[#1b2742] truncate">{name}</span>
            <SourceBadge source={line.source} />
          </div>
          {demand && demand.count > 0 && (
            <p className="text-xs mt-0.5 text-[rgba(27,39,66,0.5)]">
              {demand.count} asked · {demand.names.join(', ')}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-sm tabular-nums text-[rgba(27,39,66,0.6)]">
          <span className="font-semibold text-[#1b2742]">{line.qtyOrdered}&times;</span> ·{' '}
          {formatMoney(total)}
        </span>
        <ColesLink term={colesTermFor(line, byId)} className="shrink-0" />
      </div>
    </div>
  );
}

export default BoardOrderLineRow;
