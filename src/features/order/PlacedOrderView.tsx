import { useMemo, useState } from 'react';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { StatusCard, SuccessButton } from '../../components/ui';
import type { Fulfilment, Item, Order } from '../../lib/types';
import { usePantryStore } from '../../lib/store';
import { DeliveryLineRow, type CheckinState } from './DeliveryLineRow';
import { MoneyModal } from './MoneyModal';
import { formatShortDate, itemsById, orderEstimatedTotal } from './orderLines';

export interface DeliverySummary {
  variance: number;
  over: boolean;
  carriedCount: number;
}

interface PlacedOrderViewProps {
  order: Order;
  items: Item[];
  onDelivered: (summary: DeliverySummary) => void;
}

interface LineCheckin {
  state: CheckinState;
  note: string;
}

/** After the order is placed: check in the delivery line by line. */
export function PlacedOrderView({ order, items, onDelivered }: PlacedOrderViewProps) {
  const receiveOrder = usePantryStore((s) => s.receiveOrder);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checkin, setCheckin] = useState<Record<string, LineCheckin>>(() => {
    const initial: Record<string, LineCheckin> = {};
    for (const line of order.lines) initial[line.id] = { state: 'received', note: '' };
    return initial;
  });

  const byId = useMemo(() => itemsById(items), [items]);

  const setState = (lineId: string, state: CheckinState) =>
    setCheckin((prev) => ({ ...prev, [lineId]: { ...prev[lineId], state } }));
  const setNote = (lineId: string, note: string) =>
    setCheckin((prev) => ({ ...prev, [lineId]: { ...prev[lineId], note } }));

  const handleConfirm = (actualTotal: number) => {
    const outcomes: Record<string, { fulfilment: Fulfilment; substituteNote?: string }> = {};
    let carriedCount = 0;
    for (const line of order.lines) {
      const entry = checkin[line.id];
      if (!entry || entry.state === 'received') continue; // received is the default
      outcomes[line.id] = {
        fulfilment: entry.state,
        substituteNote:
          entry.state === 'substituted' && entry.note.trim() ? entry.note.trim() : undefined,
      };
      if (entry.state === 'unavailable') carriedCount += 1;
    }

    const estimated = order.estimatedTotal ?? orderEstimatedTotal(order, byId);
    const variance = actualTotal - estimated;

    setConfirmOpen(false);
    onDelivered({ variance: Math.abs(variance), over: variance > 0, carriedCount });
    receiveOrder(outcomes, actualTotal);
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8" style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
        <h1 className="text-3xl font-bold mb-2 theme-text-primary">Delivery check-in</h1>
        <p className="theme-text-muted">Confirm what turned up on Friday.</p>
      </div>

      {/* Placed banner */}
      <div
        className="mb-8"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '100ms', opacity: 0 }}
      >
        <StatusCard variant="emerald" className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-sm theme-text-secondary">
            Order placed {order.placedAt ? formatShortDate(order.placedAt) : 'this week'} — delivering
            Fri {formatShortDate(order.deliveryDate)}
          </p>
        </StatusCard>
      </div>

      {/* Check-in */}
      <section
        className="mb-8"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '200ms', opacity: 0 }}
      >
        <h2 className="text-xl font-semibold mb-4 theme-text-primary">Did everything arrive?</h2>
        <div className="space-y-2">
          {order.lines.map((line, i) => (
            <DeliveryLineRow
              key={line.id}
              line={line}
              byId={byId}
              state={checkin[line.id]?.state ?? 'received'}
              note={checkin[line.id]?.note ?? ''}
              onState={(state) => setState(line.id, state)}
              onNote={(note) => setNote(line.id, note)}
              delayMs={200 + Math.min(i, 8) * 40}
            />
          ))}
        </div>
      </section>

      <div
        className="flex justify-end"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '300ms', opacity: 0 }}
      >
        <SuccessButton type="button" onClick={() => setConfirmOpen(true)}>
          <PackageCheck className="w-4 h-4" />
          Confirm delivery
        </SuccessButton>
      </div>

      <MoneyModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm delivery"
        icon={<PackageCheck className="w-7 h-7" />}
        label="Receipt total"
        confirmLabel="Confirm delivery"
        initialValue={order.estimatedTotal}
        onConfirm={handleConfirm}
      />
    </>
  );
}

export default PlacedOrderView;
