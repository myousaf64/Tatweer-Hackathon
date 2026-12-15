"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supplierById } from "@/lib/data";
import { orderTotal, suggestPrice } from "@/lib/engine";
import { AllocationTable, STATUSES, buyerName, useStore } from "@/lib/store";

export default function OrderPage() {
  const id = useSearchParams().get("id") ?? "";
  const store = useStore();
  const order = store.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <p className="text-sm">
        Order {id} not found. <Link href="/buyer" className="text-amber-700 hover:underline">Back to buyer dashboard</Link>
      </p>
    );
  }

  const step = STATUSES.indexOf(order.status as (typeof STATUSES)[number]);
  const done = order.status === "Delivered";
  const free = store.offers(order.product).filter((o) => !order.failed.includes(o.supplier.id));
  const supply = free.reduce((s, o) => s + o.available, 0) + order.qty - order.shortfall;
  const avg = order.allocations.length ? orderTotal(order.allocations) / (order.qty - order.shortfall) : 0;
  const price = suggestPrice(Math.round(avg * 100) / 100, order.qty, supply);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/buyer" className="text-sm text-muted-foreground hover:underline">Buyer dashboard</Link>
        <h1 className="text-2xl font-semibold">{order.id} - {order.product}</h1>
        <p className="text-sm text-muted-foreground">
          {buyerName(order.buyerId)} - {order.qty} {order.unit} per week - AED {orderTotal(order.allocations)}
        </p>
      </div>

      <ol className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm">
        {STATUSES.map((s, i) => (
          <li key={s} className={`rounded p-2 ${i <= step ? "bg-amber-500 text-white" : "bg-stone-200 text-stone-600"}`}>{s}</li>
        ))}
      </ol>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Allocation</CardTitle>
            <CardDescription>Simulate a supplier failure to see automatic reallocation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AllocationTable allocations={order.allocations} unit={order.unit} failed={order.failed} />
            {order.shortfall > 0 && (
              <p className="rounded bg-red-50 p-2 text-red-700">
                Shortage: {order.shortfall} {order.unit} not covered. No free capacity left.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {order.allocations.map((a) => (
                <Button key={a.supplierId} size="sm" variant="destructive" disabled={done}
                  onClick={() => store.failSupplier(order.id, a.supplierId)}>
                  Fail {supplierById(a.supplierId).name.split(" - ")[0]}
                </Button>
              ))}
              <Button size="sm" disabled={done} onClick={() => store.advance(order.id)}>Advance status</Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pricing (simulated)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <div>Current avg: AED {Math.round(avg * 100) / 100} / {order.unit}</div>
              <div className="font-medium">Suggested next week: AED {price.price} / {order.unit}</div>
              <div className="text-muted-foreground">Demand / supply {price.ratio}. {price.reason}.</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {[...order.events].reverse().map((e, i) => (
                  <li key={i} className="border-l-2 border-amber-500 pl-2">
                    <div>{e.text}</div>
                    <div className="text-xs text-muted-foreground">{e.at}</div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
