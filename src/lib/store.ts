import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type {
  Device,
  DeviceEvent,
  DeviceStatus,
  Fulfilment,
  Item,
  Order,
  OrderLine,
  PantryRequest,
  QtyAdvice,
  Staff,
  StockEvent,
  Urgency,
} from './types';
import { buildSeed } from './seed';
import { cutoffFor, nextFridayAfter } from './dates';

const STORAGE_KEY = 'pantry-demo-v1';

export interface PantryState {
  staff: Staff[];
  items: Item[];
  stockEvents: StockEvent[];
  requests: PantryRequest[];
  orders: Order[]; // newest first; orders[0] is always the current one
  devices: Device[];
  deviceEvents: DeviceEvent[]; // append-only log
  identityStaffId: string | null;

  // identity
  identify: (staffId: string) => void;
  clearIdentity: () => void;

  // kitchen actions (all use the identified staff's firstName; no-op if no identity)
  reportLow: (itemId: string) => void; // stockState='low' + running_low event
  reportOut: (itemId: string) => void; // stockState='out' + took_last_one event
  addRequest: (r: { itemId?: string; freeText?: string; urgency: Urgency; note?: string }) => void;

  // order actions
  updateLineQty: (lineId: string, qty: number) => void; // qty 0 removes the line
  addManualLine: (text: string) => void;
  placeOrder: (estimatedTotal: number) => void; // status open→placed; DOES NOT touch stock
  receiveOrder: (
    outcomes: Record<string, { fulfilment: Fulfilment; substituteNote?: string }>,
    actualTotal: number,
  ) => void;

  // device actions — self-serve (use identityStaff(s).firstName as byName; NO-OP if no identity):
  takeDevice: (deviceId: string, opts?: { note?: string }) => void;
  returnDevice: (deviceId: string, opts?: { note?: string }) => void;
  // device actions — custodian/admin (no identity requirement):
  addDevice: (name: string, note?: string) => void;
  editDevice: (id: string, patch: { name?: string; note?: string }) => void;
  retireDevice: (id: string) => void; // sets isActive=false (soft; keep history)
  deleteDeviceEvent: (eventId: string) => void; // custodian correction

