"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BUYERS, PRODUCTS, Verification, supplierById } from "./data";
import type { Allocation } from "./engine";
import * as O from "./orders";
import type { FarmStatus, Result, State } from "./orders";

export { STATUSES, canConfirm, isOpen } from "./orders";
export type { Status, FarmStatus, Order } from "./orders";

const KEY = "dhafra-connect-v2";

const now = () => new Date().toLocaleString();

function useStoreState() {
  const [state, setState] = useState<State>(O.seed);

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

  // Save only when the lib/orders call returns no error.
  const apply = (r: Result) => {
    if (!r.error) save(r.state);
    return r;
  };

  const declineFarm = (id: string, supplierId: string) => apply(O.declineFarm(state, id, supplierId, now())).error;

  return {
    ...state,
    offers: (product: string) => O.offers(state, product),
    createOrder(buyerId: string, product: string, qty: number): { id?: string; error?: string } {
      const { id, error } = apply(O.placeOrder(state, buyerId, product, qty, now()));
      return error ? { error } : { id };
    },
    acceptFarm: (id: string, supplierId: string) => apply(O.acceptFarm(state, id, supplierId, now())).error,
    declineFarm,
    failSupplier: declineFarm, // alias, removed in I2b
    confirmOrder: (id: string) => apply(O.confirmOrder(state, id, now())).error,
    cancelOrder: (id: string) => apply(O.cancelOrder(state, id, now())).error,
    advance: (id: string) => apply(O.advance(state, id, now())).error,
    setCapacity(productId: string, value: number) {
      save({ ...state, capacity: { ...state.capacity, [productId]: Math.max(0, value) } });
    },
    reset() {
      localStorage.removeItem(KEY);
      setState(O.seed());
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

// Label for mock data.
export function MockTag() {
  return <Badge className="bg-stone-200 text-stone-700">MOCK</Badge>;
}

// Allocation split as a table with a share bar per supplier.
export function AllocationTable({ allocations, unit, failed = [], farms }: {
  allocations: Allocation[]; unit: string; failed?: string[]; farms?: Record<string, FarmStatus>;
}) {
  const total = allocations.reduce((s, a) => s + a.qty, 0) || 1;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Supplier</TableHead>
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="text-right">AED</TableHead>
          <TableHead className="w-1/3">Share</TableHead>
          {farms && <TableHead>Status</TableHead>}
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
            {farms && <TableCell>{farms[a.supplierId]}</TableCell>}
          </TableRow>
        ))}
        {failed.map((id) => (
          <TableRow key={id} className="text-muted-foreground line-through">
            <TableCell className="whitespace-normal">{supplierById(id).name}</TableCell>
            <TableCell className="text-right" colSpan={farms ? 4 : 3}>declined</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
