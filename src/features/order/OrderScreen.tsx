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
    <>
      {success && (
        <div className="mb-6" style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
          <StatusCard variant={success.over ? 'rose' : 'emerald'} className="flex items-start gap-3">
            <PartyPopper
              className={`w-5 h-5 shrink-0 ${success.over ? 'text-[#c70a4d]' : 'text-[#12796c]'}`}
            />
            <p className="text-sm text-[rgba(27,39,66,0.7)] flex-1">
              Delivery checked in — variance{' '}
              <span
                className={`font-semibold tabular-nums ${
                  success.over ? 'text-[#c70a4d]' : 'text-[#12796c]'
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
              className="p-1 rounded-lg text-[rgba(27,39,66,0.45)] hover:text-[#1b2742] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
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
    </>
  );
}