  resetDemo: () => void;
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function genId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// In non-browser environments (e.g. vitest) there is no localStorage; fall back
// to a no-op so persist stays quiet and the store still works.
const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function identityStaff(s: PantryState): Staff | null {
  if (!s.identityStaffId) return null;
  return s.staff.find((st) => st.id === s.identityStaffId) ?? null;
}

// --------------------------------------------------------------------------
// Store
// --------------------------------------------------------------------------

export const usePantryStore = create<PantryState>()(
  persist(
    (set, get) => ({
      ...buildSeed(),

      identify: (staffId) => set({ identityStaffId: staffId }),
      clearIdentity: () => set({ identityStaffId: null }),

      reportLow: (itemId) => {
        const staff = identityStaff(get());
        if (!staff) return;
        const now = new Date().toISOString();
        set((s) => ({
          items: s.items.map((i) => (i.id === itemId ? { ...i, stockState: 'low' } : i)),
          stockEvents: [
            ...s.stockEvents,
            { id: genId(), itemId, reportedByName: staff.firstName, eventType: 'running_low', createdAt: now },
          ],
        }));
      },

      reportOut: (itemId) => {
        const staff = identityStaff(get());
        if (!staff) return;
        const now = new Date().toISOString();
        set((s) => ({
          items: s.items.map((i) => (i.id === itemId ? { ...i, stockState: 'out' } : i)),
          stockEvents: [
            ...s.stockEvents,
            { id: genId(), itemId, reportedByName: staff.firstName, eventType: 'took_last_one', createdAt: now },
          ],
        }));
      },

      addRequest: (r) => {
        const staff = identityStaff(get());
        if (!staff) return;
        const now = new Date().toISOString();
        set((s) => {
          const request: PantryRequest = {
            id: genId(),
            itemId: r.itemId,
            freeText: r.freeText,
            requestedByName: staff.firstName,
            urgency: r.urgency,
            note: r.note,
            status: 'open',
            createdAt: now,
          };

          const orders = s.orders.slice();
          const current: Order = { ...orders[0], lines: orders[0].lines.slice() };

          if (r.itemId) {
            const alreadyOnOrder = current.lines.some((l) => l.itemId === r.itemId);
            if (!alreadyOnOrder) {
              const item = s.items.find((i) => i.id === r.itemId);
              current.lines.push({
                id: genId(),
                itemId: r.itemId,
                source: 'request',
                qtyOrdered: 1,
                estimatedUnitPrice: item?.estimatedUnitPrice,
                fulfilment: 'pending',
              });
            }
          } else if (r.freeText) {
            current.lines.push({
              id: genId(),
              freeText: r.freeText,
              source: 'request',
              qtyOrdered: 1,
              fulfilment: 'pending',
            });
          }

          orders[0] = current;
          return { requests: [...s.requests, request], orders };
        });
      },

      updateLineQty: (lineId, qty) => {
        set((s) => {
          const orders = s.orders.slice();
          const current: Order = { ...orders[0], lines: orders[0].lines.slice() };
          if (qty <= 0) {
            current.lines = current.lines.filter((l) => l.id !== lineId);
          } else {
            current.lines = current.lines.map((l) => (l.id === lineId ? { ...l, qtyOrdered: qty } : l));
          }
          orders[0] = current;
          return { orders };
        });
      },

      addManualLine: (text) => {
        set((s) => {
          const orders = s.orders.slice();
          const current: Order = { ...orders[0], lines: orders[0].lines.slice() };
          current.lines.push({
            id: genId(),
            freeText: text,
            source: 'manual',
            qtyOrdered: 1,
            fulfilment: 'pending',
          });
          orders[0] = current;
          return { orders };
        });
      },

      placeOrder: (estimatedTotal) => {
        set((s) => {
          const orders = s.orders.slice();
          orders[0] = {
            ...orders[0],
            status: 'placed',
            placedAt: new Date().toISOString(),
            estimatedTotal,
          };
          return { orders }; // deliberately does NOT touch any item stockState
        });
      },

      receiveOrder: (outcomes, actualTotal) => {
        set((s) => {
          const reporter = identityStaff(s)?.firstName ?? 'Nat';
          const now = new Date().toISOString();
          const orders = s.orders.slice();

          // 1. Current order → delivered, apply each line's fulfilment.
          const deliveredLines: OrderLine[] = orders[0].lines.map((l) => {
            const outcome = outcomes[l.id];
            return {
              ...l,
              fulfilment: outcome?.fulfilment ?? 'received',
              substituteNote: outcome?.substituteNote ?? l.substituteNote,
            };
          });
          const delivered: Order = {
            ...orders[0],
            status: 'delivered',
            deliveredAt: now,
            actualTotal,
            lines: deliveredLines,
          };

          // 2. Received/substituted lines → item stock 'ok' + restocked event.
          let items = s.items.slice();
          const newEvents: StockEvent[] = [];
          const receivedItemIds = new Set<string>();
          for (const l of deliveredLines) {
            if (!l.itemId) continue;
            if (l.fulfilment === 'received' || l.fulfilment === 'substituted') {
              receivedItemIds.add(l.itemId);
              items = items.map((i) => (i.id === l.itemId ? { ...i, stockState: 'ok' } : i));
              newEvents.push({
                id: genId(),
                itemId: l.itemId,
                reportedByName: reporter,
                eventType: 'restocked',
                createdAt: now,
              });
            }
          }

          // 3. Open requests for received items → fulfilled.
          const requests = s.requests.map((r) =>
            r.status === 'open' && r.itemId && receivedItemIds.has(r.itemId)
              ? { ...r, status: 'fulfilled' as const }
              : r,
          );

          // 4. Unavailable lines carry over onto the next order (stock untouched).
          const carried: OrderLine[] = deliveredLines
            .filter((l) => l.fulfilment === 'unavailable')
            .map((l) => ({
              id: genId(),
              itemId: l.itemId,
              freeText: l.freeText,
              source: 'carried_over',
              qtyOrdered: l.qtyOrdered,
              estimatedUnitPrice: l.estimatedUnitPrice,
              fulfilment: 'pending',
            }));

          // 5. Build the next open order for the following Friday.
          const nextDelivery = nextFridayAfter(new Date(delivered.deliveryDate));
          const nextId = genId();
          const stapleLines: OrderLine[] = items
            .filter((i) => i.isStaple && i.isActive)
            .map((i) => ({
              id: genId(),
              itemId: i.id,
              source: 'staple',
              qtyOrdered: i.defaultQty,
              estimatedUnitPrice: i.estimatedUnitPrice,
              fulfilment: 'pending',
            }));
          const nextOrder: Order = {
            id: nextId,
            status: 'open',
            deliveryDate: nextDelivery.toISOString(),
            cutoffAt: cutoffFor(nextDelivery).toISOString(),
            lines: [...stapleLines, ...carried],
          };

          orders[0] = delivered;
          return {
            items,
            stockEvents: [...s.stockEvents, ...newEvents],
            requests,
            orders: [nextOrder, ...orders],
          };
        });
      },

      takeDevice: (deviceId, opts) => {
        const staff = identityStaff(get());
        if (!staff) return;
        const now = new Date().toISOString();
        set((s) => {
          // A take of an already-out device is a hand-to-hand handoff.
          const handoffFromName = deviceStatus(s, deviceId) === 'out'
            ? currentHolder(s, deviceId) ?? undefined
            : undefined;
          const event: DeviceEvent = {
            id: genId(),
            deviceId,
            type: 'take',
            staffId: staff.id,
            byName: staff.firstName,
            handoffFromName,
            note: opts?.note,
            createdAt: now,
          };
          return { deviceEvents: [...s.deviceEvents, event] };
        });
      },

      returnDevice: (deviceId, opts) => {
        const staff = identityStaff(get());
        if (!staff) return;
        const now = new Date().toISOString();
        set((s) => ({
          deviceEvents: [
            ...s.deviceEvents,
            {
              id: genId(),
              deviceId,
              type: 'return',
              staffId: staff.id,
              byName: staff.firstName,
              note: opts?.note,
              createdAt: now,
            },
          ],
        }));
      },

      addDevice: (name, note) => {
        set((s) => ({
          devices: [...s.devices, { id: genId(), name, note, isActive: true }],
        }));
      },

      editDevice: (id, patch) => {
        set((s) => ({
          devices: s.devices.map((d) =>
            d.id === id
              ? {
                  ...d,
                  ...(patch.name !== undefined ? { name: patch.name } : {}),
                  ...(patch.note !== undefined ? { note: patch.note } : {}),
                }
              : d,
          ),
        }));
      },

      retireDevice: (id) => {
        set((s) => ({
          devices: s.devices.map((d) => (d.id === id ? { ...d, isActive: false } : d)),
        }));
      },

      deleteDeviceEvent: (eventId) => {
        set((s) => ({
          deviceEvents: s.deviceEvents.filter((e) => e.id !== eventId),
        }));
      },

      resetDemo: () => {
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // storage unavailable (e.g. tests) — nothing to clear
          }
        }
        set(() => buildSeed());
      },
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      // v1→v2 added the Devices section. Testers already have persisted v1 state
      // with no `devices`/`deviceEvents`; seed those in from a fresh seed so the
      // Devices section renders instead of being empty/broken. All existing
      // grocery state (staff/items/orders/etc.) is preserved untouched.
      migrate: (persisted, version) => {
        const state = persisted as Partial<PantryState> | undefined;
        if (!state) return buildSeed() as unknown as PantryState;
        if (version < 2 || !state.devices || !state.deviceEvents) {
          const seed = buildSeed();
          return {
            ...state,
            devices: state.devices ?? seed.devices,
            deviceEvents: state.deviceEvents ?? seed.deviceEvents,
          } as PantryState;
        }
        return state as PantryState;
      },
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.localStorage : noopStorage,
      ),
    },
  ),
);

