// Brand marks: palm logo, dune horizon, and the shared page header. Inline SVG, no images.

export function PalmMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="16" cy="16" r="16" fill="var(--primary)" />
      <path d="M15.2 27c.6-4.6.9-8.8.6-12.6h1.2c.4 3.9.2 8.1-.5 12.6z" fill="var(--date-foreground)" />
      <path
        d="M16.3 14.6c-2.6-3.4-6.4-4-9-2.6 3-.4 5.6.6 7.4 2.7-3.3-.9-6.6.4-8 3 2.6-1.6 5.6-1.9 8.2-.9 1-1.2 1.4-1.8 1.4-2.2zm.4 0c2.6-3.4 6.4-4 9-2.6-3-.4-5.6.6-7.4 2.7 3.3-.9 6.6.4 8 3-2.6-1.6-5.6-1.9-8.2-.9-1-1.2-1.4-1.8-1.4-2.2zm-.2-.2c-.6-3.2.8-6 3.4-7.4-1.7 1.9-2.4 4.4-2.6 7.4z"
        fill="var(--date-foreground)"
      />
      <circle cx="15.2" cy="15.6" r="1.1" fill="var(--dusk)" />
      <circle cx="17.4" cy="16" r="1" fill="var(--dusk)" />
    </svg>
  );
}

export function Dunes({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const c = tone === "light" ? ["var(--secondary)", "var(--accent)", "var(--muted)"] : ["oklch(0.33 0.055 45)", "oklch(0.3 0.05 45)", "var(--date)"];
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden className={`pointer-events-none w-full ${className}`}>
      <path d="M0 120C180 60 330 70 480 110s300 60 470 10 330-70 490-20V220H0z" fill={c[0]} />
      <path d="M0 160c200-50 360-40 520 0s340 40 520-10 280-40 400-10V220H0z" fill={c[1]} />
      <path d="M0 190c240-30 420-20 640 5s420 15 800-15V220H0z" fill={c[2]} />
    </svg>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="rise mb-8 space-y-2">
      <p className="text-xs font-semibold tracking-[0.18em] uppercase" style={{ color: "var(--dusk-ink)" }}>
        {eyebrow}
      </p>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {children && <p className="max-w-2xl text-muted-foreground">{children}</p>}
    </header>
  );
}
