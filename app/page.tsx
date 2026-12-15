import Link from "next/link";
import { ArrowRight, Code } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Flow, Steps } from "@/components/landing/flow";

const REPO = "https://github.com/myousaf64/Tatweer-Hackathon";

const Demo = () => (
  <Link href="/buyer" className={buttonVariants({ size: "lg", className: "h-11 px-4 text-base" })}>
    Try the demo <ArrowRight aria-hidden />
  </Link>
);

export default function Home() {
  return (
    <div className="-mx-4 -my-6 space-y-16 bg-background px-4 py-10 text-foreground sm:space-y-24">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">One order. Many Al Dhafra farms.</h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Dhafra Connect splits a buyer&apos;s order across local farms and moves a share to a backup farm when one drops out.
          </p>
          <Demo />
        </div>
        <Flow />
      </section>

      <section className="max-w-2xl space-y-2 border-l-4 border-dusk pl-4">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">The problem</h2>
        <p className="text-2xl font-medium text-balance">
          Small farms cannot fill a large order alone. Buyers cannot manage a dozen small suppliers.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <Steps />
      </section>

      <section className="flex flex-col items-start gap-4 rounded-2xl bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="text-xl font-medium">See the full flow in two minutes.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Demo />
          <a href={REPO} className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
            <Code aria-hidden className="size-4" /> Code on GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
