"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BUYERS } from "@/lib/data";
import { allocate, orderTotal } from "@/lib/engine";
import { PRODUCT_NAMES, useStore } from "@/lib/store";

type Line = { kind: "call" | "think" | "result"; text: string };

const field = "h-8 w-full rounded-lg border bg-white px-2 text-sm";

export default function AgentConsole() {
  const store = useStore();
  const [product, setProduct] = useState("Khalas dates");
  const [qty, setQty] = useState(10);
  const [maxPrice, setMaxPrice] = useState(30);
  const [log, setLog] = useState<Line[]>([]);
  const [shown, setShown] = useState(0);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Scripted agent: real engine calls, mock transport. No network request happens.
  function run() {
    const offers = store.offers(product);
    const plan = allocate(qty, offers);
    const covered = qty - plan.shortfall;
    const avg = covered > 0 ? Math.round((orderTotal(plan.allocations) / covered) * 100) / 100 : 0;
    const lines: Line[] = [
      { kind: "think", text: `Goal: buy ${qty} units of ${product} per week at max AED ${maxPrice} per unit.` },
      { kind: "call", text: `GET /api/v1/products?name=${encodeURIComponent(product)}` },
      { kind: "result", text: `${offers.length} offers, ${offers.reduce((s, o) => s + o.available, 0)} units free this week.` },
      { kind: "call", text: `POST /api/v1/quotes {"product":"${product}","qty":${qty}}` },
      { kind: "result", text: `Split across ${plan.allocations.length} suppliers, avg AED ${avg}, shortfall ${plan.shortfall}.` },
    ];
    let id: string | null = null;
    if (covered === 0) {
      lines.push({ kind: "think", text: "No free capacity. Abort and retry next week." });
    } else if (avg > maxPrice) {
      lines.push({ kind: "think", text: `Avg AED ${avg} exceeds budget AED ${maxPrice}. Do not buy.` });
    } else {
      lines.push({ kind: "think", text: `Avg AED ${avg} is within budget. Place order.` });
      lines.push({ kind: "call", text: `POST /api/v1/orders {"product":"${product}","qty":${qty}}` });
      const r = store.createOrder(BUYERS[2].id, product, qty);
      id = r.id ?? null;
      lines.push({ kind: "result", text: r.error ?? `Order ${id} placed.` });
    }
    setLog(lines);
    setOrderId(id);
    setShown(0);
    lines.forEach((_, i) => setTimeout(() => setShown(i + 1), (i + 1) * 400));
  }

  const color = { call: "text-sky-300", think: "text-stone-400", result: "text-emerald-300" };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI agent console</h1>
        <p className="text-sm text-muted-foreground">
          Demo of an external agent that buys on the marketplace. Calls are shown as text. The REST and MCP endpoints do
          not exist yet.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Agent goal</CardTitle>
            <CardDescription>Acts for {BUYERS[2].name}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span>Product</span>
              <select className={field} value={product} onChange={(e) => setProduct(e.target.value)}>
                {PRODUCT_NAMES.map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span>Quantity per week</span>
              <Input type="number" min={0.1} step={0.1} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
            </label>
            <label className="block space-y-1">
              <span>Max price per unit (AED)</span>
              <Input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </label>
            <Button disabled={qty <= 0} onClick={run}>Run agent</Button>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Agent log</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="min-h-48 overflow-x-auto whitespace-pre-wrap rounded-lg bg-stone-900 p-3 font-mono text-xs leading-6">
              {log.length === 0 && <span className="text-stone-500">Press Run agent.</span>}
              {log.slice(0, shown).map((l, i) => (
                <div key={i} className={color[l.kind]}>{l.kind === "call" ? "> " : l.kind === "think" ? "# " : "  "}{l.text}</div>
              ))}
            </pre>
            {orderId && shown === log.length && (
              <Link href={`/order?id=${orderId}`} className="mt-3 inline-block text-sm font-medium text-amber-700 hover:underline">
                Open order {orderId}
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Planned MCP tool (not live)</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg bg-stone-100 p-3 font-mono text-xs">{`{
  "name": "place_order",
  "description": "Buy a weekly quantity. The marketplace splits it across local suppliers.",
  "input_schema": { "product": "string", "qty": "number", "max_price": "number" }
}`}</pre>
        </CardContent>
      </Card>
    </div>
  );
}