// --------------------------------------------------------------------------
// Pure selectors (exported so they're testable without React)
// --------------------------------------------------------------------------

export const currentOrder = (s: PantryState): Order => s.orders[0];

export const openRequests = (s: PantryState): PantryRequest[] =>
  s.requests.filter((r) => r.status === 'open');

export const requestCountByItem = (
  s: PantryState,
): Record<string, { count: number; names: string[] }> => {
  const out: Record<string, { count: number; names: string[] }> = {};
  for (const r of s.requests) {
    if (r.status !== 'open' || !r.itemId) continue;
    const entry = out[r.itemId] ?? { count: 0, names: [] };
    entry.count += 1;
    if (!entry.names.includes(r.requestedByName)) entry.names.push(r.requestedByName);
    out[r.itemId] = entry;
  }
  return out;
};

export const qtyAdvice = (s: PantryState): QtyAdvice[] => {
  const delivered = s.orders.filter((o) => o.status === 'delivered');
  const ofWeeks = delivered.length;
  const advice: QtyAdvice[] = [];

  for (const item of s.items) {
    if (!item.isStaple || !item.isActive) continue;

    let ranOutWeeks = 0;
    for (const o of delivered) {
      const deliveryTs = new Date(o.deliveryDate).getTime();
      const weekStart = deliveryTs - 7 * 24 * 60 * 60 * 1000;
      const ranOut = s.stockEvents.some((e) => {
        if (e.itemId !== item.id || e.eventType !== 'took_last_one') return false;
        const ts = new Date(e.createdAt).getTime();
        return ts > weekStart && ts <= deliveryTs;
      });
      if (ranOut) ranOutWeeks += 1;
    }

    if (ranOutWeeks >= 3) {
      advice.push({
        itemId: item.id,
        ranOutWeeks,
        ofWeeks,
        currentQty: item.defaultQty,
        suggestedQty: item.defaultQty + 1,
      });
    }
  }

  return advice;
};

