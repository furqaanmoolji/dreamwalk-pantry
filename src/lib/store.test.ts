import { beforeEach, describe, expect, it } from 'vitest';
import {
  currentOrder,
  openRequests,
  qtyAdvice,
  usePantryStore,
} from './store';
import type { Fulfilment } from './types';

// Reset to the exact seed before every test so cases don't bleed into each other.
beforeEach(() => {
  usePantryStore.getState().resetDemo();
});

describe('receiveOrder', () => {
  it('marks received items ok, leaves unavailable stock untouched, and carries them over', () => {
    const before = usePantryStore.getState();
    const order = currentOrder(before);

    // The current order has a sparkling-water staple line whose item is 'out'.
    const sparklingLine = order.lines.find((l) => l.itemId === 'item-sparkling-water')!;
    const milkLine = order.lines.find((l) => l.itemId === 'item-milk')!;
    expect(before.items.find((i) => i.id === 'item-sparkling-water')!.stockState).toBe('out');

    // Milk received, sparkling water unavailable.
    const outcomes: Record<string, { fulfilment: Fulfilment; substituteNote?: string }> = {
      [milkLine.id]: { fulfilment: 'received' },
      [sparklingLine.id]: { fulfilment: 'unavailable' },
    };
    usePantryStore.getState().receiveOrder(outcomes, 70.25);

    const after = usePantryStore.getState();

    // Milk restocked to ok.
    expect(after.items.find((i) => i.id === 'item-milk')!.stockState).toBe('ok');
    // Sparkling water NOT reset — still out.
    expect(after.items.find((i) => i.id === 'item-sparkling-water')!.stockState).toBe('out');

    // The delivered order is now recorded with actualTotal.
    const deliveredOrder = after.orders.find((o) => o.id === order.id)!;
    expect(deliveredOrder.status).toBe('delivered');
    expect(deliveredOrder.actualTotal).toBe(70.25);

    // A brand-new open order is the current one, carrying the unavailable item.
    const next = currentOrder(after);
    expect(next.status).toBe('open');
    expect(next.id).not.toBe(order.id);
    const carried = next.lines.find(
      (l) => l.itemId === 'item-sparkling-water' && l.source === 'carried_over',
    );
    expect(carried).toBeDefined();
  });

  it('fulfils open requests for received items and pre-fills the next order with all staples at defaultQty on next-Friday dates', () => {
    const before = usePantryStore.getState();
    const order = currentOrder(before);

    // Dan's open request is for sparkling water; receive that line.
    expect(openRequests(before).some((r) => r.itemId === 'item-sparkling-water')).toBe(true);
    const sparklingLine = order.lines.find((l) => l.itemId === 'item-sparkling-water')!;

    usePantryStore.getState().receiveOrder(
      { [sparklingLine.id]: { fulfilment: 'received' } },
      65,
    );

    const after = usePantryStore.getState();

    // The sparkling-water request is now fulfilled.
    expect(after.requests.find((r) => r.id === 'req-sparkling')!.status).toBe('fulfilled');

    // Next order pre-filled with every active staple at defaultQty.
    const next = currentOrder(after);
    const activeStaples = after.items.filter((i) => i.isStaple && i.isActive);
    for (const staple of activeStaples) {
      const line = next.lines.find((l) => l.itemId === staple.id && l.source === 'staple');
      expect(line).toBeDefined();
      expect(line!.qtyOrdered).toBe(staple.defaultQty);
    }

    // Delivery is a Friday strictly after the delivered order; cutoff is the
    // Wednesday 13:00 before it.
    const delivery = new Date(next.deliveryDate);
    const cutoff = new Date(next.cutoffAt);
    expect(delivery.getDay()).toBe(5); // Friday
    expect(new Date(next.deliveryDate).getTime()).toBeGreaterThan(
      new Date(order.deliveryDate).getTime(),
    );
    expect(cutoff.getDay()).toBe(3); // Wednesday
    expect(cutoff.getHours()).toBe(13);
  });
});

describe('placeOrder', () => {
  it('never mutates any item stockState', () => {
    const before = usePantryStore.getState();
    const stockBefore = before.items.map((i) => `${i.id}:${i.stockState}`).join(',');

    usePantryStore.getState().placeOrder(72.4);

    const after = usePantryStore.getState();
    const stockAfter = after.items.map((i) => `${i.id}:${i.stockState}`).join(',');

    expect(stockAfter).toBe(stockBefore);
    expect(currentOrder(after).status).toBe('placed');
    expect(currentOrder(after).estimatedTotal).toBe(72.4);
  });
});

describe('qtyAdvice', () => {
  it('suggests bumping protein milk from 3 to 4 based on seeded history', () => {
    const advice = qtyAdvice(usePantryStore.getState());
    const proteinMilk = advice.find((a) => a.itemId === 'item-protein-milk');
    expect(proteinMilk).toBeDefined();
    expect(proteinMilk!.currentQty).toBe(3);
    expect(proteinMilk!.suggestedQty).toBe(4);
    expect(proteinMilk!.ranOutWeeks).toBeGreaterThanOrEqual(3);
  });
});
