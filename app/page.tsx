import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ROLES = [
  ["/buyer", "I am a buyer", "Create purchase orders. Demand splits across local suppliers automatically."],
  ["/supplier", "I am a supplier", "List products, set weekly capacity, see incoming orders and output forecasts."],
  ["/agents", "I am an AI agent", "Watch an autonomous agent discover, quote and buy on the marketplace."],
];

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="space-y-3 py-6">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Local supply from Al Dhafra, at enterprise scale.
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Dhafra Connect links farms, SMEs and micro-businesses with large buyers. One order is fulfilled by many small
          suppliers. If a supplier fails, the order is reallocated.
        </p>
        <Link href="/marketplace" className="inline-block text-sm font-medium text-amber-700 hover:underline">
          Browse the marketplace
        </Link>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {ROLES.map(([href, title, text]) => (
          <Link key={href} href={href}>
            <Card className="h-full transition hover:ring-amber-500">
              <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{text}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
