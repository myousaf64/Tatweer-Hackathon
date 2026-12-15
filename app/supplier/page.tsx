"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PRODUCTS, SUPPLIERS } from "@/lib/data";
import { forecast } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MockTag, VerifyBadge, buyerName, isOpen, useStore } from "@/lib/store";

export default function SupplierDashboard() {
  const store = useStore();
  const [sid, setSid] = useState(SUPPLIERS[0].id);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  // Blocks a repeat click on the same order and farm before the next render.
  const clicked = useRef(new Set<string>());
  useEffect(() => {
    clicked.current.clear();
  });
  const supplier = SUPPLIERS.find((s) => s.id === sid)!;
  const products = PRODUCTS.filter((p) => p.supplierId === sid);
  const incoming = store.orders.filter((o) => sid in o.farms)
    .map((o) => ({ order: o, a: o.allocations.find((a) => a.supplierId === sid) }));
  const act = (orderId: string, fn: typeof store.acceptFarm) => {
    const key = orderId + sid;
    if (clicked.current.has(key)) return;
    clicked.current.add(key);
    // Call fn outside the updater. StrictMode runs updaters twice.
    const err = fn(orderId, sid);
    setErrors((e) => ({ ...e, [key]: err }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Supplier dashboard</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {supplier.type} - {supplier.location} - reliability {Math.round(supplier.reliability * 100)}%
            <VerifyBadge v={supplier.verification} />
          </div>
        </div>
        <select className="h-8 rounded-lg border bg-white px-2 text-sm" value={sid} onChange={(e) => setSid(e.target.value)}>
          {SUPPLIERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {products.map((p) => {
          const next = forecast(p.history);
          const committed = incoming.filter((x) => x.a?.productId === p.id && isOpen(x.order))
            .reduce((s, x) => s + (x.a?.qty ?? 0), 0);
          const cap = store.capacity[p.id];
          const bars = [...p.history, next];
          const max = Math.max(...bars, cap);
          return (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle>{p.name}</CardTitle>
                <CardDescription>AED {p.price} / {p.unit} - committed {committed} {p.unit} this week</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <label className="flex items-center gap-2">
                  <span className="shrink-0">Weekly capacity ({p.unit})</span>
                  <Input type="number" min={0} className="w-28" value={cap}
                    onChange={(e) => store.setCapacity(p.id, Number(e.target.value))} />
                </label>
                <div>
                  <div className="mb-1 text-xs text-muted-foreground">Output: last 8 weeks, then forecast (simulated)</div>
                  <div className="flex h-24 items-end gap-1">
                    {bars.map((v, i) => (
                      <div key={i} title={`${v} ${p.unit}`}
                        className={`flex-1 rounded-t ${i === bars.length - 1 ? "bg-amber-300 outline-1 outline-dashed outline-amber-600" : "bg-stone-400"}`}
                        style={{ height: `${(v / max) * 100}%` }} />
                    ))}
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                    <span>8 weeks ago</span><span>Next week: {next} {p.unit}</span>
                  </div>
                </div>
                {next < committed && (
                  <p className="rounded bg-red-50 p-2 text-red-700">
                    Shortage risk: forecast {next} {p.unit} is below committed {committed} {p.unit}.
                  </p>
                )}
                {next < cap * 0.9 && next >= committed && (
                  <p className="rounded bg-amber-50 p-2 text-amber-800">
                    Forecast {next} {p.unit} is below listed capacity {cap} {p.unit}. Consider a lower capacity.
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Incoming allocations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {incoming.length === 0 && <p className="text-muted-foreground">No orders allocated to this supplier.</p>}
          {incoming.map(({ order, a }) => {
            const farm = order.farms[sid];
            const err = errors[order.id + sid];
            return (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                <Link href={`/order?id=${order.id}`} className="font-medium text-amber-700 hover:underline">{order.id}</Link>
                <MockTag />
                <span>{buyerName(order.buyerId)}</span>
                <span>{a ? `${a.qty} ${order.unit} - AED ${Math.round(a.qty * a.price * 100) / 100}` : `0 ${order.unit}`}</span>
                <span className="text-muted-foreground">{order.status}</span>
                <Badge variant="outline">{farm}</Badge>
                {farm === "Pending" && order.status === "Placed" && (
                  <span className="flex gap-2">
                    <Button size="sm" onClick={() => act(order.id, store.acceptFarm)}>Accept</Button>
                    <Button size="sm" variant="outline" onClick={() => act(order.id, store.declineFarm)}>Decline</Button>
                  </span>
                )}
                {err && <p role="alert" className="w-full text-red-700">{err}</p>}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
