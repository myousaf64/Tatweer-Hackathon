"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { PageHeader } from "@/components/brand";
import { CATEGORIES, Category, PRODUCTS, supplierById } from "@/lib/data";
import { VerifyBadge, useStore } from "@/lib/store";

const TINT: Record<Category, string> = {
  Dates: "oklch(0.9 0.06 60)",
  "Camel milk": "oklch(0.93 0.02 85)",
  Honey: "oklch(0.92 0.08 85)",
  Vegetables: "oklch(0.92 0.06 145)",
  Fish: "oklch(0.92 0.04 220)",
};

export default function Marketplace() {
  const store = useStore();
  const [cat, setCat] = useState<Category | "All">("All");
  const shown = PRODUCTS.filter((p) => cat === "All" || p.category === cat);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader eyebrow="Marketplace" title="Fresh from Al Dhafra">
        {PRODUCTS.length} listings from local farms and small producers. Capacity is per week.
      </PageHeader>
      <div role="group" aria-label="Category" className="mb-6 flex flex-wrap gap-2">
        {(["All", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            aria-pressed={c === cat}
            onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
              c === cat ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const s = supplierById(p.supplierId);
          const free = store.offers(p.name).find((o) => o.product.id === p.id)!.available;
          const cap = store.capacity[p.id];
          return (
            <article key={p.id} className="lift flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-start justify-between p-5 pb-4" style={{ background: TINT[p.category] }}>
                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase opacity-70">{p.category}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold">{p.name}</h2>
                </div>
                <p className="text-right">
                  <span className="font-display text-2xl font-semibold">{p.price}</span>
                  <span className="block text-xs opacity-70">AED / {p.unit}</span>
                </p>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5 text-sm">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="flex items-center gap-1 text-muted-foreground">
                    <MapPin aria-hidden className="size-3.5" /> {s.location} · {s.type}
                  </p>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                    <span>Free this week</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {free} / {cap} {p.unit}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${cap ? (free / cap) * 100 : 0}%` }} />
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <VerifyBadge v={s.verification} />
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star aria-hidden className="size-3.5" /> {Math.round(s.reliability * 100)}% on time
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Need more than one farm can give?{" "}
        <Link href="/buyer" className="font-medium text-primary hover:underline">
          Place one order and let it split.
        </Link>
      </p>
    </div>
  );
}
