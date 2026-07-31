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
    <div className="min-h-full p-8 flex flex-col">
      {/* Header */}
      <div className="mb-8" style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
        <h1 className="text-3xl font-bold mb-2 theme-text-primary">The Board</h1>
        <p className="theme-text-muted">
          Next delivery Fri {formatShortDate(order.deliveryDate)} · order closes Wed 1pm
          {closing && (
            <span className="text-amber-400"> · order closing — place it now</span>
          )}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard
          label="Needs attention"
          value={needsAttention}
          format="int"
          gradient="bg-gradient-to-br from-indigo-500 to-purple-600"
          shadowClass="shadow-indigo-500/25"
          delayMs={100}
        />
        <StatCard
          label="Open requests"
          value={openReqs.length}
          format="int"
          gradient="bg-gradient-to-br from-blue-500 to-cyan-600"
          shadowClass="shadow-blue-500/25"
          delayMs={200}
        />
        <StatCard
          label="Spent this month"
          value={latest?.actual ?? 0}
          format="money"
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
          shadowClass="shadow-emerald-500/25"
          delayMs={300}
        />
        <StatCard
          label="Est vs actual"
          value={estVsActual}
          format="money"
          gradient={
            actualOverEstimate
              ? 'bg-gradient-to-br from-rose-500 to-red-600'
              : 'bg-gradient-to-br from-amber-500 to-orange-600'
          }
          shadowClass={actualOverEstimate ? 'shadow-rose-500/25' : 'shadow-amber-500/25'}
          delayMs={400}
        />
      </div>

      {/* Quantity advice — the hero feature */}
      {advice.length > 0 && (
        <section className="mb-8">
          <h2
            className="text-xl font-semibold mb-4 theme-text-primary"
            style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '500ms', opacity: 0 }}
          >
            Worth a tweak
          </h2>
          <div className="space-y-3">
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
        <div
          className="mb-8"
          style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '500ms', opacity: 0 }}
        >
          <EmptyState
            icon={<ClipboardCheck />}
            title="Nothing needs attention. Nice."
            description="No quantity tweaks and no open requests this week."
          />
        </div>
      )}

      {/* This week's order */}
      <section className="mb-8">
        <h2
          className="text-xl font-semibold mb-4 theme-text-primary"
          style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '600ms', opacity: 0 }}
        >
          This week&apos;s order
        </h2>
        <div className="space-y-2">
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
        <section
          className="mb-8"
          style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '700ms', opacity: 0 }}
        >
          <h2 className="text-xl font-semibold mb-4 theme-text-primary">Open requests</h2>
          <OpenRequestsStrip requests={freeTextRequests} />
        </section>
      )}

      {/* Sticky action bar */}
      <div className="mt-auto">
        <BoardFooter estimatedTotal={estimatedTotal} lines={order.lines} items={items} />
      </div>
    </div>
  );
}
