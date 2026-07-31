import type {
  Device,
  DeviceEvent,
  Item,
  Order,
  OrderLine,
  PantryRequest,
  Staff,
  StockEvent,
  StockState,
} from './types';
import { addDays, cutoffFor, lastFridayBefore, nextFridayAfter } from './dates';

// ==========================================================================
// Demo seed. Everything is computed relative to `new Date()` at seed time so
// the prototype never goes stale. Melbourne agency: groceries from Coles,
// delivered every Friday; Nat (office manager) places the order Wed ~1pm.
// ==========================================================================

export interface SeedState {
  staff: Staff[];
  items: Item[];
  stockEvents: StockEvent[];
  requests: PantryRequest[];
  orders: Order[];
  devices: Device[];
  deviceEvents: DeviceEvent[];
  identityStaffId: string | null;
}

// The 11 real devices from the office sign-out board, in board order.
const DEVICES: Device[] = [
  { id: 'device-samsung-11-tablet', name: 'Samsung 11 Tablet', isActive: true },
  { id: 'device-ipad', name: 'iPad', isActive: true },
  { id: 'device-ipad-2', name: 'iPad 2', isActive: true },
  { id: 'device-apple-watch', name: 'Apple Watch', isActive: true },
  { id: 'device-samsung-a53', name: 'Samsung A53', isActive: true },
  { id: 'device-pixel-8a', name: 'Google Pixel 8a', isActive: true },
  { id: 'device-samsung-s20', name: 'Samsung S20', isActive: true },
  { id: 'device-samsung-a10s', name: 'Samsung A10S', isActive: true },
  { id: 'device-pixel-6a', name: 'Google Pixel 6A', isActive: true },
  { id: 'device-pixel-2xl', name: 'Google Pixel 2XL', isActive: true },
  { id: 'device-iphone-xs-max', name: 'iPhone XS Max', note: 'RED', isActive: true },
];

/**
 * Seed the sign-out log. Dates are relative to `today` so the demo never
 * goes stale. Exactly three devices end up currently `out`:
 *   - Samsung 11 Tablet: taken by Elen, handed off to Hair (no return) → out (Hair)
 *   - Google Pixel 8a:   taken by Brodie → out (Brodie)
 *   - iPhone XS Max:     taken by Bryce → out (Bryce)
 * Plus two returned trails (iPad, Apple Watch) for history realism.
 */
function buildDeviceEvents(today: Date): DeviceEvent[] {
  return [
    // Samsung 11 Tablet — Elen took it, then handed off to Hair (still out).
    {
      id: 'devt-tablet-take-elen',
      deviceId: 'device-samsung-11-tablet',
      type: 'take',
      byName: 'Elen',
      createdAt: addDays(today, -10).toISOString(),
    },
    {
      id: 'devt-tablet-take-hair',
      deviceId: 'device-samsung-11-tablet',
      type: 'take',
      byName: 'Hair',
      handoffFromName: 'Elen',
      createdAt: addDays(today, -3).toISOString(),
    },
    // Google Pixel 8a — Brodie has it out.
    {
      id: 'devt-pixel8a-take-brodie',
      deviceId: 'device-pixel-8a',
      type: 'take',
      staffId: 'staff-brodie',
      byName: 'Brodie',
      createdAt: addDays(today, -2).toISOString(),
    },
    // iPhone XS Max — Bryce has it out.
    {
      id: 'devt-iphone-take-bryce',
      deviceId: 'device-iphone-xs-max',
      type: 'take',
      staffId: 'staff-bryce',
      byName: 'Bryce',
      createdAt: addDays(today, -5).toISOString(),
    },
    // iPad — James took it and returned it (now in).
    {
      id: 'devt-ipad-take-james',
      deviceId: 'device-ipad',
      type: 'take',
      staffId: 'staff-james',
      byName: 'James',
      createdAt: addDays(today, -8).toISOString(),
    },
    {
      id: 'devt-ipad-return-james',
      deviceId: 'device-ipad',
      type: 'return',
      staffId: 'staff-james',
      byName: 'James',
      createdAt: addDays(today, -6).toISOString(),
    },
    // Apple Watch — Dan took it and returned it (now in).
    {
      id: 'devt-watch-take-dan',
      deviceId: 'device-apple-watch',
      type: 'take',
      staffId: 'staff-dan',
      byName: 'Dan',
      createdAt: addDays(today, -7).toISOString(),
    },
    {
      id: 'devt-watch-return-dan',
      deviceId: 'device-apple-watch',
      type: 'return',
      staffId: 'staff-dan',
      byName: 'Dan',
      createdAt: addDays(today, -4).toISOString(),
    },
  ];
}

