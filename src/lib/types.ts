// ==========================================================================
// FROZEN DOMAIN CONTRACT — later agents import these exact names/signatures.
// Do not rename or change shapes without coordinating across all screens.
// ==========================================================================

export type StockState = 'ok' | 'low' | 'out';
export type Urgency = 'nice_to_have' | 'needed_soon' | 'out_now';
export type RequestStatus = 'open' | 'fulfilled' | 'declined';
export type OrderStatus = 'open' | 'placed' | 'delivered';
export type LineSource = 'staple' | 'request' | 'carried_over' | 'manual';
export type Fulfilment = 'pending' | 'received' | 'substituted' | 'unavailable';
export type StockEventType = 'running_low' | 'took_last_one' | 'restocked';

export interface Staff {
  id: string;
  firstName: string;
  isAdmin: boolean;
  sortOrder: number;
}

export interface Item {
  id: string;
  name: string;
  packSize?: string;
  isStaple: boolean;
  defaultQty: number;
  stockState: StockState;
  estimatedUnitPrice?: number;
  colesSearchTerm?: string;
  forStaffName?: string;
  isActive: boolean;
}

export interface StockEvent {
  id: string;
  itemId: string;
  reportedByName: string;
  eventType: StockEventType;
  createdAt: string; // ISO
}

export interface PantryRequest {
  id: string;
  itemId?: string;
  freeText?: string;
  requestedByName: string;
  urgency: Urgency;
  note?: string;
  status: RequestStatus;
  createdAt: string;
}

export interface OrderLine {
  id: string;
  itemId?: string;
  freeText?: string;
  source: LineSource;
  qtyOrdered: number;
  estimatedUnitPrice?: number;
  fulfilment: Fulfilment;
  substituteNote?: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  deliveryDate: string; // ISO date of the Friday
  cutoffAt: string; // ISO datetime, the Wednesday 13:00 before deliveryDate
  placedAt?: string;
  deliveredAt?: string;
  estimatedTotal?: number;
  actualTotal?: number;
  lines: OrderLine[];
}

export interface QtyAdvice {
  itemId: string;
  ranOutWeeks: number;
  ofWeeks: number;
  currentQty: number;
  suggestedQty: number;
}

// --------------------------------------------------------------------------
// Devices — sign-out board (additive; mirrors the office whiteboard).
// --------------------------------------------------------------------------

export type DeviceStatus = 'in' | 'out';
export type DeviceEventType = 'take' | 'return';

export interface Device {
  id: string;
  name: string;
  note?: string;
  isActive: boolean;
}

export interface DeviceEvent {
  id: string;
  deviceId: string;
  type: DeviceEventType;
  staffId?: string;
  byName: string; // who did it, denormalised (survives staff edits)
  handoffFromName?: string; // set on a 'take' of a device that was already out
  note?: string;
  createdAt: string; // ISO
}
