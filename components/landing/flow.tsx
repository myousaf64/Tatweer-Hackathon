"use client";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, MapPin, RotateCcw, ShoppingCart, Shuffle, Split, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMAND, DROP, PRODUCT, farms, split } from "./split.ts";

// Sets data-on while the element is on screen. once = stay on after the first view.
export function useInView<T extends HTMLElement>(once = false) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn((v) => (once && v) || e.isIntersecting), { threshold: 0.15 });
    el.classList.add("js-reveal");
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return [ref, on] as const;
}

const OFFERS = farms().sort((a, b) => a.supplier.id.localeCompare(b.supplier.id));
const short = (name: string) => name.split(" - ")[0];
const FIRST = split();
const CARD = 76; // farm card height in px
const GAP = 10;
const H = OFFERS.length * CARD + (OFFERS.length - 1) * GAP;

export function Flow() {
  const [ref, on] = useInView<HTMLDivElement>();
  const [dropped, setDropped] = useState(false);
  const r = dropped ? split(DROP) : FIRST;
  const qty = (id: string) => r.allocations.find((a) => a.supplierId === id)?.qty ?? 0;
  const total = r.allocations.reduce((s, a) => s + a.qty * a.price, 0);
  const used = r.allocations.filter((a) => a.qty > 0).length;
  const backup = r.allocations.find((a) => !FIRST.allocations.some((f) => f.supplierId === a.supplierId));
  const label = OFFERS.map((o) => `${short(o.supplier.name)} ${qty(o.supplier.id)} kg`).join(", ");

  return (
    <div ref={ref} data-on={on || undefined} className="landing rounded-3xl border border-border/80 bg-card/90 p-4 shadow-[0_30px_60px_-30px_oklch(0.3_0.05_50/0.35)] sm:p-6">
      <div className="grid items-center gap-0" style={{ gridTemplateColumns: "minmax(0,0.85fr) clamp(36px,12%,90px) minmax(0,1.15fr)" }} role="img" aria-label={`${DEMAND} kg order split: ${label}`}>
        <div className="rounded-2xl bg-primary p-3 text-primary-foreground sm:p-4">
          <ShoppingCart aria-hidden className="mb-3 size-5 opacity-80" />
          <p className="text-xs tracking-wide uppercase opacity-80">One order</p>
          <p className="font-display text-2xl font-semibold sm:text-3xl">{DEMAND} kg</p>
          <p className="text-sm opacity-90">{PRODUCT}</p>
          <div className="mt-3 border-t border-primary-foreground/20 pt-2 text-xs opacity-90">
            <p>{used} farms</p>
            <p className="tabular-nums">AED {total.toFixed(0)}</p>
          </div>
        </div>
        <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden style={{ height: H }} className="w-full overflow-visible">
          {OFFERS.map((o, i) => {
            const q = qty(o.supplier.id);
            if (q <= 0) return null;
            const y = i * (CARD + GAP) + CARD / 2;
            const d = `M0 ${H / 2} C55 ${H / 2} 45 ${y} 100 ${y}`;
            const color = o.supplier.id === backup?.supplierId ? "var(--dusk)" : "var(--primary)";
            return (
              <g key={`${o.supplier.id}-${dropped}`}>
                <path className="stream" d={d} pathLength={1} fill="none" stroke={color} strokeOpacity={0.85} strokeWidth={2 + q * 1.6} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                <path className="flow" d={d} pathLength={1} fill="none" stroke="var(--card)" strokeOpacity={0.7} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>
        <ul className="space-y-[10px]">
          {OFFERS.map((o) => {
            const id = o.supplier.id;
            const q = qty(id);
            const out = dropped && id === DROP;
            const isBackup = id === backup?.supplierId;
            return (
              <li
                key={id}
                style={{ height: CARD }}
                className={`flex flex-col justify-center rounded-xl border px-3 transition-all duration-200 ${
                  out ? "border-dashed border-border bg-muted/60 opacity-60" : isBackup ? "border-dusk bg-[oklch(0.96_0.03_60)] ring-2 ring-dusk/30" : q > 0 ? "border-border bg-card" : "border-border/60 bg-muted/40"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`truncate text-sm font-semibold ${out ? "line-through" : ""}`}>{short(o.supplier.name)}</span>
                  <span className="font-display text-lg font-semibold tabular-nums">{q > 0 ? `${q} kg` : "–"}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="flex min-w-0 items-center gap-1 truncate">
                    <MapPin aria-hidden className="size-3 shrink-0" /> {o.supplier.location}
                  </span>
                  <span className="shrink-0">{out ? "Dropped out" : isBackup ? "Backup" : q > 0 ? `AED ${o.product.price}/kg` : "Standby"}</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted" title="Reliability">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${o.supplier.reliability * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {dropped && backup ? (
            <>
              <strong className="text-foreground">Farm B dropped out.</strong> {r.moved} kg moved to {short(OFFERS.find((o) => o.supplier.id === backup.supplierId)!.supplier.name)}.
            </>
          ) : (
            "Split by price and reliability. Bar = delivery record."
          )}
        </p>
        <Button variant={dropped ? "outline" : "default"} className="rounded-full" onClick={() => setDropped((v) => !v)}>
          {dropped ? <RotateCcw aria-hidden /> : <Unplug aria-hidden />} {dropped ? "Reset" : "Farm B drops out"}
        </Button>
      </div>
    </div>
  );
}

const STEPS = [
  [ShoppingCart, "Order once", "A hotel, shop or caterer places one order for what it needs this week."],
  [Split, "Split across farms", "The order splits across nearby farms, ranked by price and delivery record."],
  [Shuffle, "Backup takes over", "If a farm declines, its share moves to a backup farm. No phone calls."],
  [CircleCheck, "Confirm and deliver", "Farms accept their share, and the buyer confirms one order."],
] as const;

export function Steps() {
  const [ref, on] = useInView<HTMLOListElement>(true);
  return (
    <ol ref={ref} data-on={on || undefined} className="relative space-y-8 pl-14">
      <span aria-hidden className="timeline-line absolute top-2 bottom-2 left-[19px] w-0.5 bg-gradient-to-b from-primary via-primary/60 to-dusk" />
      {STEPS.map(([Icon, title, text], i) => (
        <li key={title} className="reveal relative" style={{ transitionDelay: `${150 + i * 150}ms` }}>
          <span className="absolute top-0 -left-14 flex size-10 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground">
            <Icon aria-hidden className="size-4" />
          </span>
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Step {i + 1}</p>
          <h3 className="font-display text-xl font-semibold">{title}</h3>
          <p className="mt-1 max-w-md text-muted-foreground">{text}</p>
        </li>
      ))}
    </ol>
  );
}
