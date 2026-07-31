import { HoverCard } from '../../components/ui';
import { useTheme } from '../../context/ThemeContext';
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

/** A single read-only line on the Board's "This week's order" list. */
export function BoardOrderLineRow({ line, byId, demand, delayMs = 0 }: BoardOrderLineRowProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const name = lineLabel(line, byId);
  const total = lineTotal(line, byId);

  return (
    <HoverCard
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <span className="text-sm tabular-nums font-semibold theme-text-secondary w-10 shrink-0">
        {line.qtyOrdered}&times;
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium theme-text-primary truncate">{name}</span>
          <SourceBadge source={line.source} />
        </div>
        {demand && demand.count > 0 && (
          <p className={`text-xs mt-0.5 ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            {demand.count} asked · {demand.names.join(', ')}
          </p>
        )}
      </div>
      <span className="text-sm tabular-nums theme-text-secondary shrink-0">{formatMoney(total)}</span>
      <ColesLink term={colesTermFor(line, byId)} className="shrink-0" />
    </HoverCard>
  );
}

export default BoardOrderLineRow;