const STAFF: Staff[] = [
  { id: 'staff-furqaan', firstName: 'Furqaan', isAdmin: false, sortOrder: 0 },
  { id: 'staff-nat', firstName: 'Nat', isAdmin: true, sortOrder: 1 },
  { id: 'staff-ruby', firstName: 'Ruby', isAdmin: false, sortOrder: 2 },
  { id: 'staff-brodie', firstName: 'Brodie', isAdmin: false, sortOrder: 3 },
  { id: 'staff-dan', firstName: 'Dan', isAdmin: false, sortOrder: 4 },
  { id: 'staff-james', firstName: 'James', isAdmin: false, sortOrder: 5 },
  { id: 'staff-sam', firstName: 'Sam', isAdmin: false, sortOrder: 6 },
  { id: 'staff-bryce', firstName: 'Bryce', isAdmin: false, sortOrder: 7 },
];

// The 10 real staples that go on every order.
interface StapleSeed {
  id: string;
  name: string;
  packSize?: string;
  defaultQty: number;
  estimatedUnitPrice: number;
  colesSearchTerm: string;
  forStaffName?: string;
  stockState: StockState;
}

const STAPLES: StapleSeed[] = [
  { id: 'item-milk', name: 'Milk 3L', packSize: '3L bottle', defaultQty: 1, estimatedUnitPrice: 4.5, colesSearchTerm: 'coles full cream milk 3l', stockState: 'ok' },
  { id: 'item-protein-milk', name: 'Protein milk', packSize: '750ml', defaultQty: 3, estimatedUnitPrice: 4.8, colesSearchTerm: 'oak protein milk chocolate', stockState: 'low' },
  { id: 'item-protein-yogurt', name: 'Protein yogurt', packSize: '170g tub', defaultQty: 2, estimatedUnitPrice: 6.5, colesSearchTerm: 'chobani high protein yogurt', stockState: 'ok' },
  { id: 'item-banana-bread', name: 'Banana bread', packSize: 'loaf', defaultQty: 1, estimatedUnitPrice: 5.0, colesSearchTerm: 'banana bread loaf', stockState: 'ok' },
  { id: 'item-celsius', name: 'Celsius', packSize: '355ml can', defaultQty: 2, estimatedUnitPrice: 3.5, colesSearchTerm: 'celsius energy drink', forStaffName: 'Brodie', stockState: 'ok' },
  { id: 'item-red-bull', name: 'Red Bull', packSize: '4 pack', defaultQty: 1, estimatedUnitPrice: 10.5, colesSearchTerm: 'red bull 4 pack', stockState: 'ok' },
  { id: 'item-lipton', name: 'Lipton iced tea', packSize: '500ml', defaultQty: 2, estimatedUnitPrice: 3.8, colesSearchTerm: 'lipton iced tea peach', stockState: 'ok' },
  { id: 'item-sparkling-water', name: 'Sparkling water', packSize: '1.25L', defaultQty: 2, estimatedUnitPrice: 3.2, colesSearchTerm: 'sparkling water 1.25l', stockState: 'out' },
  { id: 'item-boss-coffee', name: 'Suntory Boss coffee', packSize: '237ml can', defaultQty: 2, estimatedUnitPrice: 6.0, colesSearchTerm: 'suntory boss iced coffee', stockState: 'ok' },
  { id: 'item-deli-rocks', name: 'Chips — Deli Rocks', packSize: 'share bag', defaultQty: 2, estimatedUnitPrice: 4.0, colesSearchTerm: 'deli rocks chips', stockState: 'ok' },
];

function buildItems(): Item[] {
  return STAPLES.map((s) => ({
    id: s.id,
    name: s.name,
    packSize: s.packSize,
    isStaple: true,
    defaultQty: s.defaultQty,
    stockState: s.stockState,
    estimatedUnitPrice: s.estimatedUnitPrice,
    colesSearchTerm: s.colesSearchTerm,
    forStaffName: s.forStaffName,
    isActive: true,
  }));
}

/** Build one order line per active staple, snapshotting the current price. */
function stapleLines(orderId: string, items: Item[]): OrderLine[] {
  return items
    .filter((i) => i.isStaple && i.isActive)
    .map((i) => ({
      id: `${orderId}-${i.id}`,
      itemId: i.id,
      source: 'staple' as const,
      qtyOrdered: i.defaultQty,
      estimatedUnitPrice: i.estimatedUnitPrice,
      fulfilment: 'received' as const,
    }));
}

