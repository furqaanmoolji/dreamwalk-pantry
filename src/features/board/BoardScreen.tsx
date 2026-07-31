import { useMemo, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { EmptyState, StatCard } from '../../components/ui';
import {
  currentOrder,
  openRequests,
  qtyAdvice,
  requestCountByItem,
  spendByMonth,
  usePantryStore,
} from '../../lib/store';
import { formatShortDate, itemsById, orderEstimatedTotal } from '../order/orderLines';
import { QtyAdviceCard } from './QtyAdviceCard';
import { BoardOrderLineRow } from './BoardOrderLineRow';
import { OpenRequestsStrip } from './OpenRequestsStrip';
import { BoardFooter } from './BoardFooter';

export default function BoardScreen() {
  const state = usePantryStore();
  const { items, updateLineQty } = state;

  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const byId = useMemo(() => itemsById(items), [items]);
  const order = currentOrder(state);
  const openReqs = openRequests(state);
  const reqByItem = requestCountByItem(state);
  const spend = spendByMonth(state);
  const latest = spend.length > 0 ? spend[spend.length - 1] : undefined;

  const itemsNeedingStock = items.filter((i) => i.stockState === 'low' || i.stockState === 'out').length;
  const needsAttention = itemsNeedingStock + openReqs.length;

  // Advice, restricted to items that are actually on the current order and not
  // locally dismissed. Each carries the line id to update.
  const advice = qtyAdvice(state)
    .map((a) => ({ advice: a, line: order.lines.find((l) => l.itemId === a.itemId) }))
    .filter((row): row is { advice: (typeof row)['advice']; line: NonNullable<(typeof row)['line']> } =>
      Boolean(row.line) && !dismissed.has(row.advice.itemId),
    );

  const freeTextRequests = openReqs.filter((r) => r.freeText && !r.itemId);

  const estimatedTotal = orderEstimatedTotal(order, byId);
  const estVsActual = latest ? Math.abs(latest.estimated - latest.actual) : 0;
  const actualOverEstimate = latest ? latest.actual > latest.estimated : false;

  const cutoffPassed = Date.now() > new Date(order.cutoffAt).getTime();
  const closing = cutoffPassed && order.status === 'open';

  const showEmpty = advice.length === 0 && freeTextRequests.length === 0;

  const dismiss = (itemId: string) => setDismissed((prev) => new Set(prev).add(itemId));

  const handleUse = (itemId: string, lineId: string, suggestedQty: number) => {
    updateLineQty(lineId, suggestedQty);
    dismiss(itemId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
        <h1 className="font-display text-4xl font-semibold mb-2 text-[#1b2742]">The Board</h1>
        <p className="text-[rgba(27,39,66,0.55)]">
          Next delivery Fri {formatShortDate(order.deliveryDate)} · order closes Wed 1pm
          {closing && (
            <span className="font-medium text-[#ff0a5f]"> · order closing — place it now</span>
          )}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          label="Needs attention"
          value={needsAttention}
          format="int"
          gradient="bg-gradient-to-br from-[#ff0a5f] to-[#ff5c8a]"
          shadowClass="shadow-[#ff0a5f]/30"
          delayMs={100}
        />
        <StatCard
          label="Open requests"
          value={openReqs.length}
          format="int"
          gradient="bg-gradient-to-br from-[#6365b7] to-[#8b8edb]"
          shadowClass="shadow-[#6365b7]/30"
          delayMs={200}
        />
        <StatCard
          label="Spent this month"
          value={latest?.actual ?? 0}
          format="money"
          gradient="bg-gradient-to-br from-[#3fc7b4] to-[#8cebdd]"
          shadowClass="shadow-[#8cebdd]/40"
          delayMs={300}
        />
        <StatCard
          label="Est vs actual"
          value={estVsActual}
          format="money"
          gradient={
            actualOverEstimate
              ? 'bg-gradient-to-br from-[#ff0a5f] to-[#ff5c8a]'
              : 'bg-gradient-to-br from-[#f4b740] to-[#f8d27a]'
          }
          shadowClass={actualOverEstimate ? 'shadow-[#ff0a5f]/30' : 'shadow-[#f4b740]/30'}
          delayMs={400}
        />
      </div>

      {/* Quantity advice — the hero feature */}
      {advice.length > 0 && (
        <section>
          <h2
            className="font-display text-2xl font-semibold mb-4 text-[#1b2742]"
            style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '500ms', opacity: 0 }}
          >
            Worth a tweak
          </h2>
          <div className="space-y-4">
            {advice.map((row, i) => (
              <QtyAdviceCard
                key={row.advice.itemId}
                itemName={byId[row.advice.itemId]?.name ?? 'Item'}
                ranOutWeeks={row.advice.ranOutWeeks}
                ofWeeks={row.advice.ofWeeks}
                currentQty={row.advice.currentQty}
                suggestedQty={row.advice.suggestedQty}
                onUse={() => handleUse(row.advice.itemId, row.line.id, row.advice.suggestedQty)}
                onDismiss={() => dismiss(row.advice.itemId)}
                delayMs={500 + i * 100}
              />
            ))}
          </div>
        </section>
      )}

      {showEmpty && (
        <div style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '500ms', opacity: 0 }}>
          <EmptyState
            icon={<ClipboardCheck />}
            title="Nothing needs attention. Nice."
            description="No quantity tweaks and no open requests this week."
          />
        </div>
      )}

      {/* This week's order */}
      <section>
        <h2
          className="font-display text-2xl font-semibold mb-4 text-[#1b2742]"
          style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '600ms', opacity: 0 }}
        >
          This week&apos;s order
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {order.lines.map((line, i) => (
            <BoardOrderLineRow
              key={line.id}
              line={line}
              byId={byId}
              demand={line.itemId ? reqByItem[line.itemId] : undefined}
              delayMs={600 + Math.min(i, 8) * 50}
            />
          ))}
        </div>
      </section>

      {/* Open requests */}
      {freeTextRequests.length > 0 && (
        <section style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '700ms', opacity: 0 }}>
          <h2 className="font-display text-2xl font-semibold mb-4 text-[#1b2742]">Open requests</h2>
          <OpenRequestsStrip requests={freeTextRequests} />
        </section>
      )}

      {/* Sticky action bar */}
      <BoardFooter estimatedTotal={estimatedTotal} lines={order.lines} items={items} />
    </div>
  );
}
