"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BUYERS, PRODUCTS, Verification, supplierById } from "./data";
import { Allocation, Offer, allocate, reallocate } from "./engine";

export const STATUSES = ["Placed", "Confirmed", "In transit", "Delivered"] as const;
export type Status = (typeof STATUSES)[number];

export type Order = {
  id: string;
  buyerId: string;
  product: string; // product name, e.g. "Khalas dates"
  unit: string;
  qty: number;
  allocations: Allocation[];
  shortfall: number;
  status: Status;
  failed: string[]; // supplier ids that failed on this order
  events: { at: string; text: string }[];
};

type State = { orders: Order[]; capacity: Record<string, number> };

const KEY = "dhafra-connect-v1";

const baseCapacity = () => Object.fromEntries(PRODUCTS.map((p) => [p.id, p.capacity]));

// Free weekly capacity per product, minus open orders.
function offers(state: State, product: string): Offer[] {
  return PRODUCTS.filter((p) => p.name === product).map((p) => {
    const used = state.orders
      .filter((o) => o.status !== "Delivered")
      .flatMap((o) => o.allocations)
      .filter((a) => a.productId === p.id)
      .reduce((s, a) => s + a.qty, 0);
    return { product: p, supplier: supplierById(p.supplierId), available: Math.max(0, (state.capacity[p.id] ?? 0) - used) };
  });
}

function newOrder(state: State, buyerId: string, product: string, qty: number, at: string): Order {
  const r = allocate(qty, offers(state, product));
  const unit = PRODUCTS.find((p) => p.name === product)!.unit;
  return {
    id: `PO-${1001 + state.orders.length}`,
    buyerId, product, unit, qty,
    allocations: r.allocations,
    shortfall: r.shortfall,
    status: "Placed",
    failed: [],
    events: [{ at, text: `Order placed. Split across ${r.allocations.length} supplier(s)${r.shortfall ? `, ${r.shortfall} ${unit} short` : ""}.` }],
  };
}

function seed(): State {
  let s: State = { orders: [], capacity: baseCapacity() };
  s = { ...s, orders: [newOrder(s, "b1", "Fresh camel milk", 80, "Seed")] };
  s = { ...s, orders: [...s.orders, newOrder(s, "b2", "Tomatoes", 120, "Seed")] };
  return s;
}

const now = () => new Date().toLocaleString();

function useStoreState() {
  const [state, setState] = useState<State>(seed);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    // Load saved state after mount so server and client first render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (raw) setState(JSON.parse(raw));
  }, []);

  const save = (next: State) => {
    setState(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const update = (id: string, fn: (o: Order) => Order) =>
    save({ ...state, orders: state.orders.map((o) => (o.id === id ? fn(o) : o)) });

  return {
    ...state,
    offers: (product: string) => offers(state, product),
    createOrder(buyerId: string, product: string, qty: number) {
      const o = newOrder(state, buyerId, product, qty, now());
      save({ ...state, orders: [...state.orders, o] });
      return o.id;
    },
    failSupplier(id: string, supplierId: string) {
      update(id, (o) => {
        // Count this order's kept allocations as used, so no supplier goes over capacity.
        const pool = offers(state, o.product).filter((x) => !o.failed.includes(x.supplier.id));
        const r = reallocate(o.allocations, o.shortfall, supplierId, pool);
        const name = supplierById(supplierId).name;
        return {
          ...o,
          allocations: r.allocations,
          shortfall: r.shortfall,
          failed: [...o.failed, supplierId],
          events: [...o.events, { at: now(), text: `${name} failed. ${r.moved} ${o.unit} reallocated${r.shortfall ? `, ${r.shortfall} ${o.unit} still short` : ""}.` }],
        };
      });
    },
    advance(id: string) {
      update(id, (o) => {
        const next = STATUSES[Math.min(STATUSES.indexOf(o.status) + 1, STATUSES.length - 1)];
        return { ...o, status: next, events: [...o.events, { at: now(), text: `Status: ${next}.` }] };
      });
    },
    setCapacity(productId: string, value: number) {
      save({ ...state, capacity: { ...state.capacity, [productId]: Math.max(0, value) } });
    },
    reset() {
      localStorage.removeItem(KEY);
      setState(seed());
    },
  };
}

type Store = ReturnType<typeof useStoreState>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={useStoreState()}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx)!;
}

export const buyerName = (id: string) => BUYERS.find((b) => b.id === id)?.name ?? id;
export const PRODUCT_NAMES = [...new Set(PRODUCTS.map((p) => p.name))];

const VERIFY_STYLE: Record<Verification, string> = {
  verified: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  unverified: "bg-stone-200 text-stone-700",
};

// Mock label. No real ADAFSA check happens.
export function VerifyBadge({ v }: { v: Verification }) {
  return <Badge className={VERIFY_STYLE[v]}>ADAFSA {v} (mock)</Badge>;
}

// Allocation split as a table with a share bar per supplier.
export function AllocationTable({ allocations, unit, failed = [] }: { allocations: Allocation[]; unit: string; failed?: string[] }) {
  const total = allocations.reduce((s, a) => s + a.qty, 0) || 1;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Supplier</TableHead>
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="text-right">AED</TableHead>
          <TableHead className="w-1/3">Share</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {allocations.map((a) => (
          <TableRow key={a.productId}>
            <TableCell className="whitespace-normal">{supplierById(a.supplierId).name}</TableCell>
            <TableCell className="text-right">{a.qty} {unit}</TableCell>
            <TableCell className="text-right">{Math.round(a.qty * a.price * 100) / 100}</TableCell>
            <TableCell>
              <div className="h-2 rounded bg-stone-200">
                <div className="h-2 rounded bg-amber-500" style={{ width: `${(a.qty / total) * 100}%` }} />
              </div>
            </TableCell>
          </TableRow>
        ))}
        {failed.map((id) => (
          <TableRow key={id} className="text-muted-foreground line-through">
            <TableCell className="whitespace-normal">{supplierById(id).name}</TableCell>
            <TableCell className="text-right" colSpan={3}>failed</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
