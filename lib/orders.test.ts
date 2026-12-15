import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS } from "./data.ts";
import type { State } from "./orders.ts";
import { acceptFarm, advance, cancelOrder, confirmOrder, declineFarm, offers, placeOrder, seed } from "./orders.ts";

const empty = (): State => ({ orders: [], capacity: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.capacity])) });
const free = (s: State, product: string) => offers(s, product).reduce((n, o) => n + o.available, 0);
const sum = (s: State, id: string) => {
  const o = s.orders.find((x) => x.id === id)!;
  return o.allocations.reduce((n, a) => n + a.qty, 0) + o.shortfall;
};
const place = (s: State, product: string, qty: number, buyer = "b1") => {
  const r = placeOrder(s, buyer, product, qty, "t");
  assert.equal(r.error, undefined);
  return { state: r.state, id: r.id! };
};
const order = (s: State, id: string) => s.orders.find((o) => o.id === id)!;
const acceptAll = (s: State, id: string) => {
  for (const [sid, f] of Object.entries(order(s, id).farms)) if (f === "Pending") s = acceptFarm(s, id, sid, "t").state;
  return s;
};

test("qty 0, -5 and NaN give the error, state unchanged", () => {
  const s = empty();
  for (const q of [0, -5, NaN]) {
    const r = placeOrder(s, "b1", "Khalas dates", q, "t");
    assert.equal(r.error, "Quantity must be more than 0.");
    assert.equal(r.state, s);
  }
});

test("unknown product and unknown order", () => {
  const s = empty();
  assert.equal(placeOrder(s, "b1", "Gold", 1, "t").error, "Unknown product.");
  assert.equal(confirmOrder(s, "PO-9", "t").error, "Order not found.");
});

test("Khalas dates 10 kg splits across 2+ farms, all Pending, Placed", () => {
  const { state, id } = place(empty(), "Khalas dates", 10);
  const o = order(state, id);
  assert.ok(o.allocations.length >= 2);
  assert.equal(o.status, "Placed");
  assert.equal(o.shortfall, 0);
  for (const a of o.allocations) assert.equal(o.farms[a.supplierId], "Pending");
});

test("duplicate order gives the error; after cancel it can be placed again", () => {
  const { state, id } = place(empty(), "Khalas dates", 2);
  const r = placeOrder(state, "b1", "Khalas dates", 2, "t");
  assert.equal(r.error, `Duplicate order: ${id} is still open with the same buyer, product and quantity.`);
  assert.equal(r.state, state);
  const c = cancelOrder(state, id, "t");
  assert.equal(c.error, undefined);
  assert.equal(order(c.state, id).status, "Cancelled");
  assert.equal(placeOrder(c.state, "b1", "Khalas dates", 2, "t").error, undefined);
});

test("Khalas dates 100 kg is placed with shortfall", () => {
  const { state, id } = place(empty(), "Khalas dates", 100);
  assert.ok(order(state, id).shortfall > 0);
  assert.equal(sum(state, id), 100);
});

test("confirm before all accept gives the error; all accept, then Confirmed", () => {
  const p = place(empty(), "Khalas dates", 10);
  let state = p.state;
  const id = p.id;
  const first = order(state, id).allocations[0].supplierId;
  state = acceptFarm(state, id, first, "t").state;
  const r = confirmOrder(state, id, "t");
  assert.equal(r.error, "Wait until every farm accepts.");
  assert.equal(r.state, state);
  state = acceptAll(state, id);
  const c = confirmOrder(state, id, "t");
  assert.equal(c.error, undefined);
  assert.equal(order(c.state, id).status, "Confirmed");
});

test("decline moves the share to a Pending backup; allocated + shortfall = qty", () => {
  const p = place(empty(), "Khalas dates", 10);
  let state = p.state;
  const id = p.id;
  const before = new Set(order(state, id).allocations.map((a) => a.supplierId));
  const gone = order(state, id).allocations[0].supplierId;
  const r = declineFarm(state, id, gone, "t");
  assert.equal(r.error, undefined);
  assert.equal(declineFarm(r.state, id, gone, "t").error, "This farm has no pending share on this order.");
  state = r.state;
  const o = order(state, id);
  assert.equal(o.farms[gone], "Declined");
  assert.deepEqual(o.failed, [gone]);
  assert.ok(!o.allocations.some((a) => a.supplierId === gone));
  const backup = o.allocations.find((a) => !before.has(a.supplierId))!;
  assert.equal(o.farms[backup.supplierId], "Pending");
  assert.equal(sum(state, id), 10);
});

