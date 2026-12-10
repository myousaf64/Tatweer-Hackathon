// Allocation, reallocation, forecast and pricing. Pure functions, no state.
import type { Product, Supplier } from "./data";

export type Allocation = { productId: string; supplierId: string; qty: number; price: number };

export type Offer = { product: Product; supplier: Supplier; available: number };

export type AllocationResult = { allocations: Allocation[]; shortfall: number };

const round = (n: number) => Math.round(n * 100) / 100;

// Score 0-1: half cheapness (relative to the cheapest offer), half reliability.
export function score(o: Offer, minPrice: number) {
  return 0.5 * (minPrice / o.product.price) + 0.5 * o.supplier.reliability;
}

// Greedy fill: best score first, each supplier up to its free capacity.
// ponytail: greedy is optimal for one product with linear score; use an LP solver for multi-product bundles.
export function allocate(demand: number, offers: Offer[]): AllocationResult {
  const open = offers.filter((o) => o.available > 0);
  if (open.length === 0) return { allocations: [], shortfall: round(demand) };
  const minPrice = Math.min(...open.map((o) => o.product.price));
  const ranked = [...open].sort((a, b) => score(b, minPrice) - score(a, minPrice));
  let left = demand;
  const allocations: Allocation[] = [];
  for (const o of ranked) {
    if (left <= 0) break;
    const qty = round(Math.min(left, o.available));
    allocations.push({ productId: o.product.id, supplierId: o.supplier.id, qty, price: o.product.price });
    left = round(left - qty);
  }
  return { allocations, shortfall: Math.max(0, left) };
}

// Drop the failed supplier. Move its share, plus any old shortfall, to the other offers.
// `offers` must hold free capacity that excludes this order's own remaining allocations.
export function reallocate(
  allocations: Allocation[],
  shortfall: number,
  failedSupplierId: string,
  offers: Offer[],
): AllocationResult & { moved: number } {
  const kept = allocations.filter((a) => a.supplierId !== failedSupplierId);
  const moved = round(allocations.filter((a) => a.supplierId === failedSupplierId).reduce((s, a) => s + a.qty, 0));
  const extra = allocate(moved + shortfall, offers.filter((o) => o.supplier.id !== failedSupplierId));
  const merged = [...kept];
  for (const a of extra.allocations) {
    const same = merged.find((m) => m.productId === a.productId);
    if (same) same.qty = round(same.qty + a.qty);
    else merged.push(a);
  }
  return { allocations: merged.map((a) => ({ ...a })), shortfall: extra.shortfall, moved };
}

// Simulated ML: weighted moving average of the last 4 weeks plus half the recent trend.
export function forecast(history: number[]) {
  const last = history.slice(-4);
  const weights = last.map((_, i) => i + 1);
  const wma = last.reduce((s, v, i) => s + v * weights[i], 0) / weights.reduce((a, b) => a + b, 0);
  const slope = history.length >= 4 ? (history[history.length - 1] - history[history.length - 4]) / 3 : 0;
  return round(Math.max(0, wma + slope / 2));
}

// Rule-based price band. Demand above supply raises price, demand below supply lowers it.
export function suggestPrice(base: number, demand: number, supply: number) {
  const ratio = supply > 0 ? demand / supply : 2;
  const factor = Math.min(1.2, Math.max(0.9, 1 + 0.15 * (ratio - 1)));
  const reason =
    ratio > 1.05 ? "Demand exceeds supply: price up to attract more suppliers"
    : ratio < 0.95 ? "Supply exceeds demand: price down to win buyers"
    : "Balanced market: hold price";
  return { price: round(base * factor), factor: round(factor), ratio: round(ratio), reason };
}

export const orderTotal = (allocations: Allocation[]) => round(allocations.reduce((s, a) => s + a.qty * a.price, 0));
