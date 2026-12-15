import Link from "next/link";
import { ArrowDown, ArrowRight, BadgeCheck, CalendarClock, PhoneOff, Receipt, Truck, Users, Wheat } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Dunes } from "@/components/brand";
import { Flow, Steps } from "@/components/landing/flow";

const PLACES = ["Liwa", "Madinat Zayed", "Ghayathi", "Al Mirfa", "Ruwais"];

const TODAY = [
  [PhoneOff, "Call farm after farm to fill one weekly order."],
  [Users, "Juggle a dozen small suppliers, invoices and drivers."],
  [CalendarClock, "A farm drops out, and the order arrives short."],
] as const;

const WITH = [
  [Receipt, "One order, one confirmation, one view of every share."],
  [Wheat, "Shares go to local farms ranked by price and delivery record."],
  [Truck, "A backup farm picks up a dropped share automatically."],
] as const;

export default function Home() {
  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section className="grain relative">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-28 md:grid-cols-[1fr_1.05fr] md:pt-20 md:pb-36">
          <div className="rise space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-dusk" /> B2B sourcing for the Al Dhafra region
            </p>
            <h1 className="font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              One order. <span className="text-primary italic">Many</span> local farms.
            </h1>
            <p className="max-w-lg text-lg text-muted-foreground">
              Dhafra Connect splits a buyer&apos;s order across Al Dhafra farms, and moves a share to a backup farm the moment one drops out.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/buyer" className={buttonVariants({ size: "lg", className: "h-12 rounded-full px-6 text-base" })}>
                Try the demo <ArrowRight aria-hidden />
              </Link>
              <a href="#how" className={buttonVariants({ size: "lg", variant: "ghost", className: "h-12 rounded-full px-5 text-base" })}>
                See how it works <ArrowDown aria-hidden />
              </a>
            </div>
          </div>
          <div className="rise" style={{ animationDelay: "150ms" }}>
            <Flow />
          </div>
        </div>
        <Dunes className="absolute right-0 bottom-0 left-0 h-24 md:h-36" />
      </section>

      {/* Places */}
      <section aria-label="Region" className="bg-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-5 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Built around the farms of</span>
          {PLACES.map((p) => (
            <span key={p} className="font-display text-base italic">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28">
        <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Small farms cannot fill a large order alone. Buyers cannot manage a dozen small suppliers.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-dashed border-border p-6 sm:p-8">
            <p className="mb-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Today</p>
            <ul className="space-y-4">
              {TODAY.map(([Icon, t]) => (
                <li key={t} className="flex gap-3 text-muted-foreground">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
            <p className="mb-5 text-xs font-semibold tracking-widest uppercase opacity-80">With Dhafra Connect</p>
            <ul className="space-y-4">
              {WITH.map(([Icon, t]) => (
                <li key={t} className="flex gap-3">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 bg-card">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 md:grid-cols-[0.9fr_1.1fr] md:py-28">
          <div className="space-y-4 md:sticky md:top-28 md:self-start">
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: "var(--dusk-ink)" }}>
              How it works
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">From one order to many farms, and back to one delivery.</h2>
            <p className="text-muted-foreground">Try the live split above: drop Farm B and watch the backup take its share.</p>
          </div>
          <Steps />
        </div>
      </section>

      {/* Buyers / farms */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-20 md:grid-cols-5 md:py-28">
        <div className="lift rounded-3xl border border-border bg-card p-6 sm:p-8 md:col-span-3">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">For buyers</p>
          <h3 className="mt-2 font-display text-2xl font-semibold">Hotels, shops and caterers</h3>
          <p className="mt-3 max-w-md text-muted-foreground">Order local produce the way you order from one wholesaler. See every farm&apos;s share and status on one page.</p>
          <Link href="/buyer" className="mt-6 inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
            Place an order <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="lift rounded-3xl bg-palm-soft p-6 sm:p-8 md:col-span-2">
          <BadgeCheck aria-hidden className="size-7 text-primary" />
          <h3 className="mt-3 font-display text-2xl font-semibold">For farms</h3>
          <p className="mt-3 text-muted-foreground">Take the share you can deliver. Accept or decline in one tap. No large contract needed.</p>
          <Link href="/supplier" className="mt-6 inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
            Open the farm view <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-date text-date-foreground">
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pt-20 pb-32 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">See one order become many farms.</h2>
          <Link href="/buyer" className={buttonVariants({ size: "lg", className: "h-12 rounded-full bg-dusk px-6 text-base text-date hover:bg-dusk/90" })}>
            Try the demo <ArrowRight aria-hidden />
          </Link>
        </div>
        <Dunes tone="dark" className="absolute right-0 bottom-0 left-0 h-28" />
      </section>
    </div>
  );
}
