"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CATEGORIES, Category, PRODUCTS, supplierById } from "@/lib/data";
import { VerifyBadge, useStore } from "@/lib/store";

export default function Marketplace() {
  const store = useStore();
  const [cat, setCat] = useState<Category | "All">("All");
  const shown = PRODUCTS.filter((p) => cat === "All" || p.category === cat);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Marketplace</h1>
        <p className="text-sm text-muted-foreground">{PRODUCTS.length} listings from local suppliers. Free capacity is per week.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["All", ...CATEGORIES] as const).map((c) => (
          <Button key={c} size="sm" variant={c === cat ? "default" : "outline"} onClick={() => setCat(c)}>
            {c}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const s = supplierById(p.supplierId);
          const free = store.offers(p.name).find((o) => o.product.id === p.id)!.available;
          return (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle>{p.name}</CardTitle>
                <CardDescription>
                  {s.name} - {s.location}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">AED {p.price}</span>
                  <span className="text-muted-foreground">per {p.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span>Free capacity</span>
                  <span className="font-medium">
                    {free} / {store.capacity[p.id]} {p.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Reliability</span>
                  <span className="font-medium">{Math.round(s.reliability * 100)}%</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <VerifyBadge v={s.verification} />
                  <span className="text-xs text-muted-foreground">{s.type}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
