// Order flow. Pure functions: each takes a State and returns a new State, or an error and the same State.
import { PRODUCTS, supplierById } from "./data.ts";
import type { Allocation, Offer } from "./engine.ts";
import { allocate, reallocate } from "./engine.ts";

export const STATUSES = ["Placed", "Confirmed", "In transit", "Delivered"] as const;
export type Status = (typeof STATUSES)[number] | "Cancelled";
export type FarmStatus = "Pending" | "Accepted" | "Declined";
export type Order = {
  id: string;
  buyerId: string;
  product: string; // product name, e.g. "Khalas dates"
  unit: string;
  qty: number;
  allocations: Allocation[];
  shortfall: number;
  status: Status;
  failed: string[]; // declined supplier ids
  farms: Record<string, FarmStatus>; // key = supplierId, every farm ever on the order
  events: { at: string; text: string }[];
};
export type State = { orders: Order[]; capacity: Record<string, number> };
export type Result = { state: State; error?: string; id?: string }; // error => state unchanged

export const isOpen = (o: Order) => o.status !== "Cancelled" && o.status !== "Delivered";

export const canConfirm = (o: Order) =>
  o.status === "Placed" && o.allocations.length > 0 && o.allocations.every((a) => o.farms[a.supplierId] === "Accepted");

// Free weekly capacity per product, minus open orders.
export function offers(state: State, product: string): Offer[] {
  return PRODUCTS.filter((p) => p.name === product).map((p) => {
    const used = state.orders
      .filter(isOpen)
      .flatMap((o) => o.allocations)
      .filter((a) => a.productId === p.id)
      .reduce((s, a) => s + a.qty, 0);
    return { product: p, supplier: supplierById(p.supplierId), available: Math.max(0, (state.capacity[p.id] ?? 0) - used) };
  });
}

const fail = (state: State, error: string): Result => ({ state, error });

// Apply fn to one order. fn returns an error string or the new order.
function update(state: State, id: string, fn: (o: Order) => string | Order): Result {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return fail(state, "Order not found.");
  const next = fn(o);
  if (typeof next === "string") return fail(state, next);
  return { state: { ...state, orders: state.orders.map((x) => (x.id === id ? next : x)) }, id };
}

const log = (o: Order, at: string, text: string) => [...o.events, { at, text }];

export function placeOrder(state: State, buyerId: string, product: string, qty: number, at: string): Result {
  if (!Number.isFinite(qty) || qty <= 0) return fail(state, "Quantity must be more than 0.");
  const p = PRODUCTS.find((x) => x.name === product);
  if (!p) return fail(state, "Unknown product.");
  const dup = state.orders.find((o) => isOpen(o) && o.buyerId === buyerId && o.product === product && o.qty === qty);
  if (dup) return fail(state, `Duplicate order: ${dup.id} is still open with the same buyer, product and quantity.`);
  const r = allocate(qty, offers(state, product));
  const o: Order = {
    id: `PO-${1001 + state.orders.length}`,
    buyerId, product, unit: p.unit, qty,
    allocations: r.allocations,
    shortfall: r.shortfall,
    status: "Placed",
    failed: [],
    farms: Object.fromEntries(r.allocations.map((a) => [a.supplierId, "Pending" as FarmStatus])),
    events: [{ at, text: `Order placed. Split across ${r.allocations.length} supplier(s)${r.shortfall ? `, ${r.shortfall} ${p.unit} short` : ""}.` }],
  };
  return { state: { ...state, orders: [...state.orders, o] }, id: o.id };
}

// Guard for accept and decline: order Placed, farm Pending.
const pendingFarm = (o: Order, supplierId: string) =>
  o.status !== "Placed" ? "Only a placed order can change."
  : o.farms[supplierId] !== "Pending" ? "This farm has no pending share on this order."
  : null;

export function acceptFarm(state: State, orderId: string, supplierId: string, at: string): Result {
  return update(state, orderId, (o) =>
    pendingFarm(o, supplierId) ?? {
      ...o,
      farms: { ...o.farms, [supplierId]: "Accepted" },
      events: log(o, at, `${supplierById(supplierId).name} accepted.`),
    });
}

export function declineFarm(state: State, orderId: string, supplierId: string, at: string): Result {
  return update(state, orderId, (o) => {
    const err = pendingFarm(o, supplierId);
    if (err) return err;
    // offers() counts this order's kept allocations as used, so no farm goes over capacity.
    const pool = offers(state, o.product).filter((x) => !o.failed.includes(x.supplier.id));
    // Copy: reallocate() changes kept allocation objects in place.
    const r = reallocate(o.allocations.map((a) => ({ ...a })), o.shortfall, supplierId, pool);
    const farms: Record<string, FarmStatus> = { ...o.farms, [supplierId]: "Declined" };
    for (const a of r.allocations) {
      const old = o.allocations.find((x) => x.supplierId === a.supplierId);
      if (!old || old.qty !== a.qty) farms[a.supplierId] = "Pending";
    }
    return {
      ...o,
      allocations: r.allocations,
      shortfall: r.shortfall,
      failed: [...o.failed, supplierId],
      farms,
      events: log(o, at, `${supplierById(supplierId).name} declined. ${r.moved} ${o.unit} reallocated${r.shortfall ? `, ${r.shortfall} ${o.unit} still short` : ""}.`),
    };
  });
}

export function confirmOrder(state: State, orderId: string, at: string): Result {
  return update(state, orderId, (o) =>
    o.status !== "Placed" ? "Only a placed order can change."
    : o.allocations.length === 0 ? "No farm can supply this order. Cancel it."
    : !canConfirm(o) ? "Wait until every farm accepts."
    : { ...o, status: "Confirmed", events: log(o, at, `Buyer confirmed${o.shortfall ? `, ${o.shortfall} ${o.unit} short` : ""}.`) });
}

export function cancelOrder(state: State, orderId: string, at: string): Result {
  return update(state, orderId, (o) =>
    o.status !== "Placed" ? "Only a placed order can change."
    : { ...o, status: "Cancelled", events: log(o, at, "Order cancelled.") });
}

// Confirmed -> In transit -> Delivered. Delivered stays Delivered.
export function advance(state: State, orderId: string, at: string): Result {
  return update(state, orderId, (o) => {
    if (o.status === "Placed" || o.status === "Cancelled") return "Buyer must confirm first.";
    if (o.status === "Delivered") return o;
    const next = STATUSES[STATUSES.indexOf(o.status) + 1];
    return { ...o, status: next, events: log(o, at, `Status: ${next}.`) };
  });
}

export function seed(): State {
  let s: State = { orders: [], capacity: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.capacity])) };
  s = placeOrder(s, "b1", "Fresh camel milk", 80, "Seed").state;
  s = placeOrder(s, "b2", "Tomatoes", 120, "Seed").state;
  return s;
}
