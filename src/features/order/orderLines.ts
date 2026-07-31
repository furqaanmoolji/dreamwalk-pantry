import type { Item, LineSource, Order, OrderLine } from '../../lib/types';

// --------------------------------------------------------------------------
// Small, pure helpers shared by the Board and Order screens so the two views
// never disagree on how a line is labelled, priced or linked to Coles.
// --------------------------------------------------------------------------

export type ItemsById = Record<string, Item | undefined>;

export function itemsById(items: Item[]): ItemsById {
  const map: ItemsById = {};
  for (const i of items) map[i.id] = i;
  return map;
}

const moneyFmt = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

export function formatMoney(value: number): string {
  return moneyFmt.format(value);
}

/** e.g. "8 Aug" — used inside sentences that already say "Fri". */
export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

export function lineLabel(line: OrderLine, byId: ItemsById): string {
  if (line.itemId) return byId[line.itemId]?.name ?? line.freeText ?? 'Unknown item';
  return line.freeText ?? 'Unknown item';
}

export function lineUnitPrice(line: OrderLine, byId: ItemsById): number | undefined {
  if (line.estimatedUnitPrice != null) return line.estimatedUnitPrice;
  if (line.itemId) return byId[line.itemId]?.estimatedUnitPrice;
  return undefined;
}

export function lineTotal(line: OrderLine, byId: ItemsById): number {
  return (lineUnitPrice(line, byId) ?? 0) * line.qtyOrdered;
}

export function orderEstimatedTotal(order: Order, byId: ItemsById): number {
  return order.lines.reduce((sum, l) => sum + lineTotal(l, byId), 0);
}

/** The search term to hand to buildColesSearchUrl for a given line. */
export function colesTermFor(line: OrderLine, byId: ItemsById): string {
  if (line.itemId) {
    const item = byId[line.itemId];
    return item?.colesSearchTerm ?? item?.name ?? line.freeText ?? '';
  }
  return line.freeText ?? '';
}

export type BadgeTone = 'neutral' | 'request' | 'amber';

export function sourceBadge(source: LineSource): { label: string; tone: BadgeTone } {
  switch (source) {
    case 'staple':
      return { label: 'STAPLE', tone: 'neutral' };
    case 'request':
      return { label: 'REQUESTED', tone: 'request' };
    case 'carried_over':
      return { label: "DIDN'T ARRIVE LAST WEEK", tone: 'amber' };
    case 'manual':
      return { label: 'EXTRA', tone: 'neutral' };
  }
}
