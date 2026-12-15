import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { ArrowRight } from "lucide-react";
import { StoreProvider } from "@/lib/store";
import { PalmMark } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-display", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dhafra Connect",
  description: "One order, many Al Dhafra farms. B2B sourcing with automatic backup farms.",
};

const NAV = [
  ["/marketplace", "Marketplace"],
  ["/buyer", "Buyer"],
  ["/supplier", "Supplier"],
  ["/agents", "AI agents"],
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background">
        <StoreProvider>
          <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
            <nav className="mx-auto flex max-w-6xl items-center gap-x-6 px-4 py-3">
              <Link href="/" className="mr-auto flex items-center gap-2.5">
                <PalmMark />
                <span className="font-display text-lg font-semibold tracking-tight">
                  <span className="text-primary">Dhafra</span> Connect
                </span>
              </Link>
              <div className="hidden items-center gap-6 md:flex">
                {NAV.map(([href, label]) => (
                  <Link key={href} href={href} className="text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground">
                    {label}
                  </Link>
                ))}
              </div>
              <Link href="/buyer" className={buttonVariants({ size: "sm", className: "rounded-full px-3.5" })}>
                Try the demo <ArrowRight aria-hidden />
              </Link>
            </nav>
            <div className="flex gap-5 overflow-x-auto border-t border-border/60 px-4 py-2 md:hidden">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="shrink-0 text-sm font-medium text-muted-foreground">
                  {label}
                </Link>
              ))}
            </div>
          </header>
          <main className="flex-1">
            <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">Loading...</p>}>{children}</Suspense>
          </main>
          <footer className="border-t border-border/70">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <PalmMark className="size-5" /> Dhafra Connect. Local sourcing for Al Dhafra.
              </span>
              <a href="https://github.com/myousaf64/Tatweer-Hackathon" className="font-medium hover:text-foreground">
                Code on GitHub
              </a>
            </div>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
