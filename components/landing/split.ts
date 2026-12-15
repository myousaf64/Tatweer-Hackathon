// Landing diagram data. Runs the real engine on MOCK seed data: 10 kg Khalas dates.
import { PRODUCTS } from "../../lib/data.ts";
import { allocate, reallocate } from "../../lib/engine.ts";
import { offers } from "../../lib/orders.ts";

export const DEMAND = 10;
export const PRODUCT = "Khalas dates";
export const DROP = "s2"; // Farm B

export const farms = () => offers({ orders: [], capacity: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.capacity])) }, PRODUCT);

export function split(dropped?: string) {
  const first = allocate(DEMAND, farms());
  if (!dropped) return { ...first, moved: 0 };
  // reallocate needs free capacity minus the shares this order keeps.
  const free = farms().map((o) => {
    const kept = first.allocations.find((a) => a.productId === o.product.id && a.supplierId !== dropped);
    return { ...o, available: o.available - (kept?.qty ?? 0) };
  });
  return reallocate(first.allocations.map((a) => ({ ...a })), first.shortfall, dropped, free);
}
