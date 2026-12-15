"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/brand";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BUYERS, PRODUCTS } from "@/lib/data";
import { allocate, orderTotal, suggestPrice } from "@/lib/engine";
import { AllocationTable, PRODUCT_NAMES, buyerName, useStore } from "@/lib/store";

const field = "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export default function BuyerDashboard() {
  const store = useStore();
  const router = useRouter();
  const [buyerId, setBuyerId] = useState(BUYERS[0].id);
  const [product, setProduct] = useState("Khalas dates");
  // Keep the raw text so a lone "-" or "" stays in the field. NaN counts as 0.
  const [qtyText, setQtyText] = useState("10");
  const qty = Number(qtyText) || 0;
  const [error, setError] = useState("");

  const offers = store.offers(product);
  const unit = PRODUCTS.find((p) => p.name === product)!.unit;
  const preview = allocate(qty, offers);
  const supply = offers.reduce((s, o) => s + o.available, 0);
  const base = Math.min(...offers.map((o) => o.product.price));
  const price = suggestPrice(base, qty, supply);
  const valid = qty > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <PageHeader eyebrow="Buyer" title="Place one order">
        Tell us what you need this week. The engine splits it across local farms by price and delivery record.
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="font-display text-xl">New purchase order</CardTitle>
            <CardDescription>Weekly demand. The engine splits it across suppliers by price and reliability.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <label className="block space-y-1">
              <span className="font-medium">Buyer</span>
              <select className={field} value={buyerId} onChange={(e) => setBuyerId(e.target.value)}>
                {BUYERS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Product</span>
              <select className={field} value={product} onChange={(e) => setProduct(e.target.value)}>
                {PRODUCT_NAMES.map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Quantity per week ({unit})</span>
              <Input className="h-10 bg-card" type="number" min={0.1} step={0.1} value={qtyText} onChange={(e) => setQtyText(e.target.value)} />
            </label>
            {!valid && <p role="alert" className="text-destructive">Quantity must be more than 0.</p>}
            <Button size="lg" className="h-11 w-full rounded-full text-base" disabled={!valid} onClick={() => {
              const r = store.createOrder(buyerId, product, qty);
              setError(r.error ?? "");
              if (r.id) router.push(`/order?id=${r.id}`);
            }}>
              Place order
            </Button>
            {error && <p role="alert" className="text-destructive">{error}</p>}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-primary/30 bg-palm-soft/40">
          <CardHeader>
            <CardTitle className="font-display text-xl">Live split preview</CardTitle>
            <CardDescription>
              {preview.allocations.length} supplier(s), free supply {supply} {unit}, total AED {orderTotal(preview.allocations)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AllocationTable allocations={preview.allocations} unit={unit} />
            {preview.shortfall > 0 && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-destructive">
                Shortage: {preview.shortfall} {unit} cannot be covered this week.
              </p>
            )}
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="font-medium">Pricing suggestion: AED {price.price} / {unit}</div>
              <div className="text-muted-foreground">
                Demand / supply {price.ratio}, factor x{price.factor}. {price.reason}.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="font-display text-xl">Your orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Suppliers</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...store.orders].reverse().map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <Link className="font-medium text-primary hover:underline" href={`/order?id=${o.id}`}>{o.id}</Link>
                  </TableCell>
                  <TableCell>{buyerName(o.buyerId)}</TableCell>
                  <TableCell>{o.product}</TableCell>
                  <TableCell className="text-right">{o.qty} {o.unit}</TableCell>
                  <TableCell className="text-right">{o.allocations.length}</TableCell>
                  <TableCell>
                    <Badge variant={o.status === "Cancelled" ? "outline" : o.status === "Placed" ? "secondary" : "default"}>{o.status}</Badge>{" "}
                    {o.status === "Placed" && o.shortfall > 0 && <Badge variant="destructive">Short</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button variant="ghost" size="sm" className="mt-3" onClick={store.reset}>Reset data</Button>
        </CardContent>
      </Card>
    </div>
  );
}
