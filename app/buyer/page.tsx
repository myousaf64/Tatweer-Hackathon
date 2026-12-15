"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BUYERS, PRODUCTS } from "@/lib/data";
import { allocate, orderTotal, suggestPrice } from "@/lib/engine";
import { AllocationTable, MockTag, PRODUCT_NAMES, buyerName, useStore } from "@/lib/store";

const field = "h-8 w-full rounded-lg border bg-white px-2 text-sm";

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
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Buyer dashboard</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>New purchase order</CardTitle>
            <CardDescription>Weekly demand. The engine splits it across suppliers by price and reliability.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span>Buyer</span>
              <select className={field} value={buyerId} onChange={(e) => setBuyerId(e.target.value)}>
                {BUYERS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span>Product</span>
              <select className={field} value={product} onChange={(e) => setProduct(e.target.value)}>
                {PRODUCT_NAMES.map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span>Quantity per week ({unit})</span>
              <Input type="number" min={0.1} step={0.1} value={qtyText} onChange={(e) => setQtyText(e.target.value)} />
            </label>
            {!valid && <p role="alert" className="text-red-700">Quantity must be more than 0.</p>}
            <Button disabled={!valid} onClick={() => {
              const r = store.createOrder(buyerId, product, qty);
              setError(r.error ?? "");
              if (r.id) router.push(`/order?id=${r.id}`);
            }}>
              Place order
            </Button>
            {error && <p role="alert" className="text-red-700">{error}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Allocation preview</CardTitle>
            <CardDescription>
              {preview.allocations.length} supplier(s), free supply {supply} {unit}, total AED {orderTotal(preview.allocations)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <AllocationTable allocations={preview.allocations} unit={unit} />
            {preview.shortfall > 0 && (
              <p className="rounded bg-red-50 p-2 text-red-700">
                Shortage: {preview.shortfall} {unit} cannot be covered this week.
              </p>
            )}
            <div className="rounded bg-amber-50 p-2">
              <div className="font-medium">Pricing suggestion (simulated): AED {price.price} / {unit}</div>
              <div className="text-muted-foreground">
                Demand / supply {price.ratio}, factor x{price.factor}. {price.reason}.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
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
                    <Link className="font-medium text-amber-700 hover:underline" href={`/order?id=${o.id}`}>{o.id}</Link>
                  </TableCell>
                  <TableCell>{buyerName(o.buyerId)} <MockTag /></TableCell>
                  <TableCell>{o.product}</TableCell>
                  <TableCell className="text-right">{o.qty} {o.unit}</TableCell>
                  <TableCell className="text-right">{o.allocations.length}</TableCell>
                  <TableCell>
                    <Badge variant={o.status === "Cancelled" ? "outline" : "secondary"}>{o.status}</Badge>{" "}
                    {o.status === "Placed" && o.shortfall > 0 && <Badge variant="destructive">Short</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button variant="ghost" size="sm" className="mt-3" onClick={store.reset}>Reset demo data</Button>
        </CardContent>
      </Card>
    </div>
  );
}
