"use client";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, RotateCcw, ShoppingCart, Shuffle, Split, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMAND, DROP, farms, split } from "./split.ts";

// Sets data-on on the element while it is on screen. once = stay on after the first view.
function useInView<T extends HTMLElement>(once = false) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn((v) => (once && v) || e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return [ref, on] as const;
}

const FARMS = farms().map((o) => o.supplier).sort((a, b) => a.id.localeCompare(b.id));
const short = (name: string) => name.split(" - ")[0];
const FIRST = split();
const Y0 = 110;

export function Flow() {
  const [ref, on] = useInView<HTMLDivElement>();
  const [dropped, setDropped] = useState(false);
  const r = dropped ? split(DROP) : FIRST;
  const qty = (id: string) => r.allocations.find((a) => a.supplierId === id)?.qty ?? 0;
  const backup = r.allocations.find((a) => !FIRST.allocations.some((f) => f.supplierId === a.supplierId));
  const label = FARMS.map((f) => `${short(f.name)} ${qty(f.id)} kg`).join(", ");

  return (
    <div ref={ref} data-on={on || undefined} className="landing space-y-3">
      <svg viewBox="0 0 360 220" role="img" aria-label={`${DEMAND} kg order split: ${label}`} className="h-auto w-full">
        {FARMS.map((f, i) => {
          const y = 28 + i * 55;
          const q = qty(f.id);
          const out = dropped && f.id === DROP;
          const d = `M96 ${Y0} C170 ${Y0} 176 ${y} 250 ${y}`;
          const color = f.id === backup?.supplierId ? "var(--dusk)" : "var(--primary)";
          return (
            <g key={f.id}>
              {q > 0 && (
                <g key={`${dropped}`}>
                  <path className="stream" d={d} pathLength={1} fill="none" stroke={color} strokeWidth={q * 2.4} />
                  <path className="flow" d={d} pathLength={1} fill="none" stroke="var(--background)" strokeOpacity={0.6} strokeWidth={Math.max(1, q * 0.8)} />
                </g>
              )}
              <g className="transition-opacity duration-200" opacity={out || q === 0 ? 0.45 : 1}>
                <rect x={250} y={y - 18} width={104} height={36} rx={8} fill="var(--card)" stroke="var(--border)" />
                <text x={260} y={y - 2} fontSize={12} fontWeight={600} fill="var(--foreground)">{short(f.name)}</text>
                <text x={260} y={y + 12} fontSize={11} fill="var(--muted-foreground)">{out ? "dropped out" : `${q} kg`}</text>
              </g>
            </g>
          );
        })}
        <rect x={6} y={Y0 - 28} width={90} height={56} rx={10} fill="var(--primary)" />
        <text x={18} y={Y0 - 4} fontSize={13} fontWeight={600} fill="var(--primary-foreground)">Order</text>
        <text x={18} y={Y0 + 13} fontSize={11} fill="var(--primary-foreground)">{DEMAND} kg Khalas</text>
      </svg>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => setDropped(true)} disabled={dropped}>
          <Unplug aria-hidden /> Farm B drops out
        </Button>
        <Button variant="ghost" onClick={() => setDropped(false)} disabled={!dropped}>
          <RotateCcw aria-hidden /> Reset
        </Button>
      </div>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        MOCK seed data.{" "}
        {dropped && backup ? `Farm B dropped out. ${r.moved} kg moved to ${short(FARMS.find((f) => f.id === backup.supplierId)!.name)}.` : "Split by the real allocation engine."}
      </p>
    </div>
  );
}

const STEPS = [
  [ShoppingCart, "Order", "A buyer places one order."],
  [Split, "Split", "The order splits by price and reliability."],
  [Shuffle, "Backup", "If a farm declines, a backup farm takes its share."],
  [CircleCheck, "Confirm", "Farms accept, and the buyer confirms."],
] as const;

export function Steps() {
  const [ref, on] = useInView<HTMLOListElement>(true);
  return (
    <ol ref={ref} data-on={on || undefined} className="steps relative grid gap-6 sm:grid-cols-4">
      <span aria-hidden className="steps-line absolute top-5 right-0 left-0 hidden h-0.5 bg-primary/30 sm:block" />
      {STEPS.map(([Icon, title, text], i) => (
        <li key={title} className="step relative space-y-2" style={{ transitionDelay: `${i * 120}ms` }}>
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Icon aria-hidden className="size-5" />
          </span>
          <h3 className="font-semibold">
            {i + 1}. {title}
          </h3>
          <p className="text-sm text-muted-foreground">{text}</p>
        </li>
      ))}
    </ol>
  );
}
