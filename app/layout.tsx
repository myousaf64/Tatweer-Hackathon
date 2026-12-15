import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dhafra Connect",
  description: "AI-powered B2B marketplace for Al Dhafra suppliers and enterprise buyers",
};

const NAV = [
  ["/marketplace", "Marketplace"],
  ["/buyer", "Buyer"],
  ["/supplier", "Supplier"],
  ["/agents", "AI agents"],
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-stone-50">
        <StoreProvider>
          <aside role="note" aria-label="Mock data notice" className="bg-amber-100 px-4 py-1 text-center text-xs font-medium text-amber-900">
            MOCK DATA - demo only. No real farms, buyers or ADAFSA checks.
          </aside>
          <header className="border-b bg-white">
            <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
              <Link href="/" className="mr-auto font-semibold">
                <span className="text-amber-600">Dhafra</span> Connect
              </Link>
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="text-sm text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              ))}
            </nav>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>{children}</Suspense>
          </main>
          <footer className="py-4 text-center text-xs text-muted-foreground">
            Proof of concept. Mock data. AI features are simulated.
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