export function buildSeed(): SeedState {
  const today = new Date();
  const items = buildItems();

  // The four Fridays that have already been delivered (oldest first).
  const mostRecentPast = lastFridayBefore(today);
  const pastFridays: Date[] = [
    addDays(mostRecentPast, -21),
    addDays(mostRecentPast, -14),
    addDays(mostRecentPast, -7),
    mostRecentPast,
  ];

  // Hand-picked totals in the ~$55–75 range, estimated vs actual off by a few $.
  const totals: { estimated: number; actual: number }[] = [
    { estimated: 58.5, actual: 61.2 },
    { estimated: 64.0, actual: 62.4 },
    { estimated: 69.5, actual: 71.8 },
    { estimated: 66.0, actual: 67.3 },
  ];

  const deliveredOrders: Order[] = pastFridays.map((friday, i) => {
    const orderId = `order-past-${i}`;
    const cutoff = cutoffFor(friday);
    return {
      id: orderId,
      status: 'delivered',
      deliveryDate: friday.toISOString(),
      cutoffAt: cutoff.toISOString(),
      placedAt: cutoff.toISOString(),
      deliveredAt: friday.toISOString(),
      estimatedTotal: totals[i].estimated,
      actualTotal: totals[i].actual,
      lines: stapleLines(orderId, items),
    };
  });

  // Seeded stock events. Protein milk ran out (took_last_one) in the week
  // before delivery in 3 of the 4 weeks (weeks 0, 1, 3) → qtyAdvice bumps 3→4.
  const stockEvents: StockEvent[] = [];
  const runOutWeeks = [0, 1, 3];
  const runOutReporters = ['Furqaan', 'Sam', 'James'];
  runOutWeeks.forEach((weekIdx, n) => {
    stockEvents.push({
      id: `evt-pm-${weekIdx}`,
      itemId: 'item-protein-milk',
      reportedByName: runOutReporters[n],
      eventType: 'took_last_one',
      createdAt: addDays(pastFridays[weekIdx], -2).toISOString(),
    });
  });
  // A couple of scattered events for realism.
  stockEvents.push({
    id: 'evt-boss-low',
    itemId: 'item-boss-coffee',
    reportedByName: 'Ruby',
    eventType: 'running_low',
    createdAt: addDays(pastFridays[2], -1).toISOString(),
  });
  stockEvents.push({
    id: 'evt-sparkling-out',
    itemId: 'item-sparkling-water',
    reportedByName: 'Dan',
    eventType: 'took_last_one',
    createdAt: addDays(today, -1).toISOString(),
  });

  // The current, still-open order for the next Friday.
  const nextFriday = nextFridayAfter(today);
  const currentId = 'order-current';
  const currentCutoff = cutoffFor(nextFriday);
  const currentLines: OrderLine[] = items
    .filter((i) => i.isStaple && i.isActive)
    .map((i) => ({
      id: `${currentId}-${i.id}`,
      itemId: i.id,
      source: 'staple' as const,
      qtyOrdered: i.defaultQty,
      estimatedUnitPrice: i.estimatedUnitPrice,
      fulfilment: 'pending' as const,
    }));
  // Ruby's free-text "Tim Tams" request made it onto the current order.
  currentLines.push({
    id: `${currentId}-timtams`,
    freeText: 'Tim Tams',
    source: 'request',
    qtyOrdered: 1,
    fulfilment: 'pending',
  });

  const currentOrder: Order = {
    id: currentId,
    status: 'open',
    deliveryDate: nextFriday.toISOString(),
    cutoffAt: currentCutoff.toISOString(),
    lines: currentLines,
  };

  // orders newest first — orders[0] is always the current one.
  const orders: Order[] = [currentOrder, ...deliveredOrders.slice().reverse()];

  const requests: PantryRequest[] = [
    {
      id: 'req-timtams',
      freeText: 'Tim Tams',
      requestedByName: 'Ruby',
      urgency: 'needed_soon',
      status: 'open',
      createdAt: addDays(today, -1).toISOString(),
    },
    {
      id: 'req-sparkling',
      itemId: 'item-sparkling-water',
      requestedByName: 'Dan',
      urgency: 'out_now',
      note: 'Fridge is empty',
      status: 'open',
      createdAt: addDays(today, -1).toISOString(),
    },
  ];

  return {
    staff: STAFF.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    items,
    stockEvents,
    requests,
    orders,
    devices: DEVICES.map((d) => ({ ...d })),
    deviceEvents: buildDeviceEvents(today),
    identityStaffId: null,
  };
}
