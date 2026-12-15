"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supplierById } from "@/lib/data";
import { orderTotal, suggestPrice } from "@/lib/engine";
import { AllocationTable, STATUSES, buyerName, canConfirm, useStore } from "@/lib/store";

export default function OrderPage() {
  const id = useSearchParams().get("id") ?? "";
  const store = useStore();
  const order = store.orders.find((o) => o.id === id);
  const [error, setError] = useState("");
  // Show the error a store call returns, or clear it.
  const run = (e?: string) => setError(e ?? "");

  if (!order) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="font-display text-2xl font-semibold">Order {id || "?"} not found</p>
        <Link href="/buyer" className="mt-3 inline-block text-primary hover:underline">Back to your orders</Link>
      </div>
    );
  }

  const step = STATUSES.indexOf(order.status as (typeof STATUSES)[number]);
  const done = order.status === "Delivered" || order.status === "Cancelled";
  const placed = order.status === "Placed";
  const free = store.offers(order.product).filter((o) => !order.failed.includes(o.supplier.id));
  const supply = free.reduce((s, o) => s + o.available, 0) + order.qty - order.shortfall;
  const avg = order.allocations.length ? orderTotal(order.allocations) / (order.qty - order.shortfall) : 0;
  const price = suggestPrice(Math.round(avg * 100) / 100, order.qty, supply);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="rise space-y-1">
        <Link href="/buyer" className="text-sm text-muted-foreground hover:underline">&larr; Your orders</Link>
        <h1 className="flex flex-wrap items-center gap-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {order.product} <span className="text-muted-foreground">{order.id}</span>
          <span className={`rounded-full px-3 py-1 font-sans text-sm font-medium ${order.status === "Cancelled" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}>Status: {order.status}</span>
        </h1>
        <p className="text-muted-foreground">
          {buyerName(order.buyerId)} - {order.qty} {order.unit} per week - AED {orderTotal(order.allocations)}
        </p>
      </div>

      <ol aria-label="Order progress" className="grid grid-cols-4 gap-1 sm:gap-2">
        {STATUSES.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className="space-y-2">
            <div className={`h-1.5 rounded-full transition-colors duration-300 ${i <= step ? "bg-primary" : "bg-muted"}`} />
            <div className={`flex items-center gap-1.5 text-xs sm:text-sm ${i <= step ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              {i < step && <Check aria-hidden className="size-3.5 text-primary" />} {s}
            </div>
          </li>
        ))}
      </ol>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-xl">Farm shares</CardTitle>
            <CardDescription>Decline a pending farm to see automatic reallocation. Farms accept on the supplier page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AllocationTable allocations={order.allocations} unit={order.unit} failed={order.failed} farms={order.farms} />
            {order.shortfall > 0 && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-destructive">
                Shortage: {order.shortfall} {order.unit} not covered. No free capacity left.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {placed && order.allocations.filter((a) => order.farms[a.supplierId] === "Pending").map((a) => (
                <Button key={a.supplierId} size="sm" variant="destructive"
                  onClick={() => run(store.declineFarm(order.id, a.supplierId))}>
                  Decline {supplierById(a.supplierId).name.split(" - ")[0]}
                </Button>
              ))}
              {placed && (
                <>
                  <Button size="sm" disabled={!canConfirm(order)} onClick={() => run(store.confirmOrder(order.id))}>
                    {order.shortfall > 0 ? `Confirm partial (${order.qty - order.shortfall} ${order.unit})` : "Confirm order"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => run(store.cancelOrder(order.id))}>Cancel order</Button>
                </>
              )}
              <Button size="sm" disabled={done || order.status === "Placed"} onClick={() => run(store.advance(order.id))}>Advance status</Button>
            </div>
            {order.status === "Cancelled" && <p className="rounded-lg bg-muted p-3">Cancelled. This order holds no capacity.</p>}
            {error && <p role="alert" className="text-destructive">{error}</p>}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <div>Current avg: AED {Math.round(avg * 100) / 100} / {order.unit}</div>
              <div className="font-medium">Suggested next week: AED {price.price} / {order.unit}</div>
              <div className="text-muted-foreground">Demand / supply {price.ratio}. {price.reason}.</div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {[...order.events].reverse().map((e, i) => (
                  <li key={i} className="border-l-2 border-primary/60 pl-3">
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
