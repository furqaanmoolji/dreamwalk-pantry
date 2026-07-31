import { useEffect, useState } from 'react';
import { PartyPopper, X } from 'lucide-react';
import { EmptyState, StatusCard } from '../../components/ui';
import { currentOrder, usePantryStore } from '../../lib/store';
import { OpenOrderView } from './OpenOrderView';
import { PlacedOrderView, type DeliverySummary } from './PlacedOrderView';
import { formatMoney } from './orderLines';

export default function OrderScreen() {
  const state = usePantryStore();
  const items = state.items;
  const order = currentOrder(state);

  const [success, setSuccess] = useState<DeliverySummary | null>(null);

  // The banner is transient — clear it after a while so it doesn't linger.
  useEffect(() => {
    if (!success) return;
    const t = window.setTimeout(() => setSuccess(null), 12000);
    return () => window.clearTimeout(t);
  }, [success]);

  return (
    <div className="min-h-full p-8">
      {success && (
        <div className="mb-6" style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
          <StatusCard variant={success.over ? 'rose' : 'emerald'} className="flex items-start gap-3">
            <PartyPopper
              className={`w-5 h-5 shrink-0 ${success.over ? 'text-rose-400' : 'text-emerald-400'}`}
            />
            <p className="text-sm theme-text-secondary flex-1">
              Delivery checked in — variance{' '}
              <span
                className={`font-semibold tabular-nums ${
                  success.over ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {formatMoney(success.variance)} {success.over ? 'over' : 'under'}
              </span>
              . Next week&apos;s order is already open
              {success.carriedCount > 0
                ? ` — ${success.carriedCount} carried-over item${
                    success.carriedCount === 1 ? '' : 's'
                  } added.`
                : '.'}
            </p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setSuccess(null)}
              className="p-1 rounded-lg theme-text-muted transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <X className="w-4 h-4" />
            </button>
          </StatusCard>
        </div>
      )}

      {order.status === 'open' && <OpenOrderView order={order} items={items} />}

      {order.status === 'placed' && (
        <PlacedOrderView order={order} items={items} onDelivered={setSuccess} />
      )}

      {order.status === 'delivered' && (
        <EmptyState
          icon={<PartyPopper />}
          title="All caught up"
          description="This order has been delivered. Next week's order will appear here."
        />
      )}
    </div>
  );
}