test("decline with no backup grows the shortfall; partial confirm works", () => {
  const p = place(empty(), "Khalas dates", 18);
  let state = p.state;
  const id = p.id;
  assert.equal(order(state, id).shortfall, 0);
  const gone = order(state, id).allocations.at(-1)!.supplierId;
  state = declineFarm(state, id, gone, "t").state;
  const o = order(state, id);
  assert.ok(o.shortfall > 0);
  assert.equal(sum(state, id), 18);
  state = acceptAll(state, id);
  const c = confirmOrder(state, id, "t");
  assert.equal(c.error, undefined);
  assert.equal(order(c.state, id).status, "Confirmed");
});

test("confirm with no allocations gives the error", () => {
  const s = { ...empty(), capacity: {} };
  const { state, id } = place(s, "Khalas dates", 5);
  assert.equal(confirmOrder(state, id, "t").error, "No farm can supply this order. Cancel it.");
});

test("cancel frees capacity", () => {
  const s = empty();
  const before = free(s, "Khalas dates");
  const { state, id } = place(s, "Khalas dates", 10);
  assert.equal(free(state, "Khalas dates"), before - 10);
  assert.equal(free(cancelOrder(state, id, "t").state, "Khalas dates"), before);
  assert.equal(cancelOrder(cancelOrder(state, id, "t").state, id, "t").error, "Only a placed order can change.");
});

test("advance on Placed gives the error; on Confirmed gives In transit", () => {
  const p = place(empty(), "Khalas dates", 10);
  let state = p.state;
  const id = p.id;
  const r = advance(state, id, "t");
  assert.equal(r.error, "Buyer must confirm first.");
  assert.equal(r.state, state);
  state = confirmOrder(acceptAll(state, id), id, "t").state;
  assert.equal(acceptFarm(state, id, "s1", "t").error, "Only a placed order can change.");
  state = advance(state, id, "t").state;
  assert.equal(order(state, id).status, "In transit");
  state = advance(state, id, "t").state;
  assert.equal(order(state, id).status, "Delivered");
});

test("accept by a farm not on the order gives the error", () => {
  const { state, id } = place(empty(), "Khalas dates", 10);
  const r = acceptFarm(state, id, "s6", "t");
  assert.equal(r.error, "This farm has no pending share on this order.");
  assert.equal(r.state, state);
});

test("seed has two Placed orders with Pending farms", () => {
  const s = seed();
  assert.deepEqual(s.orders.map((o) => [o.buyerId, o.product, o.qty, o.status]), [
    ["b1", "Fresh camel milk", 80, "Placed"],
    ["b2", "Tomatoes", 120, "Placed"],
  ]);
  for (const o of s.orders) assert.ok(Object.values(o.farms).every((f) => f === "Pending"));
});

test("decline: a kept farm whose qty grows goes Pending; input state is not changed", () => {
  const p = place(empty(), "Khalas dates", 8);
  const id = p.id;
  const qty = (s: State, sid: string) => order(s, id).allocations.find((a) => a.supplierId === sid)?.qty;
  assert.deepEqual([qty(p.state, "s2"), qty(p.state, "s3"), qty(p.state, "s1")], [6, 1, 1]);
  const s = acceptFarm(acceptFarm(p.state, id, "s1", "t").state, id, "s3", "t").state;
  const snap = structuredClone(s);
  const r = declineFarm(s, id, "s2", "t");
  assert.equal(r.error, undefined);
  assert.deepEqual(s, snap);
  const o = order(r.state, id);
  assert.equal(qty(r.state, "s1"), 3);
  assert.equal(o.farms.s1, "Pending");
  assert.equal(qty(r.state, "s3"), 1);
  assert.equal(o.farms.s3, "Accepted");
  assert.equal(sum(r.state, id), 8);
});