export const spendByMonth = (
  s: PantryState,
): { month: string; estimated: number; actual: number }[] => {
  const map = new Map<string, { estimated: number; actual: number }>();
  for (const o of s.orders) {
    if (o.status !== 'delivered') continue;
    const month = o.deliveryDate.slice(0, 7); // YYYY-MM
    const cur = map.get(month) ?? { estimated: 0, actual: 0 };
    cur.estimated += o.estimatedTotal ?? 0;
    cur.actual += o.actualTotal ?? 0;
    map.set(month, cur);
  }
  return [...map.entries()]
    .map(([month, v]) => ({ month, estimated: v.estimated, actual: v.actual }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

// --------------------------------------------------------------------------
// Device selectors — status is ALWAYS derived from the event log, never stored.
// --------------------------------------------------------------------------

/** The device's events, oldest-first (stable), for status derivation. */
function deviceEventsOldestFirst(s: PantryState, deviceId: string): DeviceEvent[] {
  return s.deviceEvents
    .filter((e) => e.deviceId === deviceId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** The most recent event for a device, or null when it has none. */
function latestDeviceEvent(s: PantryState, deviceId: string): DeviceEvent | null {
  const events = deviceEventsOldestFirst(s, deviceId);
  return events.length ? events[events.length - 1] : null;
}

/** 'out' when the latest event is a take, else 'in' (return or no events). */
export const deviceStatus = (s: PantryState, deviceId: string): DeviceStatus =>
  latestDeviceEvent(s, deviceId)?.type === 'take' ? 'out' : 'in';

/** byName of the open 'take' (device currently out), else null. */
export const currentHolder = (s: PantryState, deviceId: string): string | null => {
  const latest = latestDeviceEvent(s, deviceId);
  return latest?.type === 'take' ? latest.byName : null;
};

/** ISO createdAt of the open take (device currently out), else null. */
export const deviceHeldSince = (s: PantryState, deviceId: string): string | null => {
  const latest = latestDeviceEvent(s, deviceId);
  return latest?.type === 'take' ? latest.createdAt : null;
};

/** Full history for a device, newest-first. */
export const deviceHistory = (s: PantryState, deviceId: string): DeviceEvent[] =>
  deviceEventsOldestFirst(s, deviceId).reverse();

/** Active (non-retired) devices, in stable seed order. */
export const activeDevices = (s: PantryState): Device[] =>
  s.devices.filter((d) => d.isActive);

/** How many active devices are currently out. */
export const devicesOutCount = (s: PantryState): number =>
  activeDevices(s).filter((d) => deviceStatus(s, d.id) === 'out').length;
