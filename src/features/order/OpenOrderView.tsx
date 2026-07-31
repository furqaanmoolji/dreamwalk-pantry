import { useMemo, useState } from 'react';
import { Plus, ShoppingCart } from 'lucide-react';
import { Card, EmptyState, GhostButton, PrimaryButton, TextInput } from '../../components/ui';
import type { Item, Order } from '../../lib/types';
import { usePantryStore } from '../../lib/store';
import { CopyListButton } from './CopyListButton';
import { MoneyModal } from './MoneyModal';
import { OpenLineRow } from './OpenLineRow';
import { formatMoney, formatShortDate, itemsById, orderEstimatedTotal } from './orderLines';

interface OpenOrderViewProps {
  order: Order;
  items: Item[];
}

/** The order while it's still open: edit lines, then place it. */
export function OpenOrderView({ order, items }: OpenOrderViewProps) {
  const updateLineQty = usePantryStore((s) => s.updateLineQty);
  const addManualLine = usePantryStore((s) => s.addManualLine);
  const placeOrder = usePantryStore((s) => s.placeOrder);

  const [draft, setDraft] = useState('');
  const [placeOpen, setPlaceOpen] = useState(false);

  const byId = useMemo(() => itemsById(items), [items]);
  const estimatedTotal = orderEstimatedTotal(order, byId);

  const handleAdd = () => {
    const text = draft.trim();
    if (!text) return;
    addManualLine(text);
    setDraft('');
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8" style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
        <h1 className="text-3xl font-bold mb-2 theme-text-primary">
          This week&apos;s order — closes Wed 1pm
        </h1>
        <p className="theme-text-muted">Delivering Fri {formatShortDate(order.deliveryDate)}</p>
      </div>

      {/* Lines */}
      <section
        className="mb-6"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '100ms', opacity: 0 }}
      >
        {order.lines.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart />}
            title="This order is empty"
            description="Add something below to get started."
          />
        ) : (
          <div className="space-y-2">
            {order.lines.map((line, i) => (
              <OpenLineRow
                key={line.id}
                line={line}
                byId={byId}
                onQty={updateLineQty}
                delayMs={100 + Math.min(i, 8) * 40}
              />
            ))}
          </div>
        )}
      </section>

      {/* Add a line */}
      <div
        className="mb-8 flex items-center gap-3"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '200ms', opacity: 0 }}
      >
        <TextInput
          value={draft}
          placeholder="Add something else (e.g. Oat milk)"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
          }}
        />
        <GhostButton type="button" onClick={handleAdd} disabled={!draft.trim()} className="shrink-0">
          <Plus className="w-4 h-4" />
          Add
        </GhostButton>
      </div>

      {/* Summary + place */}
      <Card style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '300ms', opacity: 0 }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm theme-text-muted mb-1">Estimated total</p>
            <p className="text-4xl font-bold tabular-nums theme-text-primary">
              {formatMoney(estimatedTotal)}
            </p>
            <p className="text-sm theme-text-muted mt-3 max-w-md">
              Place this on coles.com.au in another tab — use the links or copy the list.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CopyListButton lines={order.lines} items={items} />
            <PrimaryButton type="button" onClick={() => setPlaceOpen(true)}>
              <ShoppingCart className="w-4 h-4" />
              Mark as placed
            </PrimaryButton>
          </div>
        </div>
      </Card>

      <MoneyModal
        open={placeOpen}
        onClose={() => setPlaceOpen(false)}
        title="Mark as placed"
        icon={<ShoppingCart className="w-7 h-7" />}
        label="Coles order total"
        confirmLabel="Mark as placed"
        initialValue={estimatedTotal}
        onConfirm={(total) => {
          placeOrder(total);
          setPlaceOpen(false);
        }}
      />
    </>
  );
}

export default OpenOrderView;
